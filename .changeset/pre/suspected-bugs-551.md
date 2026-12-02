---
'@panneau/core': patch
'@panneau/fields': patch
'@panneau/forms': patch
---

A form that creates an item now sets the `default` of the fields inside groups and compound fields, not only of the top-level fields. A localized group keeps its locales as they are. The error summary names a path inside a block by the right field when two block types have a field of the same name. `useUploads()` no longer gives the file itself to `onUploaded` when a file is added before the uploader of its upload source exists: the file waits for the uploader, then uploads.
