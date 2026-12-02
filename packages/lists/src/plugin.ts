import { definePlugin } from '@panneau/core';

import { builtInDisplays } from './displays/displays';
import { builtInLayouts } from './layouts/builtIn';
import type { DisplayEntry, ListLayoutEntry } from './types';

/**
 * The built-in displays and layouts as a `@panneau/core` plugin. Lists use them without it: pass it
 * before the plugins that replace a display. It has no messages: `PanneauRoot` and the app load
 * those of every Panneau package (`loadPanneauMessages()` of `@panneau/intl`).
 */
export const listsPlugin: {
    id: string;
    displays: Readonly<Record<string, DisplayEntry>>;
    listLayouts: Readonly<Record<string, ListLayoutEntry>>;
} = definePlugin({
    id: 'panneau.lists',
    displays: builtInDisplays,
    listLayouts: builtInLayouts,
});
