---
'@panneau/fields': minor
---

**Breaking:** exports of `@panneau/fields` that no package imports and nothing documents leave its entry points (decision 0121, #613). The fields, their registry entries and the documented helpers stay public.

- `@panneau/fields`: `FileKindIcon`, `MissingFieldEntry`, `extensionOfName`, `kindOfMime`, `isFileValue`, `toFiles`, `getParentPath`, `getRuleNumber`, `useContentLocale`, `useFieldLocale` and `useRevealer`;
- `/address`: `cleanAddress`, `endsWithRegion`; `/color`: `isHexColor`, `normalizeColor`, `toColorPalette`; `/country`: `COUNTRY_CODES`, `getCountryChoices`, `getLocaleCountry`; `/credits`: `formatCredit`, `getCreditName`, `getCreditRoles`; `/daterange`: `getRangeDays`, `getTimeZones`, `isTimeZone`; `/duration`: `isDurationUnit`, `resolveDurationUnits`, `splitDuration`; `/embed`: `isEmbed`; `/file`: `isFileValue`, `toFiles`; `/link`: `cleanLink`, `getLinkLabel`, `getLinkPage`; `/location`: `LocationMap`, `LocationMapProps`, `OPEN_STREET_MAP_TILES`, `isLocation`; `/money`: `getCurrencyName`, `getMoneyFormatOptions`, `isMoneyValue`, `toMoneyValue`; `/region`: `REGION_COUNTRIES`, `REGION_FLAG_COUNTRIES`, `getRegionFlag`, `loadRegionFlags`, `useRegionFlags`; `/relation`: `useRelationSearch`; `/tel`: `MAX_EXTENSION_LENGTH`, `formatPhoneInput`, `getCallingCode`, `getPhoneCountries`, `joinExtension`, `readExtension`, `readPhone`; `/uppy`: `createUppyUploader`; `/url`: `withScheme`.

A UI primitive component, which stays public, shows one whole value by itself (`FileThumbnail`); `RegionFlag` and `FileKindIcon` are parts of another component's display. A project that needs one of these names can ask for it to be made public again.
