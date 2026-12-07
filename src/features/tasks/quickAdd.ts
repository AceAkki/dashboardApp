import { Directory, File, Paths } from "expo-file-system";

import { useTaskStore } from "./hooks/useTasksStore";
import { getTaskTypes } from "./taskTypeUtils";

// The home screen "+ ADD" dialog (plugins/withQuickAdd.js) cannot touch the task store: it is plain
// Android code. It drops one small file per new task into  <files>/quick-add/  and this reads them in.
// It runs when a widget redraws (the app may be closed) and when the app comes to the front.

const MAX_NAME = 500; // same cap the backup import uses

let running: Promise<number> | null = null;

// Adds every waiting task to the store. Safe to call from several places at once. Returns how many were added.
export function drainQuickAdd(): Promise<number> {
  if (!running) {
    running = run().finally(() => {
      running = null;
    });
  }
  return running;
}

async function run(): Promise<number> {
  const dir = new Directory(Paths.document, "quick-add");
  if (!dir.exists) return 0;

  const files = dir
    .list()
    .filter((f): f is File => f instanceof File && f.name.endsWith(".json"))
    .sort((a, b) => a.name.localeCompare(b.name)); // names start with the time: oldest first
  if (!files.length) return 0;

  // the saved tasks must be loaded first, or loading them later would wipe what is added now
  if (!useTaskStore.persist.hasHydrated()) await useTaskStore.persist.rehydrate();

  let added = 0;
  for (const file of files) {
    try {
      const raw: unknown = JSON.parse(await file.text());
      const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
      const id = typeof o.id === "string" && o.id.length > 0 && o.id.length <= 100 ? o.id : null;
      const name = typeof o.taskName === "string" ? o.taskName.trim().slice(0, MAX_NAME) : "";
      // the id check also makes a repeated read harmless
      if (id && name && !useTaskStore.getState().tasks.some((t) => t.id === id)) {
        useTaskStore.getState().updateTasks({
          id,
          taskName: name,
          type: getTaskTypes(),
          remindTime: "",
        });
        added++;
      }
    } catch {
      // an unreadable file is removed below, so it cannot block the ones after it
    }
  }

  // The store saves itself to AsyncStorage in the background. Reading the key back waits for that
  // write, so the files are only deleted once the tasks are safely stored.
  try {
    const opts = useTaskStore.persist.getOptions();
    if (opts.name) await opts.storage?.getItem(opts.name);
  } catch {
    // if this fails the files stay and are skipped next time (same ids)
    return added;
  }

  for (const file of files) {
    try {
      file.delete();
    } catch {
      // it will be seen again next time and skipped (same id)
    }
  }
  return added;
}
