import { View, Text, StyleSheet, Platform } from "react-native";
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
            size={28}
            color={active ? "#ff3333" : colors.success}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, active && styles.titleAlert]}>
            {active ? "SEIZURE RISK SIGNAL" : "Monitoring nominal"}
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
          <Text style={styles.vitalsTitle}>Telemetry Snapshot</Text>
          <View style={styles.vitalsGrid}>
            <Vital label="Heart rate" value={`${Math.round(vitals.heartRate)}`} unit="BPM" color="#ff4d4d" />
            <Vital label="Temperature" value={`${vitals.temperature.toFixed(1)}`} unit="°C" color={colors.warning} />
            <Vital label="EMG" value={`${vitals.emg.toFixed(1)}`} unit="µV" color={colors.accent} />
            <Vital label="EDA" value={`${vitals.eda.toFixed(2)}`} unit="µS" color={colors.accentSecondary} />
            <Vital label="PPG" value={vitals.ppg.toFixed(2)} unit="" color={colors.success} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Vital({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <View style={styles.vitalCell}>
      <Text style={styles.vitalLabel}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "baseline" }}>
        <Text style={[styles.vitalValue, { color }]}>{value}</Text>
        {unit ? <Text style={styles.vitalUnit}> {unit}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.xl,
    padding: space.lg,
    marginBottom: space.lg,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  boxOk: {
    backgroundColor: "rgba(11, 18, 32, 0.8)",
    borderColor: "rgba(74, 222, 128, 0.15)",
  },
  boxAlert: {
    backgroundColor: "rgba(69, 10, 10, 0.9)",
    borderColor: "#ff4d4d",
    ...Platform.select({
      ios: { shadowColor: "#ff4d4d", shadowOpacity: 0.4, shadowRadius: 10 },
      android: { elevation: 12, shadowColor: "#ff4d4d" },
    }),
  },
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  leadIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  leadIconOk: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  leadIconAlert: {
    backgroundColor: "rgba(255, 51, 51, 0.15)",
    borderColor: "#ff4d4d",
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  titleAlert: { color: "#fff", textTransform: "uppercase", letterSpacing: 1 },
  sub: {
    color: colors.textDim,
    fontSize: font.caption,
    marginTop: 4,
    lineHeight: 18,
    fontWeight: "500",
  },
  subAlert: { color: "#ffb3b3" },
  vitalsBox: {
    marginTop: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    borderWidth: 1,
    borderColor: "rgba(255, 77, 77, 0.3)",
  },
  vitalsTitle: {
    color: "#ff8080",
    fontWeight: "800",
    fontSize: font.overline,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: space.md,
  },
  vitalsGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  vitalCell: { width: "45%" },
  vitalLabel: { color: "#cccccc", fontSize: font.overline, marginBottom: 4, fontWeight: "600", textTransform: "uppercase" },
  vitalValue: { fontSize: 24, fontWeight: "900" },
  vitalUnit: { color: "#999999", fontSize: font.caption, fontWeight: "700" }
});
