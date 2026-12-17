import {
    selectErrorPaths,
    selectErrors,
    selectValue,
    selectVisible,
    useFormSelector,
} from '@panneau/core';
import { type FieldBindingProps, FieldLoadError } from '@panneau/fields';
import { getFieldLabel, getFieldParts, getNestedShape } from '@panneau/protocol/runtime';
import { Alert, Button, usePanneauIntl } from '@panneau/ui';
import { CodeLoadError } from '@panneau/ui/internal';

import { FieldErrorBoundary } from './FieldErrorBoundary';
import styles from './Form.module.css';
import { useFormContext } from './context';
import { messages } from './messages';

/**
 * Whether a field shows the errors of the paths inside its own itself: a localized field under
 * each locale, an address and a link under each part. Groups, repeaters and compound fields
 * (decision 0065) bind their fields to their own paths.
 */
function rendersNestedFields(field: FieldBindingProps['field']): boolean {
    return (
        field.localized === true || getFieldParts(field) !== null || getNestedShape(field) !== null
    );
}

const EMPTY: readonly string[] = Object.freeze([]);

/**
 * Binds a field to the form by path: value, change, blur and errors. It hides fields whose
 * `visibleWhen` is false, marks the field's element with its path for the error summary, and
 * keeps a field that throws from breaking the form. It subscribes to the slices of its path only
 * (visibility, value, errors), so a change elsewhere in the form doesn't render it again.
 */
export function FormBinding({ field, path, parentPath, render }: FieldBindingProps) {
    const form = useFormContext();
    const intl = usePanneauIntl();
    const nested = rendersNestedFields(field);
    const visible = useFormSelector(form, (state) => selectVisible(state, field, parentPath));
    const value = useFormSelector(form, (state) => selectValue(state, path));
    const errors = useFormSelector(form, (state) => selectErrors(state, path, { nested: !nested }));
    const invalidPaths = useFormSelector(form, (state) =>
        nested ? selectErrorPaths(state, path) : EMPTY,
    );
    if (!visible) {
        return null;
    }
    return (
        <div className={styles.field} data-panneau-path={path}>
            <FieldErrorBoundary
                fallback={(retry, error) => {
                    // The code of the field didn't load: trying again loads it, unless the page
                    // is older than the files on the server, which only reloading it fixes
                    const notLoaded =
                        error instanceof FieldLoadError || error instanceof CodeLoadError;
                    return (
                        <Alert
                            tone="danger"
                            actions={
                                <>
                                    <Button size="sm" onPress={retry}>
                                        {intl.formatMessage(messages.retry)}
                                    </Button>
                                    {notLoaded ? (
                                        <Button size="sm" onPress={() => window.location.reload()}>
                                            {intl.formatMessage(messages.reloadPage)}
                                        </Button>
                                    ) : null}
                                </>
                            }
                        >
                            {intl.formatMessage(
                                notLoaded ? messages.fieldNotLoaded : messages.fieldCrashed,
                                { field: getFieldLabel(field) },
                            )}
                        </Alert>
                    );
                }}
            >
                {render({
                    value,
                    onChange: (value) => form.setValue(path, value),
                    onBlur: () => form.blur(path),
                    hold: () => form.hold(path),
                    // The errors of a list's items follow them when they move
                    onMoveItems: (mapping) => form.moveErrors(path, mapping),
                    errors,
                    ...(invalidPaths.length > 0 ? { invalidPaths } : {}),
                })}
            </FieldErrorBoundary>
        </div>
    );
}
