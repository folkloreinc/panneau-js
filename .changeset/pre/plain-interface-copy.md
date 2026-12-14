---
'@panneau/intl': patch
'@panneau/app': patch
'@panneau/media': patch
'@panneau/fields': patch
'@panneau/editor': patch
---

Plainer texts and fewer ornaments in the admin:

- The welcome of the home page follows the time of day, in the browser's time zone: "Good morning, Ada." from 5 to noon, "Good afternoon, Ada." until 6 pm, "Good evening, Ada." until midnight, then "Hello, Ada." (in French, "Bonjour" and "Bonsoir"). It doesn't change while the page stays open. `panneau.app.welcome` takes a new placeholder, `time` (`select`: `morning`, `afternoon`, `evening`, `other`): a project that rewords it can keep `{name}` alone.
- The home page without widgets lists the resources, each with its icon, title and description, separated by rules, in place of a grid of cards. The links are the same. The `.panneau-pages-resources`, `.panneau-pages-resource`, `.panneau-pages-resource-icon`, `.panneau-pages-resource-title` and `.panneau-pages-resource-text` classes are new.
- An image of an `image` field has badges only for what stands out. Edits over the library's version, the default, no longer show "Over the library's edits", and a crop no longer shows "Cropped for this use" where the field requires one. Edits over the original file, when the library has its own, show "Without the library's edits" (`panneau.media.image.fromOriginal`, reworded). **Breaking:** the message `panneau.media.image.overLibrary` is removed.
- What can't be shown says so to the person who edits, and names the missing type in the console, in development: "This page can't be shown.", "This preview can't be shown.", "This part of the page can't be shown." and "This field can't be edited here. Its value is kept." **Breaking:** `panneau.app.missingPage`, `panneau.app.previewMissing`, `panneau.app.missingWidget` and `panneau.fields.missingPlugin` no longer take `component` or `type`.
- Reworded, in English and French: `panneau.media.picker.stillProcessing` ("Still being processed: you can already use it."), `panneau.editor.html` ("Content that can't be edited here"), `panneau.media.editor.focalIntro` ("Automatic crops keep this point in view:") and `panneau.app.dashboardEmpty` ("This page has nothing to show yet.").
