import { Action, ActionPanel, Icon, Keyboard, List, open } from "@raycast/api";
import { showFailureToast, useCachedPromise, useCachedState } from "@raycast/utils";
import { TagForm } from "./tag-form";
import { fetchTags } from "./things";
import { filterRows, sortRows, withAncestors, type Filter, type Sort } from "./tags";

const SORTS: { value: Sort; title: string }[] = [
  { value: "path", title: "Path" },
  { value: "things", title: "Things Order" },
  { value: "usage", title: "Usage" },
];

const AUTOMATION_SETTINGS = "x-apple.systempreferences:com.apple.preference.security?Privacy_Automation";

export default function Command() {
  const [filter, setFilter] = useCachedState<Filter>("filter", "all");
  const [sort, setSort] = useCachedState<Sort>("sort", "path");
  const { data, isLoading, revalidate } = useCachedPromise(fetchTags, [], {
    onError: (error) => {
      showFailureToast(error, {
        title: "Couldn't read Things tags",
        primaryAction: { title: "Open Automation Settings", onAction: () => open(AUTOMATION_SETTINGS) },
      });
    },
  });

  const tags = data ?? [];
  const rows = sortRows(filterRows(withAncestors(tags), filter), sort);
  const createAction = (
    <Action.Push
      title="Create Tag"
      icon={Icon.Plus}
      shortcut={Keyboard.Shortcut.Common.New}
      target={<TagForm tags={tags} onSaved={revalidate} />}
    />
  );

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search tags"
      searchBarAccessory={
        <List.Dropdown tooltip="Filter" value={filter} onChange={(v) => setFilter(v as Filter)}>
          <List.Dropdown.Item title="All" value="all" />
          <List.Dropdown.Item title="Used" value="used" />
          <List.Dropdown.Item title="Unused" value="unused" />
        </List.Dropdown>
      }
    >
      <List.EmptyView title="No tags" actions={<ActionPanel>{createAction}</ActionPanel>} />
      {rows.map((row) => (
        <List.Item
          key={row.id}
          icon={Icon.Tag}
          title={row.name}
          subtitle={row.ancestors.join(" > ")}
          keywords={row.ancestors}
          accessories={[{ text: String(row.count), tooltip: `Used by ${row.count} item${row.count === 1 ? "" : "s"}` }]}
          actions={
            <ActionPanel>
              <Action.Open title="Open in Things" target={`things:///show?id=${row.id}`} icon={Icon.AppWindow} />
              <Action.Push
                title="Edit Tag"
                icon={Icon.Pencil}
                shortcut={Keyboard.Shortcut.Common.Edit}
                target={<TagForm tags={tags} tag={row} onSaved={revalidate} />}
              />
              {createAction}
              <ActionPanel.Submenu
                title="Sort by…"
                icon={Icon.ArrowUp}
                shortcut={{ modifiers: ["opt", "cmd"], key: "s" }}
              >
                {SORTS.map((s) => (
                  <Action
                    key={s.value}
                    title={s.title}
                    icon={s.value === sort ? Icon.Checkmark : Icon.Circle}
                    onAction={() => setSort(s.value)}
                  />
                ))}
              </ActionPanel.Submenu>
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                shortcut={Keyboard.Shortcut.Common.Refresh}
                onAction={revalidate}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
