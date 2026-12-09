import { Text, View } from "react-native";

import Block from "@/components/ctos/Block";
import Button from "@/components/ctos/Button";
import ButtonRow from "@/components/ctos/ButtonRow";
import Chip from "@/components/ctos/Chip";
import ChipRow from "@/components/ctos/ChipRow";
import InfoRow from "@/components/ctos/InfoRow";
import Sheet from "@/components/ctos/Sheet";
import CtosText from "@/components/CtosText";
import globalStyles from "@/style/globalStyles";
import CheckBox from "@/components/ctos/CheckBox";
import CtosPressable from "@/components/ctos/CtosPressable";
import LinkText from "@/components/ctos/LinkText";
import { subtaskProgress } from "../subtasks";

import { leaveThen } from "@/global/motion";
import { feedback } from "@/hooks/useFeedback";
import { UNDO_ACTION } from "../hooks/useOptions";
import { useTaskStore } from "../hooks/useTasksStore";
import useOptions from "../hooks/useOptions";
import { isFinished, taskTypesArr, taskCode, taskKindOf, taskMain } from "../taskTypeUtils";
import { repeatSummary } from "../taskRepeat";
import type { TaskActionData } from "../taskTypes";

type Props = {
  task: TaskActionData;
  onClose: () => void;
  onEdit: () => void;
};

// Read-only view of one task: the full name and note, and every detail the card cuts short.
export default function TaskDetailsSheet({ task, onClose, onEdit }: Props) {
  const kind = taskKindOf(task.type);
  const { taskColor: color, taskGlyph } = taskMain[kind];

  const when = task.remindTime ? new Date(task.remindTime) : null;
  const validWhen = when && !Number.isNaN(when.getTime()) ? when : null;
  const dueText = validWhen
    ? validWhen.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    : "NOT SET";
  const { getCurrentType } = useOptions();
  const currentType = getCurrentType(task.type);
  // the sheet's `task` prop is a snapshot, so read the live copy to see ticks right away
  const live = useTaskStore((s) => s.tasks.find((t) => t.id === task.id)) ?? task;
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const progress = subtaskProgress(live.subtasks);
  const newArr = taskTypesArr.filter((type) => type !== currentType);

  return (
    <Sheet onClose={onClose} title={`TASK ${taskCode(task.id)}`}>
      <View style={{ gap: 6 }}>
        <CtosText style={[globalStyles.textSmall, { color }]}>
          {taskGlyph} {kind}
        </CtosText>
        <LinkText style={globalStyles.textTitle}>{task.taskName}</LinkText>
      </View>

      {task.note ? (
        <Block title="NOTE">
          <LinkText style={globalStyles.textSmall}>{task.note}</LinkText>
        </Block>
      ) : null}

      {live.subtasks?.length ? (
        <Block title={`CHECKLIST ${progress?.done}/${progress?.total}`}>
          {live.subtasks.map((s) => (
            <CtosPressable
              key={s.id}
              haptic="select"
              onPress={() => toggleSubtask(task.id, s.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: s.done }}
              style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 }}
            >
              <CheckBox checked={s.done} />
              <LinkText
                style={[
                  globalStyles.textSmall,
                  { flex: 1 },
                  s.done && { textDecorationLine: "line-through", opacity: 0.6 },
                ]}
              >
                {s.text}
              </LinkText>
            </CtosPressable>
          ))}
        </Block>
      ) : null}

      {task.tags?.length ? (
        <Block title="TAGS">
          <ChipRow>
            {task.tags.map((t) => (
              <Chip key={t} label={`#${t}`} size="sm" />
            ))}
          </ChipRow>
        </Block>
      ) : null}

      <View style={{ gap: 6 }}>
        <InfoRow label="STATUS" value={isFinished(kind) ? `${kind} (CLOSED)` : kind} />
        <InfoRow label="REMINDER" value={dueText} />
        {task.repeat && validWhen ? (
          <InfoRow label="REPEAT" value={repeatSummary(task.repeat, validWhen)} />
        ) : null}
      </View>

       <ButtonRow>
        {
          newArr.map((type)=> {
            const {taskGlyph:currentGlyph, taskDefault, taskFinished} = taskMain[type]
            return (
              <Button key={type} label={`${currentGlyph} ${type}`} variant={taskDefault ? "primary" : taskFinished ? "success" : "danger" } style={ {flex: 1 }} onPress={() => {
                  onClose();
                  leaveThen(task.id, () => useTaskStore.getState().moveTask({ id: task.id, currentType, targetType: type }), "move");
                  feedback.success(`MOVED TO ${type.toUpperCase()}`, UNDO_ACTION);
              }}  />
            )
          })
        }

      </ButtonRow>

      <ButtonRow>
        <Button label="Edit" icon="create-outline" onPress={onEdit} style={{ flex: 1 }} />
        <Button label="Close" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
      </ButtonRow>
    </Sheet>
  );
}