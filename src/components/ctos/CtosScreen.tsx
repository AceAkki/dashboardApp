import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type Edge } from "react-native-safe-area-context";

import { Colors } from "@/constants/Colors";

import globalStyles from "@/style/globalStyles";
import GridBackground from "./GridBackground";
import CtosNavBar from "./CtosNavBar";

type Props = {
  children?: ReactNode;
  /** shows the bottom navigation */
  nav?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
};

// Screen shell: dark canvas + grid + safe area (+ optional nav bar).
// Content inside should stay transparent so the grid shows through.
export default function CtosScreen({
  children,
  nav = false,
  edges = ["top", "bottom"],
  style,
}: Props) {
  const insets = useSafeAreaInsets();
  // themes with a dark bar (Light) get a matching strip behind the status bar, like the nav bar at the bottom
  const strip = edges.includes("top") && Colors.chrome !== Colors.background;
  return (
    <SafeAreaView style={[globalStyles.screen, style]} edges={edges}>
      <GridBackground />
      {strip ? (
        <View
          pointerEvents="none"
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: insets.top, backgroundColor: Colors.chrome }}
        />
      ) : null}
      <View style={{ flex: 1 }}>{children}</View>
      {nav ? <CtosNavBar /> : null}
    </SafeAreaView>
  );
}
