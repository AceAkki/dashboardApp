import type {ReactNode} from "react";
import { StyleSheet, Text, View } from "react-native";

import globalStyles, { spacing } from "@/style/globalStyles";

// LABEL ........ value, in an inset tile
export default function InfoRow({
  label,
  value,
  left,
  right,
}: {
  label?: string;
  value?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View style={[globalStyles.inset, styles.row]}>
      {
        left ??
        <Text style={globalStyles.textCaption}>{label}</Text>
      }
      {right ?? (
        <Text style={[globalStyles.cardTitle, styles.value]} numberOfLines={1}>
          {value}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    padding: 10,
  },
  value: { flexShrink: 1, textAlign: "right" },
});
