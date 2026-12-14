import { CircleHelp } from 'lucide-react';

import { appMessages } from '@panneau/intl/internal';
import type { Resource } from '@panneau/protocol';
import { IconButton, Popover, PopoverTrigger, Prose, usePanneauIntl } from '@panneau/ui';

import styles from './ResourceHelp.module.css';

/**
 * The blocks of a help text (decision 0134): its paragraphs, separated by a blank line, and the
 * lines of a paragraph that start with `- ` as a list.
 */
export function parseHelp(
    text: string,
): Array<{ type: 'p'; text: string } | { type: 'ul'; items: string[] }> {
    return text
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter((block) => block !== '')
        .map((block) => {
            const lines = block.split('\n').map((line) => line.trim());
            return lines.every((line) => line.startsWith('- '))
                ? { type: 'ul' as const, items: lines.map((line) => line.slice(2).trim()) }
                : { type: 'p' as const, text: lines.join(' ') };
        });
}

/** The resource has a help to show (decision 0134). */
export function hasResourceHelp(resource: Pick<Resource, 'help'>): boolean {
    return resource.help !== undefined && resource.help.trim() !== '';
}

/**
 * How a resource works (`help` of the resource, decision 0134), behind a quiet help button in the
 * header of its list and of its form: a popover with the text, which closes with Escape or a click
 * outside. Nothing without a `help`.
 */
export function ResourceHelp({ resource }: { resource: Pick<Resource, 'help' | 'label'> }) {
    const intl = usePanneauIntl();
    if (resource.help === undefined || !hasResourceHelp(resource)) {
        return null;
    }
    const label = intl.formatMessage(appMessages.resourceHelp, {
        resource: resource.label.plural,
    });
    return (
        <PopoverTrigger>
            <IconButton icon={CircleHelp} label={label} />
            <Popover placement="bottom end" aria-label={label} className={styles.popover}>
                <Prose className={styles.text}>
                    {parseHelp(resource.help).map((block, index) =>
                        block.type === 'ul' ? (
                            <ul key={index}>
                                {block.items.map((item, itemIndex) => (
                                    <li key={itemIndex}>{item}</li>
                                ))}
                            </ul>
                        ) : (
                            <p key={index}>{block.text}</p>
                        ),
                    )}
                </Prose>
            </Popover>
        </PopoverTrigger>
    );
}
