// The Vitest addon sets VITEST_STORYBOOK to "false" in standalone runs.
// axe still runs every rule. Only passed rules get a single example node per rule.
// The Storybook panel keeps the full report, including all links to passing elements.
export function accessibility(vitestStorybook: string | undefined) {
    return {
        test: 'error' as const,
        ...(vitestStorybook === 'false' && {
            options: { resultTypes: ['violations', 'incomplete'] },
        }),
        context: {
            include: ['body'],
            // React Aria announces some changes through a live region in the body, with
            // `role="img"` messages labelled by elements that a later story no longer has.
            exclude: ['[aria-live] > [role="img"]'],
        },
        config: {
            rules: [
                // Options and menu items with a description are labelled by their label and
                // described by their description (React Aria's slots), which is the intended
                // pattern: this rule expects every visible text in the name.
                { id: 'label-content-name-mismatch', enabled: false },
            ],
        },
    };
}
