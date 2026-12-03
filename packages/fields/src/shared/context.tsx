import { type ComponentType, type ReactNode, createContext, use } from 'react';

import type { Field } from '@panneau/protocol';

import type { MapsConfig } from '../location/types';
import type { UploadSource } from '../upload/types';
import type { FieldCheckSource } from './check';
import type { EmbedSource } from './embed';
import { registerPackageCopy } from './packageCopy';
import type { RelationSource } from './relation';
import type { FieldEntry } from './types';

/** The version of this package, set by its build. Not defined where its source is read as is. */
declare const __PANNEAU_VERSION__: string | undefined;

// Two copies of this package have two contexts: said once, in development.
registerPackageCopy(
    '@panneau/fields',
    typeof __PANNEAU_VERSION__ === 'string' ? __PANNEAU_VERSION__ : 'source',
);

/** What a binding gives a field: its value, handlers and errors at a path. */
export interface BoundFieldProps {
    value: unknown;
    onChange: (value: unknown) => void;
    onBlur?: () => void;
    errors?: readonly string[];
    /**
     * Paths inside the field that have errors (`title.en`), for fields that show their nested
     * fields themselves: a localized field marks its locales in error.
     */
    invalidPaths?: readonly string[];
    /**
     * Tells the form that the field has work pending before it sets its value, such as a file
     * being sent: the form waits for it to save, and guards the page meanwhile. Returns the
     * function that releases the hold. Given by the form's binding; without one, there is nothing
     * to tell.
     */
    hold?: () => () => void;
    /**
     * Tells the form that the items of the list at the field's path were added, removed or moved,
     * just before `onChange` gives the new list: `mapping` gives the new index of each old index,
     * or `null` for an item removed. The form moves the server errors of each item with it.
     */
    onMoveItems?: (mapping: readonly (number | null)[]) => void;
}

/** Props of a binding: it decides whether a field shows, and where its value comes from. */
export interface FieldBindingProps {
    field: Field;
    /** Dot path of the field's value. */
    path: string;
    /** Dot path of the object the field belongs to: `''` at the top, `blocks.2` in a block. */
    parentPath: string;
    /** Renders the field with its bound value. */
    render: (bound: BoundFieldProps) => ReactNode;
}

/**
 * Binds nested fields (in groups, blocks and localized values) to a store by path, instead of the
 * value and `onChange` of their parent. `@panneau/forms` binds them to its form state, so that
 * every value is set, validated and shown in error by its own path.
 */
export type FieldBinding = ComponentType<FieldBindingProps>;

export interface FieldsContextValue {
    /** Registry entries, by field type, over the built-in ones. */
    components: Readonly<Record<string, FieldEntry>>;
    /** Locales of localized values, in order. */
    locales: readonly string[];
    /** Where relation fields search for items. */
    relationSource: RelationSource | null;
    /**
     * Where fields that take files upload them directly to storage. Without one, they give the
     * files themselves.
     */
    uploadSource: UploadSource | null;
    /** Where fields with `check` check their value, such as a slug's availability. */
    checkSource: FieldCheckSource | null;
    /** Where `embed` fields get what a URL embeds. Without one, they keep the URL alone. */
    embedSource: EmbedSource | null;
    /** The tiles and the address search of `location` fields. */
    maps: MapsConfig | null;
    binding: FieldBinding | null;
}

const FieldsContext = createContext<FieldsContextValue>({
    components: {},
    locales: [],
    relationSource: null,
    uploadSource: null,
    checkSource: null,
    embedSource: null,
    maps: null,
    binding: null,
});

/** The fields context of the closest `FieldsProvider`. */
export function useFieldsContext(): FieldsContextValue {
    return use(FieldsContext);
}

export interface FieldsProviderProps {
    /**
     * Registry entries by type, added over those of a parent provider. They replace the built-in
     * ones and, in forms, those of the plugins: a type renders the same inside and outside forms.
     * The `components` of a form replace them in turn. `DefinitionField` falls back to the
     * built-in entries without them.
     */
    components?: Readonly<Record<string, FieldEntry>>;
    locales?: readonly string[];
    relationSource?: RelationSource | null;
    /** Make it once, outside of render: fields make an uploader for each source they get. */
    uploadSource?: UploadSource | null;
    /** `createFieldCheckSource(adapter, resource, id)`, for the form of an item. */
    checkSource?: FieldCheckSource | null;
    /** `createEmbedSource(adapter)`. */
    embedSource?: EmbedSource | null;
    /** The tiles and the address search of `location` fields. */
    maps?: MapsConfig | null;
    binding?: FieldBinding | null;
    children?: ReactNode;
}

/**
 * Provides what fields rendered from a definition need: the components of each type, the locales
 * of localized values, the sources of relations, uploads, checks and embeds, the maps of
 * locations, and a binding. Values not given come from the parent provider.
 */
export function FieldsProvider({
    components,
    locales,
    relationSource,
    uploadSource,
    checkSource,
    embedSource,
    maps,
    binding,
    children,
}: FieldsProviderProps) {
    const parent = use(FieldsContext);
    const value: FieldsContextValue = {
        components:
            components !== undefined ? { ...parent.components, ...components } : parent.components,
        locales: locales ?? parent.locales,
        relationSource: relationSource === undefined ? parent.relationSource : relationSource,
        uploadSource: uploadSource === undefined ? parent.uploadSource : uploadSource,
        checkSource: checkSource === undefined ? parent.checkSource : checkSource,
        embedSource: embedSource === undefined ? parent.embedSource : embedSource,
        maps: maps === undefined ? parent.maps : maps,
        binding: binding === undefined ? parent.binding : binding,
    };
    return <FieldsContext value={value}>{children}</FieldsContext>;
}

/** The parent path of a path: `blocks.2` for `blocks.2.title`, `''` for `title`. */
export function getParentPath(path: string): string {
    const index = path.lastIndexOf('.');
    return index === -1 ? '' : path.slice(0, index);
}
