import { Fragment, useMemo } from "react";
import { StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from "react-native";

import { Colors } from "@/constants/Colors";
import { openLink } from "@/features/favLinks/utils/openLink";
import { splitLinks } from "@/global/linkify";

type Props = Omit<TextProps, "style" | "children"> & {
  children: string;
  style?: StyleProp<TextStyle>;
};

// <Text> that turns http(s):// and www. links into tappable cyan links (opens the browser).
// A tap anywhere else on the text does whatever the parent does, so it works inside a pressable card.
export default function LinkText({ children, style, ...rest }: Props) {
  const parts = useMemo(() => splitLinks(children), [children]);
  return (
    <Text style={style} {...rest}>
      {parts.map((p, i) =>
        p.url ? (
          <Text
            key={i}
            style={s.link}
            accessibilityRole="link"
            onPress={() => openLink(p.url as string, p.text)}
          >
            {p.text}
          </Text>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </Text>
  );
}

const s = StyleSheet.create({
  link: { color: Colors.primary, textDecorationLine: "underline" },
});
