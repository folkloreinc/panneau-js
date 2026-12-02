---
'@panneau/fields': minor
---

**Breaking:** the plumbing that forms and lists share with `@panneau/fields` leaves its public API ([decision 0121](https://github.com/folkloreinc/panneau-js/pull/593)).

- It moves to `@panneau/fields/internal`, one entry point for `@panneau/fields` and every field subpath, for the other `@panneau/*` packages only:
    - from `@panneau/fields`: `RevealContext`, `RevealRegistry`, `createRevealRegistry`, `ContentLocaleContext`, `isWideField`, `summarizeCompound`, `toReferences`, `getFileKind`, `useHold` and `useRejectionMessage`;
    - from the field subpaths: `isAddress` (`/address`), `getSwatchColor` (`/color`), `getCountryFlag` and `isCountryCode` (`/country`), `getBoundDay`, `getDateRangeSettings` and `isDateRangeValue` (`/daterange`), `getDurationUnits` (`/duration`), `isLink` (`/link`), `useLocaleName` (`/localized`), `RegionFlag`, `RegionFlagProps`, `getRegionCountry` and `getRegionName` (`/region`).

    They are outside semver and can change in any release.

- `findRule` is no longer exported at all.

The fields, their registry entries, `FieldsProvider`, `getFieldProps()`, `useFormatRuleFailure()` and the documented helpers (`formatAddress()`, `getCountryName()`, `formatDuration()`…) stay public. A project that imported one of the names above can ask for it to be made public again; until then, `useContentLocale()` and `useFieldLocale()` read the content language that `ContentLocaleContext` carries, `FileThumbnail` draws a file's kind, and `RegionField` and `getRegions()` cover the regions.
