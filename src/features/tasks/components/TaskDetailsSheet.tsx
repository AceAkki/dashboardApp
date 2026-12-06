import { Pressable, Text, View } from "react-native";

import Block from "@/components/ctos/Block";
import Button from "@/components/ctos/Button";
import ButtonRow from "@/components/ctos/ButtonRow";
import Chip from "@/components/ctos/Chip";
import ChipRow from "@/components/ctos/ChipRow";
import InfoRow from "@/components/ctos/InfoRow";
import Sheet from "@/components/ctos/Sheet";
import CtosText from "@/components/CtosText";
import globalStyles from "@/style/globalStyles";
import { openLink } from "@/features/favLinks/utils/openLink";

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
  const newArr = taskTypesArr.filter((type) => type !== currentType);

  return (
    <Sheet onClose={onClose} title={`TASK ${taskCode(task.id)}`}>
      <View style={{ gap: 6 }}>
        <CtosText style={[globalStyles.textSmall, { color }]}>
          {taskGlyph} {kind}
        </CtosText>
        <Text style={globalStyles.textTitle}>{task.taskName}</Text>
      </View>

      {task.note ? (
        <Block title="NOTE">
          {/* note if link make it active ? otherwise simple note that can be copied */}

          <Text style={globalStyles.textSmall}>{task.note}</Text>
          {/* <Pressable
            key={s.id}
            onPress={() => openLink(s.url, s.title)}
          >
          </Pressable> */}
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