# Plan: Manage Tags in Things (Raycast extension)

Extension **Manage Tags in Things**, with two commands, **View Tags** and **Create Tag**, for listing, creating, renaming, reparenting, deleting and merging Things 3 tags, and finding unused ones.

Personal use first. Build to Raycast Store conventions (`ray lint`, metadata, MIT) so publishing later is icon + screenshots + PR.

## Decisions

### Data access
- AppleScript only (JXA through `runAppleScript` from `@raycast/utils`, `language: "JavaScript"`). No direct SQLite reads.
- All tags and counts come from one script call that returns JSON.
- `tell application "Things3"` launches Things if it isn't running. Acceptable.

### Facts verified against Things 3 (sdef + probes, 2026-12-03)
- `tag` has `id`, `name`, `parent tag` (rw), `keyboard shortcut`, child `tags`, and read-only `to dos`.
- `tag.toDos` **includes items tagged with descendant tags** and **excludes Logbook items**. So it can't be used for counts.
- Top-level `toDos` excludes Logbook too. Logbook and Trash are separate lists (`lists.byName("Logbook" | "Trash")`).
- Areas have `tag names` but aren't reachable from a tag; scan `areas` separately.
- Item tags are read and written as `tag names`, a string joined with `", "`.
- Reading 15 tags + counts takes ~0.5s.
- `parent tag` can be set to another tag but **never cleared**: `null`, `missing value`, `""` and `move … to end of tags` are all refused. Moving a tag to top level therefore **rebuilds** it: new top-level tag under a temporary name → merge the old tag into it (retag items, move children, delete old) → rename it back and copy the keyboard shortcut. The tag's Things ID and position in Things order change; items and children are kept. Verified end to end with temp tags and a temp to-do.
- Renaming a tag (`name`) updates every item's `tag names`; items reference the tag, not the string.

### Counts ("used")
- A tag's count = items whose `tag names` contains that tag directly (descendants don't count). Scan open to-dos, projects, Logbook, Trash and areas, deduplicated by id.
- **Unused** = neither the tag nor any descendant tag is on an item, anywhere (Logbook and Trash included). A parent whose children have items counts as used. Deleting an unused tag (with its subtree) loses nothing.
- Each row shows the total as an accessory (`14 items`). No open/done split.

