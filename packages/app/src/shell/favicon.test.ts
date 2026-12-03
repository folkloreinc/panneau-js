import { describe, expect, it } from 'vitest';

import { faviconSvg } from './favicon';

describe('faviconSvg', () => {
    it('makes an icon of the page stand alone, with its color', () => {
        const holder = document.createElement('div');
        holder.innerHTML =
            '<svg class="icon" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor"><path d="M0 0h24"/></svg>';
        const svg = faviconSvg(holder.firstElementChild as Element, 'rgb(255, 255, 255)');
        expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
        expect(svg).toContain('width="64"');
        expect(svg).toContain('color: rgb(255, 255, 255)');
        expect(svg).not.toContain('class=');
        // The icon of the page is left as it is
        expect(holder.firstElementChild?.getAttribute('width')).toBe('16');
    });
});
