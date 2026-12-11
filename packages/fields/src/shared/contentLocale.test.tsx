import { act, renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

// The public entry point: the localized fields of plugins use these hooks (decision 0108).
import { type ContentLocale, useContentLocale, useFieldLocale } from '../index';
import { ContentLocaleContext } from '../internal';

function inForm(content: ContentLocale) {
    return ({ children }: { children: ReactNode }) => (
        <ContentLocaleContext value={content}>{children}</ContentLocaleContext>
    );
}

describe('useContentLocale', () => {
    it('is null outside a form with a language switch', () => {
        const { result } = renderHook(() => useContentLocale());
        expect(result.current).toBeNull();
    });

    it('gives the content locale of the closest form', () => {
        const content: ContentLocale = { locale: 'en', setLocale: vi.fn(), changes: 0 };
        const { result } = renderHook(() => useContentLocale(), { wrapper: inForm(content) });
        expect(result.current).toBe(content);
    });
});

describe('useFieldLocale', () => {
    it('shows the first locale outside a form, and switches on its own', () => {
        const { result } = renderHook(() => useFieldLocale(['fr', 'en']));
        expect(result.current.locale).toBe('fr');
        act(() => result.current.select('en'));
        expect(result.current.locale).toBe('en');
        act(() => result.current.reveal('fr'));
        expect(result.current.locale).toBe('fr');
    });

    it("follows the form's locale until the field is switched on its own", () => {
        let content: ContentLocale = { locale: 'en', setLocale: vi.fn(), changes: 0 };
        const { result, rerender } = renderHook(() => useFieldLocale(['fr', 'en']), {
            wrapper: ({ children }) => inForm(content)({ children }),
        });
        expect(result.current.locale).toBe('en');
        act(() => result.current.select('fr'));
        expect(result.current.locale).toBe('fr');
        expect(content.setLocale).not.toHaveBeenCalled();
        // The form's switch changes again, even to the locale it had: the field follows it
        content = { ...content, changes: 1 };
        rerender();
        expect(result.current.locale).toBe('en');
    });

    it("falls back to its first locale when the form's isn't one of its own", () => {
        const content: ContentLocale = { locale: 'es', setLocale: vi.fn(), changes: 0 };
        const { result } = renderHook(() => useFieldLocale(['fr', 'en']), {
            wrapper: inForm(content),
        });
        expect(result.current.locale).toBe('fr');
    });

    it("moves the form's switch to the locale of an error it reveals", () => {
        const content: ContentLocale = { locale: 'fr', setLocale: vi.fn(), changes: 0 };
        const { result } = renderHook(() => useFieldLocale(['fr', 'en']), {
            wrapper: inForm(content),
        });
        act(() => result.current.reveal('en'));
        expect(content.setLocale).toHaveBeenCalledWith('en');
    });
});
