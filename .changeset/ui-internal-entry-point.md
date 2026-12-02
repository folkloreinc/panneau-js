---
'@panneau/ui': minor
---

**Breaking:** the hooks and helpers behind the components of `@panneau/ui` leave its public API ([decision 0121](https://github.com/folkloreinc/panneau-js/pull/593)).

- They move to `@panneau/ui/internal`, for the other `@panneau/*` packages only: `useShortcutHelp`, `useFormatShortcut` and `FormattedShortcut`, `usePortalContainer`, `usePreference`, `useUndoToast` and `UndoToastContent`, `useReorderMoves`, `ReorderMove` and `ReorderMoves`, `isReorderDrag`, `useActionsFit` and `ActionsFit`, `prefersReducedMotion` and `cx`. They are outside semver and can change in any release. `cx` was announced as public in 5.0.0-alpha.45 ("`cx()` is public, the one `cx` of every package"): it moves to `./internal` with the rest, and a project keeps its own class-name helper.
- These are no longer exported at all: `matchCommands`, `normalizeSearch`, `formatShortcut`, `KeyNames`, `isSingleKey`, `matchesKeys`, `isTextInput`, `useRegisteredShortcuts`, `RegisteredShortcut`, `useShortcutLabel`, `REORDER_DRAG_TYPE` and `MAX_VISIBLE_TOASTS`.

The components stay public, with `useShortcut`, `useCommandShortcut` and `isApplePlatform` (documented under "Shortcuts" in the README, for a project that renders its own `CommandPalette`), `useToast`, `useToastOffset`, `usePanneauIntl`, `getNamedIcon`, `moveItem` and the themes. A project that imported one of the names above can ask for it to be made public again; until then, the components cover them: the shortcut help of the app, `Tooltip`'s shortcuts, `ReorderList` and its menu.
