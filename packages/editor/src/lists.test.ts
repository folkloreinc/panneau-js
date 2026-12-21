import { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';

import './__fixtures__/layout';
import { createRichTextExtensions } from './extensions/index';
import { serializeRichText } from './html';

let editor: Editor | null = null;

afterEach(() => {
    editor?.destroy();
    editor = null;
});

function createEditor(content: string): Editor {
    const element = document.createElement('div');
    document.body.append(element);
    editor = new Editor({ element, extensions: createRichTextExtensions(), content });
    return editor;
}

const html = (current: Editor) => serializeRichText(current.state.doc, current.schema);

/** The position at the end of the text of the first node with this text. */
function endOf(current: Editor, text: string): number {
    let end = -1;
    current.state.doc.descendants((node, pos) => {
        if (end === -1 && node.isTextblock && node.textContent === text) {
            end = pos + node.nodeSize - 1;
        }
    });
    return end;
}

const section = '<ol><li><h4>1. Title</h4><p>Body</p></li></ol>';

describe('list items that start with a heading', () => {
    it('splits the item after its last paragraph into a new item written like it', () => {
        const current = createEditor(section);
        current.chain().setTextSelection(endOf(current, 'Body')).splitListItem('listItem').run();
        current.commands.insertContent('Next');
        expect(html(current)).toBe(
            '<ol><li><h4>1. Title</h4><p>Body</p></li><li><p>Next</p></li></ol>',
        );
    });

    it('splits the item after its heading into a new item that starts with a paragraph', () => {
        const current = createEditor(section);
        current
            .chain()
            .setTextSelection(endOf(current, '1. Title'))
            .splitListItem('listItem')
            .run();
        current.commands.insertContent('Next');
        expect(html(current)).toBe(
            '<ol><li><h4>1. Title</h4></li><li><p>Next</p><p>Body</p></li></ol>',
        );
    });

    it('lifts the item out of the list with its heading', () => {
        const current = createEditor(section);
        current.chain().setTextSelection(endOf(current, '1. Title')).toggleOrderedList().run();
        expect(html(current)).toBe('<h4>1. Title</h4><p>Body</p>');
    });

    it('keeps a heading that a list is toggled on', () => {
        const current = createEditor('<h2>Title</h2>');
        current.chain().setTextSelection(endOf(current, 'Title')).toggleBulletList().run();
        expect(html(current)).toBe('<ul><li><h2>Title</h2></li></ul>');
    });

    it('still toggles a list on a paragraph and splits its items as before', () => {
        const current = createEditor('<p>One</p>');
        current.chain().setTextSelection(endOf(current, 'One')).toggleOrderedList().run();
        current.chain().splitListItem('listItem').insertContent('Two').run();
        expect(html(current)).toBe('<ol><li>One</li><li>Two</li></ol>');
    });
});
