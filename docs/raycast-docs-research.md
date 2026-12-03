# Raycast docs research: Store readiness of "Manage Tags in Things"

Researched 2026-12-03 against the live Raycast developer docs (Markdown versions), the Raycast manual's Extensions Guidelines, the `raycast/extensions` repo, the `raycast/eslint-plugin` repo and the npm registry. Every rule below cites the page it came from. Code references are `file:line` in this repo.

Local checks run for this report (read-only): `npx eslint src` in `extension/` passed with no warnings, and so did `npx tsc --noEmit`. `ray lint` and `ray build` were **not** run, because both can write generated files.

## Top fixes, ordered by importance for Store acceptance

1. **Add `extension/README.md`.** The extension needs macOS Automation permission for Raycast to control Things 3. Some operations also need explaining: moving a tag to the top level rebuilds it, and Delete removes the whole subtree. The docs ask for a README when an extension needs "enabling some preferences in other applications, or has non-trivial use cases" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)). The manual says setup information "should be in the extension's README file" ([guidelines](https://manual.raycast.com/extensions-guidelines.md)). → [README](#readme-and-setup-documentation)
2. **Be ready to justify a separate extension next to the existing "Things" extension.** Among the listed rejection reasons: "There is an extension on our Store providing very similar value" ([guidelines](https://manual.raycast.com/extensions-guidelines.md)). The store-prep page also says to contribute "a simple command that compliments an existing extension" to that extension. The published `things` extension (author `loris`) has no tag-management commands, only a `get-tags` AI tool ([its package.json](https://raw.githubusercontent.com/raycast/extensions/main/extensions/things/package.json)), so a standalone extension is defensible. Explain that in the PR description. → [Value & uniqueness](#value-uniqueness-and-review-process)
3. **Bump `@raycast/api` to the latest version.** The extension pins `2.14.0` (`extension/package.json:44`), but npm `latest` is `2.15.0` (`npm view @raycast/api version`). The docs say: "Ensure you are using the latest Raycast API version" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)). `@raycast/utils` 2.3.3 and `@raycast/eslint-config` 2.2.0 are already the latest. → [Manifest](#manifest-packagejson)
4. **Add Store screenshots to `extension/metadata/`, at least three.** None exist yet, and `SCREENSHOTS.md:3` plans two. "You can add a maximum of six screenshots. We recommend adding at least three" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)). Candidates for the third shot: the Edit Tag form, the Merge picker, or a Show Child Tags list. → [Screenshots](#screenshots)
5. **Check that `author` is your Raycast Store handle.** The manifest has `"author": "danielhaven"` (`extension/package.json:7`). The docs require "your **Raycast** account username in the `author` field", and CI checks that "the author is valid" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md), [security](https://developers.raycast.com/information/security.md)). This report could not confirm the handle.
6. **Run `npm run build` and `npm run lint`, and test the distribution build in Raycast before opening the PR.** This is required by the docs and is a PR-template checkbox ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md), [PR template](https://github.com/raycast/extensions/blob/main/.github/pull_request_template.md)).
7. **Don't set `navigationTitle` in the Create Tag root command.** `tag-form.tsx:53` sets `"Create Tag"` when there is no `tag`, which is the root view of the `create-tag` command. The guideline: "Don't change the `navigationTitle` in the root command" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)). Fix: `navigationTitle={tag ? \`Edit ${tag.name}\` : undefined}`.
8. **Make the empty state helpful when Things can't be read.** If the JXA call fails (Automation denied, or Things missing), View Tags shows the toast plus a bare "No tags" empty view (`view-tags.tsx:114`). The best-practices page says that when a runtime dependency is missing, the extension should "show a helpful message". Use `error` from `useTags()` to show an error EmptyView with the Open Automation Settings action. Also make the filter-specific empty text say what's empty, e.g. "No unused tags". → [List](#list)
9. **Prefer `failureToastOptions` to overriding `onError` in `useCachedPromise`.** `use-tags.ts:10-15` replaces the default handler, which "will log the error and show a generic failure toast with an action to retry". The documented option `failureToastOptions` customises exactly "title, message, and primary action" ([useCachedPromise](https://developers.raycast.com/utilities/react-hooks/usecachedpromise.md)). This is low risk but is the documented pattern.
10. **Polish (advisory, unlikely to block):**
    - The extension title is a verb phrase. The docs say "Aim to use nouns rather than verbs" (e.g. "Things Tag Manager").
    - Consider a command `subtitle` of `"Things"` so "View Tags" and "Create Tag" have context in root search ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
    - `CHANGELOG.md:11` says "Merge Into…" but the action is "Merge into…" (`view-tags.tsx:189`). The lint rule lowercases "into", so change the changelog to match.
    - `PLAN.md:34` says ⇧⌘S is the common Duplicate shortcut. The docs list Duplicate as ⌘D on macOS ([Keyboard](https://developers.raycast.com/api-reference/keyboard.md)). ⌥⌘S is still fine.

---

## Manifest (`package.json`)

**Rules** ([manifest](https://developers.raycast.com/information/manifest.md), [store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)):
- Required extension fields: `name`, `title`, `description`, `icon`, `author`, `platforms`, `categories`.
- `name` is "used in the Store link to your extension, so keep it short and URL compatible".
- `icon` must be PNG, "512 x 512 pixels"; an `@dark` variant is optional.
- `author` is "Your Raycast Store handle (username)".
- `platforms`: "If the extension uses some platform-specific APIs, restrict which platform can install it."
- License: "Ensure you use `MIT` in the `license` field".
- Use "the latest Raycast API version".
- Use npm "and include `package-lock.json` in your pull request".
- Each command requires `name`, `title`, `description` and `mode`; `subtitle` and `keywords` are optional.
- No `version` field: "you do *not* declare a version property in the manifest" ([versioning](https://developers.raycast.com/information/versioning.md)).
- The `publish` script should be `"npx @raycast/api@latest publish"` ([publish](https://developers.raycast.com/basics/publish-an-extension.md)).

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Required fields present | `extension/package.json:3-35` | complies |
| `name` short, URL-safe (`things-tags`) | `extension/package.json:3` | complies |
| `license: MIT` (root `LICENSE` is MIT too) | `extension/package.json:18` | complies |
| `platforms: ["macOS"]`; `runAppleScript` is "Only available on macOS" ([runAppleScript](https://developers.raycast.com/utilities/functions/runapplescript.md)) | `extension/package.json:19-21` | complies |
| No `version` field | `extension/package.json` | complies |
| `package-lock.json` tracked by git | `extension/package-lock.json` | complies |
| Scripts `build`/`dev`/`lint`/`fix-lint`/`publish` | `extension/package.json:36-42` | complies |
| Latest `@raycast/api` (2.14.0 vs 2.15.0 on npm) | `extension/package.json:44` | **doesn't comply**: bump it |
| `author` is the Raycast handle | `extension/package.json:7` | unclear: verify |
| Command `mode: "view"` for both (both render UI) | `extension/package.json:27,33` | complies |

## Naming: extension title, description, command titles

**Rules** ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)):
- Titles follow the Apple Style Guide (title case).
- Extension title: "Make it easy for people to understand what it does"; "Aim to use nouns rather than verbs" (`Emoji Search` beats `Search Emoji`).
- Description, in one sentence:
  - "Lead with what people can do, using the words they would search for".
  - "Keep it between about 50 and 155 characters".
  - "Write a sentence, not a title: sentence case, US English, ending with a period."
  - Leave out filler such as "quickly".
  - "Only mention a platform … if it matches the `platforms` field".
- Command title: "Usually it's `<verb> <noun>` structure or just `<noun>`"; "Avoid articles".
- Command subtitle: "Usually, it's an app or service name that you integrate with"; don't use it as a description.
- Restricted word: "Assistant" ([guidelines](https://manual.raycast.com/extensions-guidelines.md)).

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Title "Manage Tags in Things": title case, descriptive, but a verb phrase | `extension/package.json:4` | complies (advisory: a noun form like "Things Tag Manager" fits the guideline better) |
| Description: 85 characters, one sentence, action-first, names Things 3, ends with a period, no filler | `extension/package.json:5` | complies |
| Command titles "View Tags", "Create Tag": verb + noun, no articles | `extension/package.json:25,31` | complies |
| Command descriptions are sentences ending with a period | `extension/package.json:26,32` | complies |
| No command `subtitle` | `extension/package.json:23-34` | complies (advisory: `"subtitle": "Things"` adds context in root search) |
| No restricted words | – | complies |

## Icon

**Rules**:
- "512x512px icon in `png` format".
- "should look good in both light and dark themes".
- "Extensions that use the default Raycast icon will be rejected".
- "remove unused assets and icons" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
- PR checklist: "files in the `assets` folder are used by the extension itself" ([PR template](https://github.com/raycast/extensions/blob/main/.github/pull_request_template.md)).

**Compliance**: `extension/assets/icon.png` is 512 × 512 (checked with `sips`). It's a custom white tag on a blue rounded square, which reads on both themes. It is the only asset and it's referenced at `extension/package.json:6`. Verdict: **complies**.

## Categories

**Rules**: "All extensions should be published with at least one category"; categories "are case-sensitive and should follow the Title Case convention". `Productivity` is a listed category, with Todoist as its example ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).

**Compliance**: `["Productivity"]` (`extension/package.json:8-10`). Verdict: **complies**.

## Keywords

**Rules**: extension `keywords` are "keywords for which the extension can be searched for in the Store". Command `keywords` are "An optional array of keywords for which the command can be searched in Raycast" ([manifest](https://developers.raycast.com/information/manifest.md)). `List.Item` `keywords` are "additional indexable strings for search" ([List](https://developers.raycast.com/api-reference/user-interface/list.md)).

**Compliance**:
- Extension keywords `things`, `things 3`, `tags`, `todo`, `gtd` (`extension/package.json:11-17`): complies.
- No command keywords: optional, complies. You could add `things` so typing "things tags" finds the commands, though a subtitle (fix 10) is indexed too: "The subtitle is indexed so you can still search using subtitle and title" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
- Item keywords are the ancestor names (`view-tags.tsx:121`, `merge-picker.tsx:44`): complies.

## README and setup documentation

**Rules**:
- for setup such as "enabling some preferences in other applications, or has non-trivial use cases", "provide a README file at the root folder"
- README media goes "in a top-level `media` folder" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
- The manual: "users have all the information they need to set it up and use it; This information should be in the extension's README file" ([guidelines](https://manual.raycast.com/extensions-guidelines.md)).
- The file-structure page lists `README.md` at the extension root ([file structure](https://developers.raycast.com/information/file-structure.md)).
- PR checklist: README assets must be "located outside the metadata folder" ([PR template](https://github.com/raycast/extensions/blob/main/.github/pull_request_template.md)).
- On AppleScript-driven extensions, the docs say only that "checks don't always have to be strict" when "using AppleScript to control Spotify" ([best practices](https://developers.raycast.com/information/best-practices.md)). The developer docs have no page specific to Automation permission; the README requirement above is the rule that applies.

**Compliance**: `extension/README.md` is missing. The extension needs Things 3 and the macOS Automation permission prompt ("Raycast wants to control Things3"), which `use-tags.ts:5,13` already points to. Some behaviour is non-trivial:
- Moving a tag to the top level rebuilds it, so its Things ID and order change (`things.ts:13-14`, `PLAN.md:21`).
- Delete removes child tags (`view-tags.tsx:70-76`).
- Counts include the Logbook and Trash.

Verdict: **doesn't comply**. The README should cover:
- the requirement for Things 3;
- the Automation prompt, and how to re-enable it under System Settings → Privacy & Security → Automation → Raycast → Things;
- what counts as "used";
- the rebuild caveat;
- delete and merge semantics.

## Screenshots

**Rules** ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md), [file structure](https://developers.raycast.com/information/file-structure.md)):
- Count: "maximum of six screenshots. We recommend adding at least three".
- Format: 2000 × 1250 px, 16:10, PNG, in `metadata/`.
- How to capture: use **Capture Window** with **Save to Metadata**, in development mode.
- Use a consistent background.
- "Do not share sensitive data".
- "Do not include screenshots of other applications".
- Avoid mixing light and dark themes.

**Compliance**:
- `extension/metadata/` doesn't exist yet. `SCREENSHOTS.md` plans two shots and correctly describes the size, the capture method and the same-wallpaper rule (`SCREENSHOTS.md:3-11`).
- Verdict: **doesn't comply yet** (no screenshots). Below the recommended count, even with the plan.
- `SCREENSHOTS.md:11` says `npm run lint` rejects other sizes. The CLI docs only say lint "runs ESLint for all files in the `src` directory" ([CLI](https://developers.raycast.com/information/developer-tools/cli.md)). CI does check that "required assets have the correct format" ([security](https://developers.raycast.com/information/security.md)). **Unclear**: test it once, or reword it as "CI/`ray lint` may reject".

## Version history (CHANGELOG)

**Rules**:
- `CHANGELOG.md` sits at the extension root.
- Each entry has an h2 title "within square brackets", then ` - `, then `{PR_MERGE_DATE}` ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).

**Compliance**: `extension/CHANGELOG.md:1-3` uses `# Manage Tags in Things Changelog` and `## [Initial Version] - {PR_MERGE_DATE}`. Verdict: **complies**.

Nits:
- Line 11 "Merge Into…" doesn't match the action title "Merge into…".
- Line 9 advertises ⌘E for Edit Tag, which the Action Panel won't display (see [Action Panel](#action-panel-and-actions)).

## Build, lint, publish

**Rules**:
- "run a distribution build with `npm run build` locally … Open the extension in Raycast to check whether everything works"; "you can perform linting … by running `npm run lint`" ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
- `ray lint` "runs ESLint for all files in the `src` directory" ([CLI](https://developers.raycast.com/information/developer-tools/cli.md)).
- The default ESLint config is `defineConfig([...raycastConfig])`, and adding "too many personal ESLint preferences" is discouraged ([ESLint](https://developers.raycast.com/information/developer-tools/eslint.md)).
- Publishing: `npm run publish` opens the PR, or fork `raycast/extensions` by hand ([publish](https://developers.raycast.com/basics/publish-an-extension.md)).
- PR template: description, screencast, and a checklist (guidelines read, build tested, assets used, README assets outside `metadata`) ([PR template](https://github.com/raycast/extensions/blob/main/.github/pull_request_template.md)).

**Compliance**:
- `extension/eslint.config.js` is exactly the default config: complies.
- `npx eslint src` and `npx tsc --noEmit` both pass: complies.
- `npm run build` and the distribution-build test still need doing: unclear (not run here).
- Repo layout: the extension lives in `extension/`, with `tests/` and the root `package.json` outside it. Only `extension/` goes into `raycast/extensions/extensions/<name>`. Don't copy `tests/` in, and check that `extension/` builds on its own (it has its own `package.json` and lock file). Complies.
- A screencast is requested for new extensions in the PR: plan for one.

## Value, uniqueness and review process

**Rules** ([guidelines](https://manual.raycast.com/extensions-guidelines.md)):
- "bring something that Raycast or other extensions don't provide yet".
- "services must be grouped in one extension you must increment an existing extension rather than create a new one".
- Rejection reasons include "an extension on our Store providing very similar value".

The store-prep page is more permissive ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)):
- "If your extension works standalone and brings something new to the Store, it's acceptable to create a new one".
- Contribute instead when adding "a simple command that compliments an existing extension".
- "We cannot merge significant contributions without the author's sign-off."

On review timing, PRs are "Marked as stale after 14 days of inactivity" and "Closed after 21 days" ([guidelines](https://manual.raycast.com/extensions-guidelines.md)).

**Compliance**: the existing `things` extension covers to-dos, projects, lists and AI tools, with no tag rename, reparent, merge or delete ([package.json](https://raw.githubusercontent.com/raycast/extensions/main/extensions/things/package.json)). Verdict: **unclear**.
- The case for standalone: tag maintenance is a distinct workflow, and the move-to-top rebuild is significant logic that the Things extension's author would have to sign off on.
- In the PR description, address why this is separate.
- Alternatively, ask the `things` maintainer about contributing it there.

## Security, permissions, data

**Rules**:
- "Extensions requesting Keychain Access will be rejected".
- "It's not allowed to include external analytics".
- Don't bundle opaque binaries ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)).
- Extensions "are not further sandboxed"; privacy-protected access needs macOS permissions granted to Raycast ([security](https://developers.raycast.com/information/security.md)).

**Compliance**: no Keychain, network, analytics or binaries. The only side channel is Apple Events to Things through `runAppleScript` (`things.ts:90`), and that is covered by the macOS Automation permission. Verdict: **complies**, apart from documenting the permission (fix 1).

## UI/UX guidelines (store prep)

**Rules** ([store prep](https://developers.raycast.com/basics/prepare-an-extension-for-store.md)):
- Actions "should also follow the **Title Case** naming convention".
- "Provide icons for actions if there are other actions with icons".
- "Add ellipses `…` for actions that will have a submenu. Don't repeat the parent action name in the submenu".
- "Use the Navigation API for pushing new screens".
- Empty states: avoid a "flickering empty state view" by showing the loading indicator.
- Navigation title: don't set it in the root command; "Avoid long titles".
- "Don't leave the search bar without a placeholder"; add placeholders in text fields.
- Use US English.

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Title Case actions: "Edit Tag", "Open in Things", "Show Child Tags", "Back to Parent Tag", "Back to All Tags", "Sort by…", "Refresh", "Merge into…", "Delete Tag", "Save Tag", "Create Tag". Lowercase "in/by/into/to" matches the lint rule's list of prepositions it leaves lowercase ([title-case.ts](https://github.com/raycast/eslint-plugin/blob/main/lib/title-case.ts)); ESLint passes | `view-tags.tsx:63,149,154,157,167,181,189,195`, `tag-form.tsx:56`, `merge-picker.tsx:48` | complies |
| Icons on all list actions | `view-tags.tsx:64,150,154,158,168,182,190,196`, `merge-picker.tsx:48` | complies |
| Submenu with `…`, children don't repeat parent ("Name", "Things Order", "Usage") | `view-tags.tsx:166-179` | complies |
| Push via `Action.Push` / `useNavigation` (no custom stack) | `view-tags.tsx:148,156,188`, `tag-form.tsx:19,43`, `merge-picker.tsx:8,29` | complies |
| No flicker: `isLoading` on List; cached data first | `view-tags.tsx:97`, `use-tags.ts:9` | complies |
| Root View Tags leaves `navigationTitle` undefined; pushed views set it | `view-tags.tsx:98`, `merge-picker.tsx:37` | complies |
| Root Create Tag form sets `navigationTitle="Create Tag"` | `tag-form.tsx:53` | **doesn't comply** (fix 7) |
| Long titles: scoped list title is the full path `A > B > C` | `view-tags.tsx:98` | complies; deep trees could get long, so consider `scope.name` |
| Search placeholders | `view-tags.tsx:99`, `merge-picker.tsx:37` | complies |
| Text field placeholder | `tag-form.tsx:60` | complies |

## List

**Rules** ([List](https://developers.raycast.com/api-reference/user-interface/list.md)):
- "Use built-in filtering for best performance."
- Items match on "`title` or `keywords`".
- `searchBarAccessory` takes a `List.Dropdown` (opened with ⌘P). Its `tooltip` is required; `storeValue` is optional.
- `List.EmptyView` replaces the default "No results". It is "*never* displayed if the `List`'s `isLoading` property is true and the search bar is empty".
- Accessories take `text`, `icon` and `tooltip`.
- `isShowingDetail`: if used, "it is recommended not to show any accessories" (not used here).

The best-practices page adds: render quickly and use `isLoading` ([best practices](https://developers.raycast.com/information/best-practices.md)).

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Built-in filtering, ancestors as keywords | `view-tags.tsx:119-121` | complies |
| Dropdown with required `tooltip`, sections, controlled `value`/`onChange`, remembered via `useCachedState` rather than `storeValue` (both documented) | `view-tags.tsx:45,100-111` | complies |
| Accessories with icons and tooltips | `view-tags.tsx:122-144` | complies |
| EmptyView exists and keeps the Back action in scoped lists | `view-tags.tsx:114` | complies |
| EmptyView content: always "No tags", even after a read failure or when a filter matches nothing | `view-tags.tsx:114` | improvement (fix 8): branch on `error` (from `useTags()`) and on `filter`, and add `description` |
| Merge picker: no EmptyView (the default "No results" shows when there's no other tag) | `merge-picker.tsx:37-53` | complies (optional: "No other tags to merge into") |

## Action Panel and Actions

**Rules** ([Action Panel](https://developers.raycast.com/api-reference/user-interface/action-panel.md), [Actions](https://developers.raycast.com/api-reference/user-interface/actions.md)):
- "The first and second action become the primary and secondary action": ↵ and ⌘↵ in List, ⌘↵ and ⌘⇧↵ in Form.
- an alternative shortcut on the primary/secondary action "won't be displayed in the Action Panel."
- Use sections "to help guide the user to related actions".
- `Action.Style.Destructive` is "when your action has something that user should be careful about". "Use the confirmation Alert if the action is doing something that user cannot revert."
- `Action.Open` takes a `target` that can be a URL.

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Primary = Edit Tag (↵), secondary = Open in Things (⌘↵) | `view-tags.tsx:148-154` | complies |
| Edit Tag also has ⌘E (`Common.Edit`), but as the primary action that shortcut "won't be displayed" | `view-tags.tsx:151` | complies; it works but is hidden. Keep it (harmless) or drop the CHANGELOG mention |
| Sections: navigate / view options / destructive | `view-tags.tsx:147-201` | complies |
| Delete: `Action.Style.Destructive` + `confirmAlert` | `view-tags.tsx:194-200,77-83` | complies |
| Merge is destructive (deletes source) and confirms with a Destructive alert; the push action itself isn't styled destructive, which is fine because it only opens a picker | `view-tags.tsx:188-193`, `merge-picker.tsx:16-21` | complies |
| `Action.Open` with `things:///show?id=` URL | `view-tags.tsx:154` | complies |
| Form submit via `Action.SubmitForm` with useForm's `handleSubmit` | `tag-form.tsx:56` | complies |

## Keyboard shortcuts

**Rules**:
- Keyboard docs ([Keyboard](https://developers.raycast.com/api-reference/keyboard.md)):
  - "Use the Common shortcuts whenever possible".
  - Common shortcuts on macOS: Copy ⌘⇧C, CopyName ⌘⌥C, CopyPath ⌘⌃C, Save ⌘S, Duplicate ⌘D, Edit ⌘E, MoveDown ⌘⌥↓, MoveUp ⌘⌥↑, New ⌘N, Open ⌘O, OpenWith ⌘⇧O, Pin ⌘., Refresh ⌘R, Remove ⌃X, RemoveAll ⌃⇧X, ToggleQuickLook ⌘Y.
  - Ambiguous modifiers need per-platform shortcuts, but only in multi-platform extensions.
- Reserved shortcuts, from the official ESLint rule `@raycast/no-reserved-shortcut` ([rule doc](https://github.com/raycast/eslint-plugin/blob/main/docs/rules/no-reserved-shortcut.md)): ⌘W, delete, deleteForward, ⌘⌫, ⌥⌫, Esc, ⌘K, ⌘,, ⌘P, ⇧⌘/, ↵, ⌘Q, ⌘Esc, ⌘↵, ⌘A.
- `@raycast/prefer-common-shortcut` warns when a literal shortcut equals a common one ([rule doc](https://github.com/raycast/eslint-plugin/blob/main/docs/rules/prefer-common-shortcut.md)).
- `@raycast/no-ambiguous-platform-shortcut` only applies when `platforms` has more than one value ([rule doc](https://github.com/raycast/eslint-plugin/blob/main/docs/rules/no-ambiguous-platform-shortcut.md)).

**Compliance**

| Shortcut | Code | Verdict |
|---|---|---|
| ⌘E `Keyboard.Shortcut.Common.Edit` | `view-tags.tsx:151` | complies |
| ⌘R `Common.Refresh` | `view-tags.tsx:183` | complies |
| ⌃X `Common.Remove` for Delete | `view-tags.tsx:198` | complies |
| ⌘→ Show Child Tags | `view-tags.tsx:159` | complies: not reserved, not a Common shortcut |
| ⌘← Back | `view-tags.tsx:65` | complies, same as above. Esc already pops ([Navigation](https://developers.raycast.com/api-reference/user-interface/navigation.md)). ⌘←/⌘→ are also macOS text-cursor keys in the search bar; the docs don't reserve them. Unclear whether typing in the search bar shadows them; test it |
| ⌥⌘S Sort by… | `view-tags.tsx:169` | complies (Common Save is ⌘S, Duplicate is ⌘D) |
| ⇧⌘M Merge into… | `view-tags.tsx:191` | complies |
| macOS-only, so `cmd` literals aren't ambiguous | `extension/package.json:19-21` | complies |
| `PLAN.md:34` says ⇧⌘S is Raycast's common Duplicate | `PLAN.md:34` | inaccurate per the Keyboard docs (Duplicate = ⌘D); fix the note |

## Navigation

**Rules**: `useNavigation` gives `push` and `pop`. "To push a new component, use the Push Action." "When a user presses `ESC`, we automatically pop" ([Navigation](https://developers.raycast.com/api-reference/user-interface/navigation.md)).

**Compliance**:
- Uses `Action.Push` for Edit, Show Child Tags and Merge.
- `pop` after an Edit save (`tag-form.tsx:43`), after a merge (`merge-picker.tsx:29`) and for Back (`view-tags.tsx:66`).
- The Create command doesn't pop; it closes through the HUD.

Verdict: **complies**.

## Form and `useForm`

**Rules**:
- useForm is "the recommended way to do deal with validations"; "if the Form has any errors, the `Action.SubmitForm` `onSubmit` callback won't be triggered" ([best practices](https://developers.raycast.com/information/best-practices.md)).
- A `useForm` validator "must return a string when the validation is failing"; spread `itemProps` onto items ([useForm](https://developers.raycast.com/utilities/react-hooks/useform.md)).
- Form has `isLoading` and `navigationTitle`; `enableDrafts` is optional ([Form](https://developers.raycast.com/api-reference/user-interface/form.md)).

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| `useForm` with validation (required, no commas, case-insensitive unique) | `tag-form.tsx:23-34` | complies |
| `itemProps` spread on TextField and Dropdown | `tag-form.tsx:60-61` | complies |
| `isLoading` while tags load (Create command) | `tag-form.tsx:52`, `create-tag.tsx:7` | complies |
| Root `navigationTitle` | `tag-form.tsx:53` | doesn't comply (fix 7) |
| Duplicate-name check uses cached tags; a tag created in Things a moment ago could slip past until revalidated | `tag-form.tsx:31` | complies (edge case; optional to re-check inside the JXA call) |

## Feedback: Toast, HUD, Alert

**Rules**:
- Feedback page ([Feedback](https://developers.raycast.com/api-reference/feedback.md)):
  - Use a Toast "when an asynchronous operation is happening or when an error is thrown".
  - Use a HUD "to confirm an action worked after closing Raycast".
  - Use an Alert "to ask for confirmation before taking an action".
- `Toast.Style.Animated` "should be shown until a process is completed"; update the same toast to Success or Failure ([Toast](https://developers.raycast.com/api-reference/feedback/toast.md)).
- `showToast()` "will fallback to showHUD() if the Raycast window is closed" ([Toast](https://developers.raycast.com/api-reference/feedback/toast.md)).
- `showHUD` closes the main window ([HUD](https://developers.raycast.com/api-reference/feedback/hud.md)).
- Use `Alert.ActionStyle.Destructive` "for confirmations of a destructive action" ([Alert](https://developers.raycast.com/api-reference/feedback/alert.md)).
- `showFailureToast(error, { title, primaryAction })` ([showFailureToast](https://developers.raycast.com/utilities/functions/showfailuretoast.md)).
- "In most cases, it's best to show a `Toast` with information about the error" ([best practices](https://developers.raycast.com/information/best-practices.md)). "You should show a toast for all expected errors" ([debug](https://developers.raycast.com/basics/debug-an-extension.md)).

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Animated → Success toast for delete/save/merge | `view-tags.tsx:84-88`, `tag-form.tsx:36-41`, `merge-picker.tsx:23-27` | complies |
| Failures via `showFailureToast` with a descriptive title | `view-tags.tsx:90`, `tag-form.tsx:45`, `merge-picker.tsx:31` | complies |
| Failure toast for the read path with a "Open Automation Settings" primary action | `use-tags.ts:11-14` | complies |
| Create Tag: HUD after success (the window closes) | `create-tag.tsx:7` | complies (the Success toast just before it at `tag-form.tsx:40-41` is redundant here but harmless) |
| Destructive `confirmAlert` for delete and merge, with counts in `message` | `view-tags.tsx:77-82`, `merge-picker.tsx:16-21` | complies |

## Data hooks: `useCachedPromise`, `usePromise`, `useCachedState`

**Rules**:
- `useCachedPromise` ([useCachedPromise](https://developers.raycast.com/utilities/react-hooks/usecachedpromise.md)):
  - It is stale-while-revalidate, and "The last value will be kept between command runs".
  - "The value needs to be JSON serializable. The function is assumed to be constant".
  - Default `onError` "will log the error and show a generic failure toast with an action to retry"; `failureToastOptions` customises "title, message, and primary action".
  - `revalidate` re-runs the function; `mutate` supports optimistic updates.
  - `usePromise` has the same error options but no cache ([usePromise](https://developers.raycast.com/utilities/react-hooks/usepromise.md)).
- `useCachedState` ([useCachedState](https://developers.raycast.com/utilities/react-hooks/usecachedstate.md)):
  - Its value is "kept between command runs" and must be JSON serializable.
  - "hooks using the same key will share the same state".

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| `useCachedPromise(fetchTags, [])`: constant function, plain-JSON `Snapshot` | `use-tags.ts:9`, `things.ts:93-113` | complies |
| `revalidate()` after every mutation | `view-tags.tsx:92,152,192`, `merge-picker.tsx:28,32` | complies |
| Custom `onError` instead of `failureToastOptions` | `use-tags.ts:10-15` | complies functionally; the documented option is cleaner (fix 9). Each `TagList` instance calls `useTags()`, so a pushed list on error can show its own toast too |
| `useCachedState("filter")` and `useCachedState("sort")`, JSON values | `view-tags.tsx:45-46` | complies. Keys are generic but no other command uses them. Optional: namespace them (`view-tags:filter`) |
| `usePromise` not used (cache wanted) | – | n/a |

## `runAppleScript` (JXA against Things 3)

**Rules** ([runAppleScript](https://developers.raycast.com/utilities/functions/runapplescript.md)):
- "Only available on macOS".
- `language?: "AppleScript" | "JavaScript"`.
- `timeout` "By default, the execution will timeout after 10000ms".
- A second overload passes `arguments: string[]`, and "can be used to pass arguments to a script".

**Compliance**

| Check | Code | Verdict |
|---|---|---|
| Imported from `@raycast/utils`, `language: "JavaScript"` | `things.ts:1,90` | complies |
| `timeout: 60_000`: raised above the 10 s default, which makes sense for full-library scans | `things.ts:90` | complies |
| Arguments embedded as a JSON literal in the script, not passed with the documented `arguments` overload | `things.ts:89` | complies (JSON is valid JavaScript, so there's no injection). The documented alternative is the `arguments` array with a JXA `run(argv)` entry point. Optional |
| Errors propagate to callers, which toast them | `things.ts:88-91` | complies |

## Cache and Environment APIs

**Rules**:
- `Cache` stores string data on disk; "By default, the cache is shared between the commands of an extension" ([Cache](https://developers.raycast.com/api-reference/cache.md)).
- `environment` exposes `isDevelopment`, `commandName`, `launchType`, etc. ([Environment](https://developers.raycast.com/api-reference/environment.md)).

**Compliance**: neither is used directly. The cross-command sharing of the `useCachedPromise` cache between View Tags and Create Tag is intended (`use-tags.ts:7`). Verdict: **n/a / complies**.

## Icons, Images, Colors

**Rules**: the built-in `Icon` enum is for actions and items. Local assets can have `@dark` variants ([Icons & Images](https://developers.raycast.com/api-reference/user-interface/icons-and-images.md)). Colors are optional ([Colors](https://developers.raycast.com/api-reference/user-interface/colors.md)).

**Compliance**: all the icons used (Tag, CheckCircle, Pencil, AppWindow, ChevronRight, ChevronLeft, ArrowUp, Checkmark, Circle, ArrowClockwise, Shuffle, Trash) exist in the documented enum. No colors are used. Verdict: **complies**.

Optional: `Icon.ArrowUp` for "Sort by…" reads as a direction. Another enum icon might fit better, but that's taste.

## Debugging and errors

**Rules** ([debug](https://developers.raycast.com/basics/debug-an-extension.md)):
- "We automatically disable console logging for store extensions."
- "All unhandled exceptions and Promise rejections are shown with an error overlay".
- Production errors are reported to the Extension Issue Dashboard.

**Compliance**: there are no `console.*` calls in `extension/src`. Every async user action has a try/catch with a toast. The one unguarded path is `remove()`, which calls `revalidate()` after the catch (`view-tags.tsx:92`), and that's fine. Verdict: **complies**.

## Terminology

The docs define these terms ([terminology](https://developers.raycast.com/information/terminology.md)):
- **Extension**: one or more commands, "installed from the Store".
- **Command**: an entry point "available in the root search".
- **Action**: lives in the **Action Panel** (⌘K).
- **Manifest**: the `package.json`.

This extension has two commands and no tools, so it isn't an AI Extension.

---

## URLs read

Raycast developer docs (Markdown):
- https://developers.raycast.com/llms.txt
- https://developers.raycast.com/basics/prepare-an-extension-for-store.md
- https://developers.raycast.com/basics/publish-an-extension.md
- https://developers.raycast.com/basics/debug-an-extension.md
- https://developers.raycast.com/basics/review-pullrequest.md
- https://developers.raycast.com/information/terminology.md
- https://developers.raycast.com/information/file-structure.md
- https://developers.raycast.com/information/manifest.md
- https://developers.raycast.com/information/best-practices.md
- https://developers.raycast.com/information/security.md
- https://developers.raycast.com/information/versioning.md
- https://developers.raycast.com/information/developer-tools/cli.md
- https://developers.raycast.com/information/developer-tools/eslint.md
- https://developers.raycast.com/api-reference/cache.md
- https://developers.raycast.com/api-reference/environment.md
- https://developers.raycast.com/api-reference/feedback.md
- https://developers.raycast.com/api-reference/feedback/alert.md
- https://developers.raycast.com/api-reference/feedback/hud.md
- https://developers.raycast.com/api-reference/feedback/toast.md
- https://developers.raycast.com/api-reference/keyboard.md
- https://developers.raycast.com/api-reference/user-interface/action-panel.md
- https://developers.raycast.com/api-reference/user-interface/actions.md
- https://developers.raycast.com/api-reference/user-interface/form.md
- https://developers.raycast.com/api-reference/user-interface/list.md
- https://developers.raycast.com/api-reference/user-interface/colors.md
- https://developers.raycast.com/api-reference/user-interface/icons-and-images.md
- https://developers.raycast.com/api-reference/user-interface/navigation.md
- https://developers.raycast.com/utilities/getting-started.md
- https://developers.raycast.com/utilities/functions/runapplescript.md
- https://developers.raycast.com/utilities/functions/showfailuretoast.md
- https://developers.raycast.com/utilities/react-hooks/usecachedstate.md
- https://developers.raycast.com/utilities/react-hooks/usepromise.md
- https://developers.raycast.com/utilities/react-hooks/usecachedpromise.md
- https://developers.raycast.com/utilities/react-hooks/useform.md

Raycast manual:
- https://manual.raycast.com/extensions-guidelines.md

GitHub `raycast/extensions`:
- https://raw.githubusercontent.com/raycast/extensions/main/CONTRIBUTING.md
- https://raw.githubusercontent.com/raycast/extensions/main/.github/pull_request_template.md
- https://raw.githubusercontent.com/raycast/extensions/main/extensions/things/package.json
- https://api.github.com/repos/raycast/extensions/contents/extensions/things/src

GitHub `raycast/eslint-plugin`:
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/prefer-title-case.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/no-reserved-shortcut.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/prefer-common-shortcut.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/prefer-ellipsis.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/no-ambiguous-platform-shortcut.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/docs/rules/prefer-placeholders.md
- https://raw.githubusercontent.com/raycast/eslint-plugin/main/lib/title-case.ts
- https://api.github.com/repos/raycast/eslint-plugin/contents/lib/rules

npm registry (via `npm view <pkg> version`): `@raycast/api` (2.15.0), `@raycast/utils` (2.3.3), `@raycast/eslint-config` (2.2.0).
