import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

type Props = {
  label: string;
  variant: "ok" | "warn";
};

export function StatusBadge({ label, variant }: Props) {
  const isWarn = variant === "warn";
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: isWarn ? colors.dangerSurface : colors.successMuted },
        { borderColor: isWarn ? colors.dangerBorder : "rgba(74, 222, 128, 0.25)" },
      ]}
    >
      <Text style={[styles.text, { color: isWarn ? colors.dangerStrong : colors.success }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  text: { fontSize: font.caption, fontWeight: "700", letterSpacing: 0.2 },
});
