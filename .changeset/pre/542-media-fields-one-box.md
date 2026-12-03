---
'@panneau/fields': patch
'@panneau/media': patch
---

A file, image or media field is one box (#542). Without a value, its control is one dashed zone, about as tall as the other controls, with its buttons ("Choose media", "Upload a file") and the hint. With a single value, it is the value's card only, which holds the buttons that replace it (choose or upload), edit it and remove it; files dropped anywhere on the field still replace it. With several values, the cards are followed by one compact row to add more. A field that can't upload or pick says that it has no value, as before. `FilePicker` takes `children`, other actions shown before its button, and is about as tall as a control. The class `panneau-media-field-upload` is gone with the row it named.
