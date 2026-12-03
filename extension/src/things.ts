import { runAppleScript } from "@raycast/utils";
import { countUsage, type Tag } from "./tags";

type Snapshot = {
  tags: { ids: string[]; names: string[]; parentIds: (string | null)[] };
  items: { ids: string[]; tagNames: string[] }[];
};

// One JXA call: bulk property reads (one Apple Event per collection) keep it fast.
// Logbook and Trash are scanned explicitly because top-level `toDos` and `tag.toDos` skip the Logbook,
// and `tag.toDos` also includes descendant tags, so counts are computed from `tagNames` instead.
const SNAPSHOT_SCRIPT = `
const T = Application("Things3");
const lists = [T.toDos, T.projects, T.areas, T.lists.byId("TMLogbookListSource").toDos, T.lists.byId("TMTrashListSource").toDos];
JSON.stringify({
  tags: { ids: T.tags.id(), names: T.tags.name(), parentIds: T.tags.parentTag.id() },
  items: lists.map((c) => ({ ids: c.id(), tagNames: c.tagNames() })),
});
`;

export async function fetchTags(): Promise<Tag[]> {
  const raw = await runAppleScript(SNAPSHOT_SCRIPT, { language: "JavaScript", timeout: 30_000 });
  const { tags, items } = JSON.parse(raw) as Snapshot;
  const counts = countUsage(items);
  return tags.ids.map((id, order) => ({
    id,
    name: tags.names[order],
    parentId: tags.parentIds[order] ?? null,
    count: counts.get(tags.names[order]) ?? 0,
    order,
  }));
}
