import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

export type IonIconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  iconName: IonIconName;
  title: string;
  subtitle: string;
};

export function SensorHeader({ iconName, title, subtitle }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconBox} accessibilityElementsHidden>
        <Ionicons name={iconName} size={22} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginBottom: space.lg,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(34, 211, 238, 0.22)",
  },
  title: {
    color: colors.text,
    fontSize: font.titleLg,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  sub: {
    color: colors.textMuted,
    fontSize: font.body,
    marginTop: 4,
    lineHeight: 20,
    fontWeight: "500",
  },
});
