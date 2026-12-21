import type { AnyExtension } from '@tiptap/core';
import { Blockquote } from '@tiptap/extension-blockquote';
import { Document } from '@tiptap/extension-document';
import { HardBreak } from '@tiptap/extension-hard-break';
import { Heading } from '@tiptap/extension-heading';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { Link } from '@tiptap/extension-link';
import { BulletList, ListItem, ListKeymap, OrderedList } from '@tiptap/extension-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Text } from '@tiptap/extension-text';
import { Dropcursor, Gapcursor, Placeholder, UndoRedo } from '@tiptap/extensions';

import { HtmlAttributes } from './attributes';
import { markExtensions } from './marks';
import { Paste } from './paste';
import { HtmlBlock, HtmlInline, HtmlMark, type HtmlNodeOptions } from './raw';

/** The attributes of a link to an item of the site (under review, decision 0107). */
export const PAGE_ID = 'data-page-id';
export const PAGE_RESOURCE = 'data-page-resource';

/**
 * Links with their attributes in the order they were written in (CKEditor 5 writes `target` and
 * `rel` before `href`), and new links with `href` first. A link to an item of the site keeps the
 * item in `data-page-id` and `data-page-resource` (under review, decision 0107).
 */
const KeptLink = Link.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            pageId: {
                default: null,
                parseHTML: (element: HTMLElement) => element.getAttribute(PAGE_ID),
                renderHTML: (attrs: Record<string, unknown>) =>
                    typeof attrs.pageId === 'string' ? { [PAGE_ID]: attrs.pageId } : {},
            },
            pageResource: {
                default: null,
                parseHTML: (element: HTMLElement) => element.getAttribute(PAGE_RESOURCE),
                renderHTML: (attrs: Record<string, unknown>) =>
                    typeof attrs.pageResource === 'string'
                        ? { [PAGE_RESOURCE]: attrs.pageResource }
                        : {},
            },
            order: {
                default: null,
                rendered: false,
                parseHTML: (element: HTMLElement) => element.getAttributeNames().join(' ') || null,
            },
        };
    },
    renderHTML(props) {
        const [tag, attributes] = this.parent?.(props) as [string, Record<string, unknown>, 0];
        const order = typeof props.mark.attrs.order === 'string' ? props.mark.attrs.order : 'href';
        const ordered = Object.fromEntries(
            order
                .split(' ')
                .filter((name) => attributes[name] !== undefined && attributes[name] !== null)
                .map((name) => [name, attributes[name]]),
        );
        return [tag, { ...ordered, ...attributes }, 0];
    },
});

/**
 * List items that may start with a heading as well as a paragraph: other editors write sections
 * of rules and terms as a numbered list, each item starting with its heading
 * (`<li><h4>Title</h4><p>Body</p></li>`). With TipTap's `paragraph block*`, the heading can't
 * open the item and the parser moves it out of the list. A new item still starts with a
 * paragraph, and a list toggled on a heading keeps it.
 */
const SectionListItem = ListItem.extend({
    content: '(paragraph | heading) block*',
});

/** Line breaks with Shift Enter only: in a form, ⌘ Enter (Ctrl Enter elsewhere) saves. */
const LineBreak = HardBreak.extend({
    addKeyboardShortcuts() {
        return { 'Shift-Enter': () => this.editor.commands.setHardBreak() };
    },
});

export interface RichTextExtensionsOptions {
    /** TipTap extensions of the project. One with the name of a built-in extension replaces it. */
    extensions?: readonly AnyExtension[];
    /** Text shown in the empty editor. */
    placeholder?: string;
    /** How kept HTML shows in the editor. */
    html?: Partial<HtmlNodeOptions>;
}

/**
 * The TipTap extensions of the rich text field. Their schema reads everything the field may hold,
 * whatever its toolbar offers: every heading level, the marks, attributes, and HTML it doesn't
 * edit, kept as it was written.
 */
export function createRichTextExtensions({
    extensions = [],
    placeholder,
    html = {},
}: RichTextExtensionsOptions = {}): AnyExtension[] {
    const builtIn: AnyExtension[] = [
        Document,
        Paragraph,
        Text,
        Heading.configure({ levels: [1, 2, 3, 4, 5, 6] }),
        Blockquote,
        BulletList,
        OrderedList,
        SectionListItem,
        ListKeymap,
        LineBreak,
        HorizontalRule,
        ...markExtensions,
        KeptLink.configure({
            // Links are added through the toolbar: typing or pasting a URL keeps it as text.
            autolink: false,
            linkOnPaste: false,
            openOnClick: false,
            // No `target` or `rel` on every link: they are set per link.
            HTMLAttributes: { target: null, rel: null, class: null },
        }),
        HtmlAttributes,
        HtmlBlock.configure(html),
        HtmlInline.configure(html),
        HtmlMark,
        Paste,
        UndoRedo,
        Dropcursor,
        Gapcursor,
        ...(placeholder !== undefined && placeholder !== ''
            ? [Placeholder.configure({ placeholder })]
            : []),
    ];
    const replaced = new Set(extensions.map((extension) => extension.name));
    return [...builtIn.filter((extension) => !replaced.has(extension.name)), ...extensions];
}

export { HtmlAttributes, HtmlBlock, HtmlInline, HtmlMark };
