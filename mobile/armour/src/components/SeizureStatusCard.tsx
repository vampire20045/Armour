import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import type { SeizureVitals } from "@/types/armour";

type Props = {
  active: boolean;
  vitals: SeizureVitals | null;
};

export function SeizureStatusCard({ active, vitals }: Props) {
  return (
    <View style={[styles.box, active ? styles.boxAlert : styles.boxOk]}>
      <View style={styles.row}>
        <View style={[styles.leadIcon, active ? styles.leadIconAlert : styles.leadIconOk]}>
          <Ionicons
            name={active ? "warning" : "shield-checkmark"}
            size={26}
            color={active ? colors.dangerStrong : colors.success}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, active && styles.titleAlert]}>
            {active ? "Seizure risk signal" : "Monitoring nominal"}
          </Text>
          <Text style={[styles.sub, active && styles.subAlert]}>
            {active
              ? `Automated inference · ${vitals?.timestamp ?? "—"} · validate clinically`
              : "No sustained paroxysmal pattern on fused channels."}
          </Text>
        </View>
      </View>

      {active && vitals ? (
        <View style={styles.vitalsBox}>
          <Text style={styles.vitalsTitle}>Telemetry at alert</Text>
          <View style={styles.vitalsGrid}>
            <Vital label="Heart rate" value={`${Math.round(vitals.heartRate)} BPM`} />
            <Vital label="Temperature" value={`${vitals.temperature.toFixed(1)} °C`} />
            <Vital label="EMG" value={`${vitals.emg.toFixed(1)} µV`} />
            <Vital label="EDA" value={`${vitals.eda.toFixed(2)} µS`} />
            <Vital label="PPG" value={vitals.ppg.toFixed(2)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Vital({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.vitalCell}>
      <Text style={styles.vitalLabel}>{label}</Text>
      <Text style={styles.vitalValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.lg,
    borderWidth: 1,
  },
  boxOk: {
    backgroundColor: colors.successMuted,
    borderColor: "rgba(74, 222, 128, 0.28)",
  },
  boxAlert: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
  },
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  leadIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  leadIconOk: {
    backgroundColor: colors.bgSubtle,
    borderColor: colors.border,
  },
  leadIconAlert: {
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    borderColor: colors.dangerBorder,
  },
  title: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  titleAlert: { color: colors.text },
  sub: {
    color: colors.textMuted,
    fontSize: font.body,
    marginTop: 6,
    lineHeight: 20,
    fontWeight: "500",
  },
  subAlert: { color: colors.textSecondary },
  vitalsBox: {
    marginTop: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.bgSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  vitalsTitle: {
    color: colors.textSecondary,
    fontWeight: "700",
    fontSize: font.caption,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginBottom: space.sm,
  },
  vitalsGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  vitalCell: { width: "45%" },
  vitalLabel: { color: colors.textDim, fontSize: font.overline, marginBottom: 4, fontWeight: "600" },
  vitalValue: { color: colors.text, fontSize: font.bodyMedium, fontWeight: "700" },
});