### List UI
- One flat, searchable `List`.
- Row: title = tag name; `subtitle` = parent chain (`Desk > Work`), empty for top-level tags; accessory = item count with a to-do check-circle icon (`✓ 14 items`).
- `keywords` include the ancestor names, so searching "Work" finds its children.
- Search-bar dropdown filter (default All), each option with its tag count, e.g. `Unused (2)`: **All**; *Usage*: **Used / Unused**; *Structure*: **Root Level** (top-level tags; in a Show Child Tags list, that tag's direct children) and **No Children** (leaf tags). One option at a time (Raycast allows one dropdown). In a Show Child Tags list the counts cover that tag's descendants only.
- **Sort by…** submenu (`⌥⌘S`; `⌘⇧S` is Raycast's common Duplicate shortcut): **Name** (default, alphabetical by the tag's own name, ignoring parents; ties by full path), **Things order**, **Usage** (count, descending; ties by name). The Edit form's Parent list stays in full-path order. Remembered with `useCachedState`.
- ↵ edits the tag (Edit Tag form); ⌘↵ opens it in Things (`things:///show?id=<tagId>`; fall back to `show?query=<name>` if Things doesn't accept tag ids). No in-extension browse view. Known caveat with `query`: a project or area with the same name may open instead.
- Child tags: tags with children show three accessories: `🏷 2 child tags`, `✓ 0 direct items`, `✓ 10 items via child tags`. "Via" counts items carrying any descendant tag (any depth), each once; an item that also has the tag itself counts in both. Tags without children keep the single `✓ N items`. The Used/Unused filter counts both direct and via-child items; Usage sort uses the direct count. **Show Child Tags** (`⌘→`) pushes the same list scoped to that tag's descendants (same rows, actions, filter, sort); it only appears on tags with children. Inside it, **Back** (`⌘←`, or Esc) returns to the list it was opened from.
- Loading: `useCachedPromise`. The list shows from cache instantly, refreshes in the background, and revalidates after every change.

### Edit Tag form (create, rename, reparent)
- One form: **Name** + **Parent** dropdown (`None` + every tag except itself and its descendants).
- **Create Tag** is its own command (the form, empty); after saving it closes Raycast with a "Created tag" HUD. In View Tags, `⌘E` opens the form filled in (Edit). There is no create action inside View Tags.
- Validation: name not empty; no other tag with the same name (case-insensitive); parent can't make a cycle (already prevented by the dropdown).
- Parent → None on a tag that has a parent uses the rebuild above.

### Delete
- `confirmAlert` (destructive) with the count: "Delete 'Work'? It will be removed from 14 items."
- If the tag has children, **the whole subtree is deleted** (children first). The alert lists every child tag by path and counts the items that lose at least one of the tags, each item once. (Changed at the M4 checkpoint; it replaces the earlier "children move up" rule.)

### Merge
- Action **Merge Into…** (`⇧⌘M`) pushes a searchable list of target tags, sorted by name (excluding the source and its descendants).
- Confirmation: "Retag 14 items, move 2 child tags under Work, delete Clients?"
- Steps: add the target to every item that has the source (to-dos, projects, Logbook, Trash, areas) and remove the source from them; reparent the source's children under the target; delete the source.
- No duplicate auto-detection. Search shows near-duplicates side by side.

### Errors
- Things missing or Automation permission denied: `showFailureToast` with an action to open Privacy & Security → Automation. No retries or fallbacks.

### Out of scope (v1)
- Bulk tagging of to-dos.
- Duplicate auto-detection / fuzzy matching.
- Tag keyboard shortcuts.
- A browse view of a tag's items inside Raycast.
- Store submission (icon, screenshots, PR) until decided.

## Layout

Mirrors `raycast-2do`:
- `extension/`: the Raycast extension (`src/view-tags.tsx`, `src/things.ts` for JXA calls, `src/tags.ts` for pure logic).
- `tests/`: Vitest for the pure logic in `src/tags.ts` (paths, descendants, filters, sorts, tag-name string edits). No AppleScript tests.
- Root `package.json` with pass-through scripts (`dev`, `build`, `lint`, `test`).

## Milestones

Each milestone marked ✋ changes the UI. Stop after it, ask for a look in `npm run dev`, and adjust before moving on.

### M1: Scaffold + data layer (no UI)
- [x] Extension scaffold (package.json, tsconfig, eslint, prettier, icon), root scripts, tests package.
- [x] `things.ts`: `fetchTags()` → `{ id, name, parentId, count }[]` in Things order, from one JXA call.
- [x] `tags.ts`: build parent chains, descendants, filter (All/Used/Unused), sort (Path/Things order/Usage), usage counting. (Adding/removing a tag in a `tag names` string moves to M5.)
- [x] Tests for `tags.ts`.

### M2: Tag list ✋ (first checkpoint)
- [x] List with subtitle chain, keywords, count accessory.
- [x] All/Used/Unused dropdown; Sort by… submenu, remembered.
- [x] ↵ opens the tag in Things (`show?id=` works for tags; verified).
- [x] Failure toast with the Automation settings action.

### M3: Edit Tag form ✋
- [x] Create (now the Create Tag command) and Edit (`⌘E`) with name + parent, validation (also rejects commas, since items store tags as a comma-joined string), revalidate after save.
- [x] Merge core (`retag`, `mergeInto`) pulled forward from M5: move-to-top needs it.

### M4: Delete + child tags ✋
- [x] Delete: confirm with count; deletes the whole subtree, listing child tags in the alert; revalidate.
- [x] Child count accessory and Show Child Tags (`⌘→`).

### M5: Merge ✋
- [x] Merge Into… (`⇧⌘M`) target picker and confirmation (core logic landed in M3).

### M6: Store readiness (when decided)
- [x] CHANGELOG (`extension/CHANGELOG.md`, Initial Version).
- [ ] Two screenshots in `extension/metadata/`, per `SCREENSHOTS.md`: View Tags (Root Level) and Create Tag. Real data; root tags only.
- [ ] Icon, README, `ray lint` clean, PR to `raycast/extensions`.
