import { getFieldLabel } from '@panneau/protocol/runtime';
import { usePanneauIntl } from '@panneau/ui';

import { cx } from '../shared/cx';
import { isDevelopment } from '../shared/development';
import { messages } from '../shared/messages';
import type { FieldEntryProps } from '../shared/types';
import styles from './MissingField.module.css';

const warned = new Set<string>();

/** Names the missing type once, in development: the form only says that the field can't be edited. */
function warnMissingType(type: string): void {
    if (warned.has(type) || !isDevelopment()) {
        return;
    }
    warned.add(type);
    console.warn(`[panneau] No field type "${type}": no plugin gives one.`);
}

/**
 * The slot of a field type that no plugin provides, such as `richtext` and `media` without
 * `@panneau/editor` and `@panneau/media`: it keeps the field's place in the form, says that it
 * can't be edited, and names the missing type in the console. The value is left as is.
 */
export function MissingFieldEntry({ field, className }: FieldEntryProps) {
    const intl = usePanneauIntl();
    warnMissingType(field.type);
    return (
        <div className={cx(styles.missing, className)} data-field-type={field.type}>
            <span className={styles.label}>{getFieldLabel(field)}</span>
            <p className={styles.notice} role="note">
                {intl.formatMessage(messages.missingPlugin)}
            </p>
        </div>
    );
}
