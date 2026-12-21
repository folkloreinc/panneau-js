// The actions of a mock backend: built-in and declared ones, dry runs and undo (decision 0063),
// and the items that go with the items of a delete (decision 0137).
import { UNDO_LIMIT } from '../constants';
import type { ResourceInput } from '../schemas';
import type {
    ActionItemResult,
    ActionRelatedGroup,
    ActionResult,
    Item,
    Selection,
} from '../schemas/api';
import type { Resource } from '../schemas/resource';
import { json, problem } from './http';
import { allows } from './items';
import type { MockRoute } from './route';
import type { MockState } from './state';
import type { MockRelatedGroup } from './types';

/** The title of an item, from its resource's `itemTitle`, in the first locale that has one. */
function titleOf(resource: Pick<Resource, 'itemTitle'>, item: Item): string | undefined {
    const value = resource.itemTitle !== undefined ? item[resource.itemTitle] : undefined;
    const title =
        typeof value === 'string'
            ? value
            : value !== null && typeof value === 'object'
              ? Object.values(value as Record<string, unknown>).find(
                    (localized): localized is string => typeof localized === 'string',
                )
              : undefined;
    return title !== undefined && title !== '' ? title : undefined;
}

/** Whether a resource has a trash: it declares its `delete` undoable (decision 0063). */
function hasTrashOf(resource: ResourceInput | undefined): boolean {
    return (resource?.actions ?? []).some(
        (candidate) => candidate.id === 'delete' && candidate.undoable === true,
    );
}

/** The items of a group that go with some items, that the user may delete. */
interface RelatedMatch {
    group: MockRelatedGroup;
    resource: ResourceInput | undefined;
    items: Item[];
}

/**
 * The groups of items that go with some items of a resource (decision 0137): the items of each
 * group's resource that go with one of them, that the user may delete, and that aren't among them;
 * for an `exclusive` group, not those that go with another item too. A group without items is
 * left out.
 */
function relatedOf(
    state: MockState,
    resource: ResourceInput,
    items: readonly Item[],
): RelatedMatch[] {
    if (items.length === 0) {
        return [];
    }
    const others = (state.store.get(resource.id) ?? []).filter(
        (other) => !items.some((item) => item.id === other.id),
    );
    return (state.options.deletesWith?.[resource.id] ?? []).flatMap((group) => {
        const related = (state.store.get(group.resource) ?? []).filter(
            (candidate) =>
                !(
                    group.resource === resource.id && items.some((item) => item.id === candidate.id)
                ) &&
                items.some((item) => group.goesWith(candidate, item)) &&
                !(
                    group.exclusive === true &&
                    others.some((other) => group.goesWith(candidate, other))
                ) &&
                allows(candidate, 'delete'),
        );
        return related.length > 0
            ? [
                  {
                      group,
                      resource: state.definition.resources.find(
                          (candidate) => candidate.id === group.resource,
                      ),
                      items: related,
                  },
              ]
            : [];
    });
}

/** A group of related items as a result gives it: its items with their titles. */
function relatedGroupOf(match: RelatedMatch, items: readonly Item[]): ActionRelatedGroup {
    return {
        id: match.group.id,
        resource: match.group.resource,
        label: match.group.label ?? match.resource?.label.plural ?? match.group.resource,
        items: items.map((item) => {
            const title = match.resource !== undefined ? titleOf(match.resource, item) : undefined;
            return title !== undefined ? { id: item.id, title } : { id: item.id };
        }),
        total: items.length,
    };
}

/** The ids of a request's `related` for a group: `{ "events": ["12"] }`. */
function chosenIds(related: unknown, group: string): string[] {
    if (related === null || typeof related !== 'object') {
        return [];
    }
    const ids = (related as Record<string, unknown>)[group];
    return Array.isArray(ids) ? ids.map(String) : [];
}

/**
 * What a delete says, as a backend should write it (decision 0062): the item by its title, or the
 * resource's labels with the count: "“Spring contest” deleted.", "Article deleted.", "3 articles
 * deleted.". Nothing when nothing was deleted: the client explains the skipped items.
 */
function describeDeleted(
    resource: Pick<Resource, 'label' | 'itemTitle'>,
    deleted: readonly Item[],
): string | undefined {
    const [only] = deleted;
    if (only === undefined) {
        return undefined;
    }
    if (deleted.length > 1) {
        return `${deleted.length} ${resource.label.plural} deleted.`;
    }
    const title = titleOf(resource, only);
    if (title !== undefined) {
        return `“${title}” deleted.`;
    }
    const singular = resource.label.singular;
    return `${singular.charAt(0).toLocaleUpperCase('en')}${singular.slice(1)} deleted.`;
}

