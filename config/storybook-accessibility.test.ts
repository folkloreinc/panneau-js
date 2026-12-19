import { expect, it } from 'vitest';

import { accessibility } from '../.storybook/accessibility';

it('keeps all findings and the same axe rules in standalone Storybook tests', () => {
    const standalone = accessibility('false');
    const { options, ...settings } = standalone;
    expect(options?.resultTypes).toEqual(['violations', 'incomplete']);
    expect(settings.test).toBe('error');
    expect(settings).toEqual(accessibility('true'));
    expect(settings).toEqual(accessibility(undefined));
});
