import { StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/Colors";
import { fontSize } from "@/style/globalStyles";

type Props = { checked: boolean };

// Square tick box in the ctOS style: empty cyan outline, filled cyan with a black ✓ when checked.
// It only draws; wrap it in a CtosPressable to make it tappable.
export default function CheckBox({ checked }: Props) {
  return (
    <View style={[s.box, checked && s.on]}>
      {checked ? <Text style={s.tick}>✓</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.secondarySoft,
  },
  on: { backgroundColor: Colors.primary },
  tick: { color: Colors.background, fontSize: fontSize.sm, fontWeight: "700", lineHeight: 16 },
});
