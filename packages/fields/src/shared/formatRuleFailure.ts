import { formsMessages as messages } from '@panneau/intl/internal';
import type { Field, RuleFailure } from '@panneau/protocol';
import { getNestedShape, getPathSteps } from '@panneau/protocol/runtime';
import { usePanneauIntl } from '@panneau/ui';

import { formatMoney } from '../money/money';

const COUNTED = new Set(['relation', 'media', 'select', 'country']);

/**
 * Translates the failures of the portable rules with react-intl, for the `formatError` of a form
 * or of `ListView`: the one place that turns a failure into a message (`panneau.forms.rule.*` of
 * `@panneau/intl`). `min` and `max` say "characters" for texts and "items" for lists, from the
 * field at the path, and amounts of money are formatted in its currency. `crop` names its ratios.
 * A rule's own `message` wins.
 */
export function useFormatRuleFailure(
    fields: readonly Field[],
): (failure: RuleFailure, path: string, values?: Record<string, unknown>) => string {
    const intl = usePanneauIntl();
    return (failure, path, values) => {
        if (failure.message !== undefined) {
            return failure.message;
        }
        // The field at the path: none for a path into a part of an address or of a link
        const steps = getPathSteps(fields, path, { locales: [] }, values) ?? [];
        const last = steps.at(-1);
        const field = steps.some((step) => step.kind === 'part')
            ? undefined
            : steps.findLast((step) => step.kind === 'field')?.field;
        const value = typeof failure.value === 'number' ? failure.value : 0;
        if ((failure.rule === 'min' || failure.rule === 'max') && field?.type === 'money') {
            // An amount in minor units, in the currency of the field (decision 0053).
            const currency = field.settings?.currency;
            const amount =
                formatMoney(
                    { amount: value, currency: typeof currency === 'string' ? currency : null },
                    intl.locale,
                ) ?? String(value);
            return intl.formatMessage(
                failure.rule === 'min' ? messages.rule.minAmount : messages.rule.maxAmount,
                { value: amount },
            );
        }
        if (failure.rule === 'daterange') {
            return intl.formatMessage(
                failure.value === 'start'
                    ? messages.rule.daterangeStart
                    : failure.value === 'end'
                      ? messages.rule.daterangeEnd
                      : messages.rule.daterangeOrder,
            );
        }
        if (failure.rule === 'min' || failure.rule === 'max') {
            const list =
                field !== undefined &&
                last?.kind !== 'index' &&
                (getNestedShape(field) === 'repeater' ||
                    (COUNTED.has(field.type) && field.multiple === true));
            const numeric = field?.type === 'number';
            const key = list
                ? failure.rule === 'min'
                    ? 'minItems'
                    : 'maxItems'
                : numeric
                  ? failure.rule
                  : failure.rule === 'min'
                    ? 'minLength'
                    : 'maxLength';
            return intl.formatMessage(messages.rule[key], { value });
        }
        if (failure.rule === 'crop') {
            const given =
                typeof failure.value === 'object' && failure.value !== null
                    ? (failure.value as { ratios?: unknown }).ratios
                    : undefined;
            const ratios = Array.isArray(given)
                ? given.filter((ratio): ratio is string => typeof ratio === 'string')
                : [];
            return ratios.length > 0
                ? intl.formatMessage(messages.rule.cropRatios, {
                      ratios: intl.formatList(ratios, { type: 'disjunction' }),
                  })
                : intl.formatMessage(messages.rule.crop);
        }
        if (failure.rule === 'providers') {
            const providers = Array.isArray(failure.value)
                ? failure.value.filter((name): name is string => typeof name === 'string')
                : [];
            return intl.formatMessage(messages.rule.providers, {
                providers: intl.formatList(providers, { type: 'disjunction' }),
            });
        }
        const rule = failure.rule as keyof typeof messages.rule;
        if (rule in messages.rule && rule !== 'min' && rule !== 'max') {
            return intl.formatMessage(
                messages.rule[
                    rule as Exclude<
                        typeof rule,
                        | 'min'
                        | 'max'
                        | 'minLength'
                        | 'maxLength'
                        | 'minItems'
                        | 'maxItems'
                        | 'cropRatios'
                        | 'providers'
                        | 'minAmount'
                        | 'maxAmount'
                    >
                ],
            );
        }
        return intl.formatMessage(messages.rule.invalid);
    };
}
