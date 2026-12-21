---
'@panneau/editor': patch
---

The rich text field keeps list items that start with a heading (`<li><h4>Title</h4><p>Text</p></li>`). They were emptied once the text was edited, and their content moved out of the list. A list toggled on a heading now keeps the heading in its item.
