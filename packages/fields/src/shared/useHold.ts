import { useEffect, useEffectEvent } from 'react';

/**
 * Holds the form while `active` is true, through the `hold` prop a field gets from the form's
 * binding (`FieldProps.hold`): a submit waits for the release, and the page is guarded meanwhile.
 * The hold is released when `active` turns false or the field unmounts. Without `hold`, it does
 * nothing.
 */
export function useHold(hold: (() => () => void) | undefined, active: boolean): void {
    // The latest `hold`: the binding gives a new function on each render.
    const start = useEffectEvent(() => hold?.());
    useEffect(() => {
        if (!active) {
            return undefined;
        }
        return start();
    }, [active]);
}
