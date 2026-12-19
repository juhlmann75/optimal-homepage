# Optimal Homepage

A personal browser homepage that shows the user's Bookmarks alongside a few optional sections, all stored in the user's own browser.

## Language

### Homepage

**Feature**:
A section of the homepage the user can switch on or off: Bookmarks, Daily Quote, Search, or To-Do Lists. It is on or off by default until the user changes it.
_Avoid_: feature flag, toggle, widget

**Daily Quote**:
The one motivational quote shown for the current day, with its author.
_Avoid_: quote of the day, motivational quote

**Search**:
The box that sends a query to an external search engine in a new tab.
_Avoid_: search engine, Google search

### Bookmarks

**Bookmark**:
A titled link to a web page, shown inside exactly one Folder.
_Avoid_: link, favourite

**Folder**:
A named group of Bookmarks, shown as one card on the homepage. Folders are flat: they never contain other Folders.
_Avoid_: category, group

**Bookmark Library**:
The full set of Folders and Bookmarks on the homepage. An import replaces it as a whole.
_Avoid_: bookmarks DB, collection

### To-Do

**To-Do List**:
A titled list of To-Do Items. A user can have any number of them.
_Avoid_: todo, checklist

**To-Do Item**:
A single task inside one To-Do List; it is either done or not done.
_Avoid_: task, todo, entry
