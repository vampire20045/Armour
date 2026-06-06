import { View, Text, StyleSheet } from "react-native";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

export function ActivitySummaryCard() {
  const { healthData } = useArmourData();

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Activity & load</Text>
      <View style={styles.row}>
        <Cell label="Steps (24h)" value={healthData.steps.toLocaleString()} />
        <Cell label="Load index" value={`${healthData.activityScore}`} hint="0–100" />
        <Cell label="Avg HR" value={`${Math.round(healthData.avgHeartRate)}`} hint="BPM" />
      </View>
    </View>
  );
}

function Cell({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={styles.cellValue}>{value}</Text>
      {hint ? <Text style={styles.cellHint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    marginBottom: space.lg,
  },
  title: {
    color: colors.textSecondary,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: space.md,
  },
  row: { flexDirection: "row", gap: space.sm },
  cell: { flex: 1, minWidth: 0 },
  cellLabel: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "700",
    marginBottom: 4,
  },
  cellValue: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  cellHint: { color: colors.textMuted, fontSize: font.overline, marginTop: 2, fontWeight: "600" },
});
