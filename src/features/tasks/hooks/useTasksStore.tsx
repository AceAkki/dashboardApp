import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { TaskActionData, MoveTaskProps, TaskKind, TasksTypes } from "../taskTypes";
import type { Repeat } from "../taskRepeat";
import type { Subtask } from "../subtasks";
import { lastOccurrence } from "../taskRepeat";
import { tasksKey } from "@/global/storageKeys";
import { markEntering } from "@/global/motion";
import { DEFAULT_KIND, getTaskTypes, isFinished, taskKindOf } from "../taskTypeUtils";

// the last delete or move, kept so it can be taken back. Not saved: gone when the app closes.
export type TaskChange =
  | { kind: "delete"; task: TaskActionData; index: number }
  | { kind: "move"; id: string; before: TasksTypes };

export interface TaskStore {
  tasks: TaskActionData[];
  lastChange: TaskChange | null;
  /** takes back the last delete or move; false when there is nothing to take back */
  undoLast: () => boolean;
  deleteTask: (id: string) => void;
  moveTask: ({ id, targetType, currentType }: MoveTaskProps) => void;
  updateTasks: (task: TaskActionData) => void;
  clearAllTasks: () => void;
  taskID: string | null;
  setTaskID: (id: string | null) => void;
  taskPosition: { x: number | null; y: number | null };
  setTaskPosition: ({ x, y }: { x: number; y: number }) => void;
  setOpenTask: ({ id, x, y }: { id: string; x: number; y: number }) => void;
  isEditMode: boolean;
  toggleEditMode: () => void;
  // note / tags / subtasks: left alone when not passed, removed when passed empty
  editTask: (args: {
    id: string;
    newTask: string;
    note?: string;
    tags?: string[];
    subtasks?: Subtask[];
  }) => void;
  // ticks or unticks one checklist item of one task
  toggleSubtask: (id: string, subId: string) => void;
  // pins / unpins a task (pinned tasks sort to the top of their tab)
  togglePin: (id: string) => void;
  // unticks the checklist of every open repeating task whose repeat has gone off since its last tick
  resetDueChecklists: (now?: number) => void;
  // a repeating task that was marked done comes back (unticked) once its repeat has gone off again
  reviveDueRepeats: (now?: number) => void;
  // repeat: left alone when not passed, removed when null or when there is no time
  editRemind: (args: { id: string; newTime: string; repeat?: Repeat | null }) => void;
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      lastChange: null,
      undoLast: () => {
        const change = get().lastChange;
        if (!change) return false;
        if (change.kind === "delete") {
          if (get().tasks.some((t) => t.id === change.task.id)) return false;
          markEntering(change.task.id);
          set((state) => {
            const tasks = [...state.tasks];
            tasks.splice(Math.min(change.index, tasks.length), 0, change.task);
            return { tasks, lastChange: null };
          });
          return true;
        }
        if (!get().tasks.some((t) => t.id === change.id)) return false;
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === change.id ? { ...t, type: change.before } : t)),
          lastChange: null,
        }));
        return true;
      },
      deleteTask: (id) => {
        set((state) => {
          const index = state.tasks.findIndex((task) => task.id === id);
          if (index < 0) return { taskID: null };
          return {
            tasks: state.tasks.filter((task) => task.id !== id),
            taskID: null,
            lastChange: { kind: "delete", task: state.tasks[index], index },
          };
        });
      },
      moveTask: ({ id, targetType, currentType }) => {
        set((state) => ({
          lastChange: (() => {
            const task = state.tasks.find((t) => t.id === id);
            return task ? ({ kind: "move", id, before: task.type } as TaskChange) : state.lastChange;
          })(),
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const next: TaskActionData = {
              ...task,
              type: {
                ...task.type,
                [targetType]: true,
                [currentType]: false,
              },
            };
            // a repeating task marked done remembers where to come back to; any other move forgets it
            if (task.repeat && isFinished(targetType as TaskKind)) {
              next.doneAt = Date.now();
              if (!isFinished(currentType as TaskKind)) next.doneFrom = currentType as TaskKind;
            } else {
              delete next.doneAt;
              delete next.doneFrom;
            }
            return next;
          }),
          taskID: null,
        }));
      },
      updateTasks: (task) => {
        markEntering(task.id);
        set((state) => ({
          tasks: [...state.tasks, task],
        }));
      },
      clearAllTasks: () => {
        set({ tasks: [], lastChange: null });
        AsyncStorage.removeItem(tasksKey);
      },
      taskID: null,
      setTaskID: (id) => set({ taskID: id }),
      taskPosition: { x: null, y: null },
      setTaskPosition: ({ x, y }) => set({ taskPosition: { x: x, y: y } }),
      setOpenTask: ({ id, x, y }) =>
        set(() => ({
          taskID: id,
          taskPosition: { x: x, y: y },
        })),
      isEditMode: false,
      toggleEditMode: () =>
        set((state) => ({
          isEditMode: !state.isEditMode,
          // keep taskID while editing so the form knows which task; clear on close
          taskID: state.isEditMode ? null : state.taskID,
        })),
      toggleSubtask: (id, subId) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id !== id || !task.subtasks
              ? task
              : {
                  ...task,
                  subtasks: task.subtasks.map((s) =>
                    s.id === subId ? { ...s, done: !s.done } : s,
                  ),
                  tickedAt: Date.now(),
                },
          ),
        })),
      togglePin: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const next = { ...task };
            if (task.pinned) delete next.pinned;
            else next.pinned = true;
            return next;
          }),
        })),
      reviveDueRepeats: (now = Date.now()) => {
        const due = (t: TaskActionData) => {
          if (!t.repeat || t.doneAt == null || !isFinished(taskKindOf(t.type))) return false;
          const last = lastOccurrence(t.repeat, t.remindTime, now);
          return last !== null && t.doneAt < last;
        };
        if (!get().tasks.some(due)) return;
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (!due(t)) return t;
            const { doneAt, doneFrom, ...rest } = t;
            return {
              ...rest,
              type: getTaskTypes(doneFrom && !isFinished(doneFrom) ? doneFrom : DEFAULT_KIND),
              ...(t.subtasks
                ? { subtasks: t.subtasks.map((s) => ({ ...s, done: false })), tickedAt: now }
                : {}),
            };
          }),
          lastChange: null,
        }));
      },
      resetDueChecklists: (now = Date.now()) => {
        const due = (t: TaskActionData) => {
          if (!t.repeat || !t.subtasks?.some((s) => s.done)) return false;
          const last = lastOccurrence(t.repeat, t.remindTime, now);
          return last !== null && (t.tickedAt ?? 0) < last;
        };
        if (!get().tasks.some(due)) return; // nothing to do: no state change, no re-render
        set((state) => ({
          tasks: state.tasks.map((t) =>
            due(t)
              ? { ...t, subtasks: t.subtasks!.map((s) => ({ ...s, done: false })), tickedAt: now }
              : t,
          ),
        }));
      },
      editTask: ({ id, newTask, note, tags, subtasks }) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const next = { ...task, taskName: newTask };
            if (note !== undefined) {
              if (note) next.note = note;
              else delete next.note;
            }
            if (tags !== undefined) {
              if (tags.length) next.tags = tags;
              else delete next.tags;
            }
            if (subtasks !== undefined) {
              if (subtasks.length) next.subtasks = subtasks;
              else delete next.subtasks;
              // only a real tick change counts; renaming the task must not move the baseline
              const ticks = (l?: Subtask[]) => (l ?? []).filter((s) => s.done).map((s) => s.id).join();
              if (ticks(subtasks) !== ticks(task.subtasks)) next.tickedAt = Date.now();
            }
            return next;
          }),
          isEditMode: false,
          taskID: null,
        })),
      editRemind: ({ id, newTime, repeat }) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const next = { ...task, remindTime: newTime };
            // a repeat needs the time it repeats at
            if (!newTime || repeat === null) delete next.repeat;
            else if (repeat !== undefined) next.repeat = repeat;
            return next;
          }),
          isEditMode: false,
          taskID: null,
        })),
    }),
    {
      name: tasksKey,
      storage: createJSONStorage(() => AsyncStorage),
      // taskID / isEditMode are transient UI state, don't persist them
      partialize: ({ tasks }) => ({ tasks }),
    },
  ),
);
