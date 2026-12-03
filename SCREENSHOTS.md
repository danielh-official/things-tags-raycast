# Screenshots

Raycast Store screenshots live in `extension/metadata/` as 2000 × 1250 PNGs, shown in filename order (`things-tags-1.png`, `things-tags-2.png`). The Store allows up to six and recommends at least three; this extension ships two.

**Data:** real Things data. Only the root-level tags appear in View Tags, and they're generic enough to show publicly. Don't capture views that show child tags or to-do names.

**Capturing:**

- Use Raycast's **Capture Window** command (set its hotkey in Raycast Settings → Advanced) with **Save to Metadata**, on a Retina display, running the extension with `npm run dev` (Capture Window hides development-only elements).
- Use the same desktop wallpaper, or Capture Window's Custom Wallpaper, for both shots.
- The Store requires 2000 × 1250 PNGs; Capture Window produces that size on a Retina display. Check the files' size before submitting, since the docs don't say `npm run lint` checks it.

([Raycast's guidelines](https://developers.raycast.com/basics/prepare-an-extension-for-store#screenshots))

## Shots

- [ ] **View Tags** (`things-tags-1.png`): filter set to **Root Level**, Name sort, nothing typed in the search bar, first row selected so its child tag and item counts show.
- [ ] **Create Tag** (`things-tags-2.png`): the form with a name typed in (e.g. "Errands") and Parent left at **None (top level)**, dropdown closed so no child tags show.
