import { describe, expect, it } from "vitest";
import { countUsage, descendantIds, filterRows, sortRows, withAncestors, type Tag } from "../extension/src/tags";

const tag = (id: string, name: string, parentId: string | null, count = 0, order = 0): Tag => ({
  id,
  name,
  parentId,
  count,
  order,
});

// Things order: Work, Desk, Urgent (under Work), Errands (under Desk), Alpha (under Urgent)
const tags = [
  tag("w", "Work", null, 5, 0),
  tag("d", "Desk", null, 0, 1),
  tag("u", "Urgent", "w", 9, 2),
  tag("e", "Errands", "d", 1, 3),
  tag("a", "Alpha", "u", 0, 4),
];
const rows = withAncestors(tags);
const names = (r: { name: string }[]) => r.map((x) => x.name);

describe("countUsage", () => {
  it("counts direct uses once per item, across collections", () => {
    const counts = countUsage([
      { ids: ["1", "2"], tagNames: ["Work, Urgent", "Work"] },
      { ids: ["1", "3"], tagNames: ["Work, Urgent", "Errands,Work"] }, // item 1 again (e.g. also in Logbook)
      { ids: ["4"], tagNames: [""] },
    ]);
    expect(Object.fromEntries(counts)).toEqual({ Work: 3, Urgent: 1, Errands: 1 });
  });
});

describe("withAncestors", () => {
  it("builds the parent chain from the root down", () => {
    expect(rows.find((r) => r.id === "a")!.ancestors).toEqual(["Work", "Urgent"]);
    expect(rows.find((r) => r.id === "w")!.ancestors).toEqual([]);
  });

  it("survives a cycle", () => {
    const loop = withAncestors([tag("x", "X", "y"), tag("y", "Y", "x")]);
    expect(loop[0].ancestors).toEqual(["Y"]);
  });
});

describe("descendantIds", () => {
  it("returns all nested children, not the tag itself", () => {
    expect([...descendantIds(tags, "w")].sort()).toEqual(["a", "u"]);
    expect(descendantIds(tags, "a").size).toBe(0);
  });
});

describe("filterRows", () => {
  it("splits used and unused", () => {
    expect(names(filterRows(rows, "used"))).toEqual(["Work", "Urgent", "Errands"]);
    expect(names(filterRows(rows, "unused"))).toEqual(["Desk", "Alpha"]);
    expect(filterRows(rows, "all")).toHaveLength(5);
  });
});

describe("sortRows", () => {
  it("path: families cluster, parent before children", () => {
    expect(names(sortRows(rows, "path"))).toEqual(["Desk", "Errands", "Work", "Urgent", "Alpha"]);
  });
  it("things: original order", () => {
    expect(names(sortRows(rows, "things"))).toEqual(["Work", "Desk", "Urgent", "Errands", "Alpha"]);
  });
  it("usage: count desc, ties by path", () => {
    expect(names(sortRows(rows, "usage"))).toEqual(["Urgent", "Work", "Errands", "Desk", "Alpha"]);
  });
});
