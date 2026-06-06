import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import type { IonIconName } from "@/components/SensorHeader";

type Props = {
  label: string;
  value: string;
  unit?: string;
  iconName?: IonIconName;
  accent?: string;
};

export function MetricCard({
  label,
  value,
  unit,
  iconName,
  accent = colors.accent,
}: Props) {
  return (
    <View style={[styles.card, { borderColor: colors.border }]}>
      <View style={[styles.accentStrip, { backgroundColor: accent }]} />
      <View style={styles.inner}>
        <View style={styles.topRow}>
          {iconName ? (
            <View style={[styles.iconWrap, { borderColor: accent + "55" }]}>
              <Ionicons name={iconName} size={16} color={accent} />
            </View>
          ) : null}
          <Text style={styles.label} numberOfLines={2}>
            {label}
          </Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
          {unit ? (
            <Text style={[styles.unit, { color: accent }]}>{unit}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "46%",
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  accentStrip: { width: 3 },
  inner: { flex: 1, padding: space.md },
  topRow: { flexDirection: "row", alignItems: "center", gap: space.sm, marginBottom: space.sm },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bgSubtle,
  },
  label: {
    flex: 1,
    color: colors.textMuted,
    fontSize: font.caption,
    fontWeight: "600",
    letterSpacing: 0.15,
  },
  valueRow: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
  value: { fontSize: font.headline, fontWeight: "700", letterSpacing: -0.5 },
  unit: { fontSize: font.caption, fontWeight: "700", opacity: 0.95 },
});
