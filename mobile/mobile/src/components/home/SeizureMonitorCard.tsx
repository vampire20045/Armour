import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useArmourData } from "@/context/ArmourDataContext";
import { SeizureStatusCard } from "@/components/SeizureStatusCard";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import { formatSampleAge } from "@/utils/timeFormat";

export function SeizureMonitorCard() {
  const { seizureDetected, seizureVitals, lastSeizureEvent, wsConnected, lastSampleAt } =
    useArmourData();
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);

  if (seizureDetected && seizureVitals) {
    return <SeizureStatusCard active vitals={seizureVitals} />;
  }

  const streamStale =
    wsConnected && lastSampleAt != null && Date.now() - lastSampleAt > 8000;

  return (
    <View style={[styles.card, streamStale && styles.cardWarnBorder]}>
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <Ionicons name="analytics" size={24} color={colors.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Seizure correlation</Text>
            <View style={styles.pill}>
              <View style={styles.pillDot} />
              <Text style={styles.pillText}>Engine armed</Text>
            </View>
          </View>
          <Text style={styles.body}>
            Multimodal inference is monitoring motion, autonomic, and muscle
            channels for paroxysmal patterns consistent with seizure activity.
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Last inference</Text>
          <Text style={styles.metaValue}>
            {lastSeizureEvent
              ? `${formatSampleAge(lastSeizureEvent.at)}${
                  lastSeizureEvent.confidence > 0
                    ? ` · ${(lastSeizureEvent.confidence * 100).toFixed(0)}% conf.`
                    : ""
                }`
              : "No events in this session"}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Telemetry</Text>
          <Text style={[styles.metaValue, streamStale && { color: colors.warning }]}>
            {!wsConnected
              ? "Disconnected"
              : lastSampleAt == null
                ? "Synchronizing"
                : streamStale
                  ? "Delayed stream"
                  : "Within latency target"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: space.lg,
    marginBottom: space.lg,
    backgroundColor: "rgba(11, 18, 32, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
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
  cardWarnBorder: { borderColor: "rgba(251, 191, 36, 0.5)", backgroundColor: "rgba(251, 191, 36, 0.05)" },
  row: { flexDirection: "row", gap: space.md, marginBottom: space.md },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: "rgba(34, 211, 238, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(34, 211, 238, 0.22)",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
    flexWrap: "wrap",
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: "rgba(74, 222, 128, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(74, 222, 128, 0.3)",
  },
  pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  pillText: {
    color: colors.success,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  body: {
    color: colors.textDim,
    fontSize: font.caption,
    lineHeight: 19,
    fontWeight: "500",
    marginTop: space.sm,
  },
  metaRow: {
    flexDirection: "row",
    gap: space.lg,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  metaItem: { flex: 1 },
  metaLabel: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  metaValue: {
    color: colors.text,
    fontSize: font.caption,
    fontWeight: "700",
    lineHeight: 18,
  },
});