/**
 * `POST /resources/{resource}/actions/{action}`: built-in and declared actions, their dry runs and
 * their undo.
 */
export async function answerAction(state: MockState, route: MockRoute): Promise<Response | null> {
    const { options, store, trash, selectItems } = state;
    const { segments, method, readBody, resource, list, scoped } = route;
    if (segments[2] === 'actions' && segments[3] !== undefined && segments.length === 4) {
        if (method !== 'POST') {
            return problem(405, 'Method not allowed.');
        }
        const actionId = segments[3];
        const action = (resource.actions ?? []).find((candidate) => candidate.id === actionId);
        const body = await readBody();
        if (body.review === true) {
            // A review answers what the action will do with its values (decision 0145): the mock
            // runs no declared action, so it only refuses the actions that don't answer reviews.
            if (action?.review !== true || body.dryRun === true) {
                return problem(400, 'This action does not answer reviews.');
            }
            return problem(404, 'Action not found.');
        }
        if (body.dryRun === true) {
            // A dry run counts what the action would do, and changes nothing.
            // The built-in `delete` answers dry runs, declared or not
            if (action?.dryRun !== true && actionId !== 'delete') {
                return problem(400, 'This action does not support dry runs.');
            }
            const selected = selectItems(scoped, body.selection as Selection | undefined);
            const allowed = selected.filter((item) => allows(item, actionId));
            // The items that go with them, offered by group: none above the limit of the undo.
            const related =
                actionId === 'delete'
                    ? relatedOf(state, resource, allowed).map((match) => ({
                          ...relatedGroupOf(
                              match,
                              match.items.length <= UNDO_LIMIT ? match.items : [],
                          ),
                          total: match.items.length,
                          ...(match.group.checked === true ? { checked: true } : {}),
                          // The undo of more items than its limit puts nothing back
                          undoable:
                              allowed.length <= UNDO_LIMIT &&
                              hasTrashOf(resource) &&
                              hasTrashOf(match.resource),
                      }))
                    : [];
            const result: ActionResult = {
                summary: {
                    succeeded: allowed.length,
                    failed: 0,
                    skipped: selected.length - allowed.length,
                },
                results: selected
                    .filter((item) => !allowed.includes(item))
                    .slice(0, 20)
                    .map((item) => ({ id: item.id, status: 'skipped', reason: 'forbidden' })),
                ...(related.length > 0 ? { related } : {}),
            };
            return json(200, result);
        }
        // A resource with a trash declares its delete undoable, and restores what it deleted.
        const hasTrash = hasTrashOf(resource);
        if (actionId === 'restore' && hasTrash) {
            const selection = body.selection as Selection | undefined;
            const ids =
                selection !== undefined && 'ids' in selection && Array.isArray(selection.ids)
                    ? selection.ids.map(String)
                    : null;
            if (ids === null) {
                return problem(422, 'The selection needs ids.', {
                    type: 'urn:panneau:problem:validation',
                    errors: { selection: ['The selection needs ids.'] },
                });
            }
            const deleted = trash.get(resource.id) ?? [];
            const restored = deleted.filter((item) => ids.includes(item.id));
            const missing = ids.filter((id) => !restored.some((item) => item.id === id));
            if (ids.length === 1 && missing.length === 1) {
                return problem(404, 'Item not found.');
            }
            trash.set(
                resource.id,
                deleted.filter((item) => !restored.includes(item)),
            );
            store.set(resource.id, [...list, ...restored]);
            // The items deleted with them come back from the trash of their own resource.
            (options.deletesWith?.[resource.id] ?? []).forEach((group) => {
                const back = chosenIds(body.related, group.id);
                const groupTrash = trash.get(group.resource) ?? [];
                const found = groupTrash.filter((item) => back.includes(item.id));
                if (found.length > 0) {
                    trash.set(
                        group.resource,
                        groupTrash.filter((item) => !found.includes(item)),
                    );
                    store.set(group.resource, [...(store.get(group.resource) ?? []), ...found]);
                }
            });
            const result: ActionResult = {
                summary: { succeeded: restored.length, failed: 0, skipped: missing.length },
                ...(missing.length > 0
                    ? {
                          results: missing.map((id) => ({
                              id,
                              status: 'skipped' as const,
                              reason: 'not_found',
                          })),
                      }
                    : {}),
                refresh: 'list',
            };
            return json(200, result);
        }
        if (actionId !== 'delete') {
            return problem(404, 'Action not found.');
        }
        const selection = body.selection as Selection | undefined;
        const selected = selectItems(scoped, selection);
        const allowed = selected.filter((item) => allows(item, 'delete'));
        const skipped = selected.filter((item) => !allowed.includes(item));
        // An item that something else uses is skipped, even alone: it isn't an error.
        const inUse = allowed.filter(
            (item) => options.inUse?.({ resource: resource.id, item }) === true,
        );
        const deleted = allowed.filter((item) => !inUse.includes(item));
        // The only item of an item action is an error, not a skipped result
        const ids =
            selection !== undefined && 'ids' in selection && Array.isArray(selection.ids)
                ? selection.ids
                : null;
        if (ids?.length === 1 && skipped.length > 0) {
            return problem(403, 'This item can’t be deleted.');
        }
        // The chosen items that still go with them, deleted by their own resource's rules; the
        // others are left out, and the result says why.
        const matches = relatedOf(state, resource, deleted);
        const related = (options.deletesWith?.[resource.id] ?? []).flatMap((group) => {
            const chosen = chosenIds(body.related, group.id);
            if (chosen.length === 0) {
                return [];
            }
            const match = matches.find((candidate) => candidate.group.id === group.id) ?? {
                group,
                resource: state.definition.resources.find(
                    (candidate) => candidate.id === group.resource,
                ),
                items: [],
            };
            const offered = match.items.length <= UNDO_LIMIT ? match.items : [];
            const items: Item[] = [];
            const results: ActionItemResult[] = [];
            chosen.forEach((id) => {
                const item = offered.find((candidate) => candidate.id === id);
                if (item === undefined) {
                    const existing = (store.get(group.resource) ?? []).find(
                        (candidate) => candidate.id === id,
                    );
                    results.push({
                        id,
                        status: 'skipped',
                        reason:
                            existing !== undefined && !allows(existing, 'delete')
                                ? 'forbidden'
                                : 'not_found',
                    });
                } else if (options.inUse?.({ resource: group.resource, item }) === true) {
                    results.push({ id, status: 'skipped', reason: 'in_use' });
                } else {
                    items.push(item);
                }
            });
            return [{ match, items, results }];
        });
        store.set(
            resource.id,
            list.filter((item) => !deleted.includes(item)),
        );
        if (hasTrash) {
            trash.set(resource.id, [...(trash.get(resource.id) ?? []), ...deleted]);
        }
        related.forEach(({ match, items }) => {
            const { resource: id } = match.group;
            store.set(
                id,
                (store.get(id) ?? []).filter((item) => !items.includes(item)),
            );
            if (hasTrashOf(match.resource)) {
                trash.set(id, [...(trash.get(id) ?? []), ...items]);
            }
        });
        // What goes back with the undo: the items of the groups whose resource has a trash.
        const relatedUndo = Object.fromEntries(
            related
                .filter(({ match, items }) => hasTrashOf(match.resource) && items.length > 0)
                .map(({ match, items }) => [match.group.id, items.map((item) => item.id)]),
        );
        const message = describeDeleted(resource, deleted);
        const result: ActionResult = {
            ...(message !== undefined ? { message } : {}),
            // What was deleted can be put back, up to the limit of the protocol.
            ...(hasTrash && deleted.length > 0 && deleted.length <= UNDO_LIMIT
                ? {
                      undo: {
                          action: 'restore',
                          items: deleted.map((item) => item.id),
                          ...(Object.keys(relatedUndo).length > 0 ? { related: relatedUndo } : {}),
                      },
                  }
                : {}),
            ...(related.length > 0
                ? {
                      related: related.map(({ match, items, results }) => ({
                          ...relatedGroupOf(match, items),
                          ...(results.length > 0 ? { results } : {}),
                      })),
                  }
                : {}),
            summary: {
                succeeded: deleted.length,
                failed: 0,
                skipped: skipped.length + inUse.length,
            },
            ...(skipped.length + inUse.length > 0
                ? {
                      results: [
                          ...skipped.map((item) => ({
                              id: item.id,
                              status: 'skipped' as const,
                              reason: 'forbidden',
                          })),
                          ...inUse.map((item) => ({
                              id: item.id,
                              status: 'skipped' as const,
                              reason: 'in_use',
                          })),
                      ].slice(0, 20),
                  }
                : {}),
            refresh: 'list',
        };
        return json(200, result);
    }
    return null;
}
