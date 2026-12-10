import { Text, View } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import CtosPressable from "@/components/ctos/CtosPressable";
import TaskDetailSheet from "./TaskDetailsSheet";
import { Colors } from "@/constants/Colors";
import Reveal from "@/components/ctos/Reveal";
import IconButton from "@/components/ctos/IconButton";
import Chip from "@/components/ctos/Chip";
import LinkText from "@/components/ctos/LinkText";
import { text } from "@/style/globalStyles";
import { subtaskProgress } from "../subtasks";
import { useTaskStore } from "../hooks/useTasksStore";
import CtosText from "@/components/CtosText";
import {
  formatDue,
  isFinished,
  taskCode,
  taskKindOf,
  taskMain,
} from "../taskTypeUtils";
import type { TaskType } from "../taskTypes";

import taskStyles from "./taskStyles";

type Props = TaskType & {
  /** show the "▲ URGENT" tag. Hide it in a tab that already says the type. */
  showType?: boolean;
};

const Task = ({ taskTxt, showType = true }: Props) => {
  const setOpenTask = useTaskStore((state) => state.setOpenTask);
  const setTaskID = useTaskStore((s) => s.setTaskID);
  const toggleEditMode = useTaskStore((s) => s.toggleEditMode);
  const [viewing, setViewing] = useState(false);

  const kind = taskKindOf(taskTxt.type);
  const { taskColor: color, taskGlyph } = taskMain[kind];
  const done = isFinished(kind);
  const progress = subtaskProgress(taskTxt.subtasks);
  const due = done ? null : formatDue(taskTxt.remindTime, Date.now(), taskTxt.repeat);
  
  const editFromSheet = () => {
    setViewing(false);
    setTaskID(taskTxt.id);
    // only ever turns edit mode ON, same as the options menu
    if (!useTaskStore.getState().isEditMode) toggleEditMode();
  };
  return (
    <Reveal id={taskTxt.id} stays={!!showType}>
      {viewing ? (
      <TaskDetailSheet
        task={taskTxt}
        onClose={() => setViewing(false)}
        onEdit={editFromSheet}
      />
    ) : null}
    <View style={[taskStyles.taskWrap, { borderLeftColor: color }]}>
      <CtosPressable  
          style={taskStyles.taskBody}
          haptic="select"
          onPress={() => setViewing(true)}
          accessibilityRole="button"
          accessibilityLabel={`View ${taskTxt.taskName}`}>
        <View style={taskStyles.metaRow}>
          <Text style={text.caption}>{taskCode(taskTxt.id)}</Text>
          {taskTxt.pinned && !done ? <Ionicons name="pin" size={12} color={Colors.primary} /> : null}
          {showType ? (
            <CtosText style={[taskStyles.typeTag, { color }]}>
              {taskGlyph} {kind}
            </CtosText>
          ) : null}
        </View>

        <LinkText style={[taskStyles.taskTxt, done && taskStyles.taskTxtDone]}>
          {taskTxt.taskName}
        </LinkText>

        {taskTxt.note ? (
          <LinkText style={taskStyles.noteTxt} numberOfLines={2}>
            {taskTxt.note}
          </LinkText>
        ) : null}

        {taskTxt.tags?.length || due || progress ? (
          <View style={taskStyles.footRow}>
            <View style={taskStyles.tagRow}>
              {progress ? (
                <Text
                  style={[
                    text.caption,
                    { color: progress.done === progress.total ? Colors.success : Colors.primary },
                  ]}
                >
                  {`[${progress.done}/${progress.total}]`}
                </Text>
              ) : null}
              {(taskTxt.tags ?? []).map((t) => (
                <Chip key={t} label={`#${t}`} size="sm" />
              ))}
            </View>
            {due ? (
              <Text
                style={[
                  text.caption,
                  taskStyles.dueTxt,
                  due.overdue && { color: Colors.danger },
                ]}
              >
                {due.label}
              </Text>
            ) : null}
          </View>
        ) : null}
      </CtosPressable>

      <IconButton
        icon="options-outline"
        label={`Options for ${taskTxt.taskName}`}
        onPress={(e) => {
          setOpenTask({
            id: taskTxt.id,
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
          });
        }}
      />
    </View>
    </Reveal>
  );
};

export default Task;