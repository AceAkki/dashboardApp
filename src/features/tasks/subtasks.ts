// A checklist item inside a task. Tasks without a checklist simply have no `subtasks` key.
export type Subtask = { id: string; text: string; done: boolean };

export const MAX_SUBTASKS = 20;
export const MAX_SUBTASK_LEN = 120;

export const newSubId = () =>
  `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 8)}`;

// Turns anything (a saved task, a backup file, the edit form) into a safe list:
// non-objects and empty texts dropped, text trimmed and capped, ids kept unique, at most MAX_SUBTASKS.
export function cleanSubtasks(raw: unknown): Subtask[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Subtask[] = [];
  for (const item of raw) {
    if (out.length >= MAX_SUBTASKS) break;
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;
    const text = typeof o.text === "string" ? o.text.trim().slice(0, MAX_SUBTASK_LEN) : "";
    if (!text) continue;
    let id = typeof o.id === "string" && o.id.length > 0 && o.id.length <= 40 ? o.id : newSubId();
    while (seen.has(id)) id = newSubId();
    seen.add(id);
    out.push({ id, text, done: o.done === true });
  }
  return out;
}

// "2 of 5" for a card, or null when the task has no checklist
export function subtaskProgress(list?: Subtask[]): { done: number; total: number } | null {
  if (!list || list.length === 0) return null;
  return { done: list.filter((s) => s.done).length, total: list.length };
}
