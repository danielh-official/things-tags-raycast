import { open } from "@raycast/api";
import { showFailureToast, useCachedPromise } from "@raycast/utils";
import { fetchTags } from "./things";

const AUTOMATION_SETTINGS = "x-apple.systempreferences:com.apple.preference.security?Privacy_Automation";

// Shared by every command and pushed list: one cache, so a change made in one shows up in the others.
export function useTags() {
  return useCachedPromise(fetchTags, [], {
    onError: (error) => {
      showFailureToast(error, {
        title: "Couldn't read Things tags",
        primaryAction: { title: "Open Automation Settings", onAction: () => open(AUTOMATION_SETTINGS) },
      });
    },
  });
}
