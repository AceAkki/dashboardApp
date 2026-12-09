import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import CheckBox from "@/components/ctos/CheckBox";
import CtosPressable from "@/components/ctos/CtosPressable";
import FieldLabel from "@/components/ctos/FieldLabel";
import FocusInput from "@/components/ctos/FocusInput";
import Hint from "@/components/ctos/Hint";
import { Colors } from "@/constants/Colors";
import { fieldStyles } from "@/style/globalStyles";
import {
  MAX_SUBTASKS,
  MAX_SUBTASK_LEN,
  cleanSubtasks,
  newSubId,
  type Subtask,
} from "../subtasks";

// State for one checklist field. `final` is what to save: the items plus a half-typed one,
// so pressing Save with "buy milk" still in the box does not lose it (same idea as the tag field).
export function useSubtaskField(initial: Subtask[] = []) {
  const [items, setItems] = useState<Subtask[]>(initial);
  const [draft, setDraft] = useState("");
  const pending = draft.trim()
    ? [...items, { id: newSubId(), text: draft, done: false }]
    : items;
  return { items, setItems, draft, setDraft, final: cleanSubtasks(pending) };
}
export type SubtaskField = ReturnType<typeof useSubtaskField>;

export default function SubtaskEditor({ field }: { field: SubtaskField }) {
  const { items, setItems, draft, setDraft } = field;
  const full = items.length >= MAX_SUBTASKS;
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const add = () => {
    const text = draft.trim().slice(0, MAX_SUBTASK_LEN);
    if (!text || full) return;
    setItems([...items, { id: newSubId(), text, done: false }]);
    setDraft("");
  };
  const change = (id: string, patch: Partial<Subtask>) =>
    setItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <View style={s.wrap}>
      <FieldLabel>{`Checklist${items.length ? ` · ${items.filter((i) => i.done).length}/${items.length}` : ""}`}</FieldLabel>

      {items.map((it) => (
        <View key={it.id} style={s.row}>
          <CtosPressable
            haptic="select"
            hitSlop={8}
            onPress={() => change(it.id, { done: !it.done })}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: it.done }}
            accessibilityLabel={it.text}
          >
            <CheckBox checked={it.done} />
          </CtosPressable>
          <FocusInput
            style={[s.input, it.done && s.inputDone]}
            value={it.text}
            onChangeText={(v) => change(it.id, { text: v })}
            onFocus={() => setFocusedId(it.id)}
            onBlur={() => setFocusedId((cur) => (cur === it.id ? null : cur))}
            maxLength={MAX_SUBTASK_LEN}
            accessibilityLabel="Checklist item"
          />
          <CtosPressable
            haptic="select"
            hitSlop={8}
            onPress={() => setItems(items.filter((x) => x.id !== it.id))}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${it.text}`}
          >
            <Ionicons
              name="close-outline"
              size={20}
              color={focusedId === it.id ? Colors.primary : Colors.textSecondary}
            />
          </CtosPressable>
        </View>
      ))}

      {full ? (
        <Hint>{`MAX ${MAX_SUBTASKS} ITEMS`}</Hint>
      ) : (
        <FocusInput
          style={fieldStyles.input}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          submitBehavior="submit" // keeps the keyboard open for the next item
          placeholder="add item…"
          placeholderTextColor={Colors.textMuted}
          maxLength={MAX_SUBTASK_LEN}
          returnKeyType="done"
          accessibilityLabel="Add checklist item"
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  input: { ...fieldStyles.input, flex: 1 },
  inputDone: { color: Colors.textMuted, textDecorationLine: "line-through" },
});
