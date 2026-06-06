import { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useArmourData } from "@/context/ArmourDataContext";
import { BRANDING } from "@/constants/branding";
import { NotificationsBell } from "@/components/NotificationsBell";
import { DataLogger } from "@/components/DataLogger";
import { ReportModal } from "@/components/ReportModal";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import { formatSampleAge, formatShortDate, greetingForHour } from "@/utils/timeFormat";

export function HomeScreenHeader() {
  const { wsConnected, lastSampleAt, analysisReport } = useArmourData();
  const [showReport, setShowReport] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);

  const syncLine = !wsConnected
    ? "Gateway offline — check network or VPN."
    : lastSampleAt == null
      ? "Connected · awaiting first sample"
      : `Live · last sample ${formatSampleAge(lastSampleAt)}`;

  const syncVariant: "ok" | "warn" | "off" = !wsConnected
    ? "off"
    : lastSampleAt != null && Date.now() - lastSampleAt > 8000
      ? "warn"
      : "ok";

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{BRANDING.appName.slice(0, 1)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.greet}>{greetingForHour()}</Text>
          <Text style={styles.date}>{formatShortDate()}</Text>
        </View>
        <NotificationsBell />
      </View>

      <Text style={styles.productLine}>
        <Text style={styles.productName}>{BRANDING.appName}</Text>
        <Text style={styles.productSep}> · </Text>
        <Text style={styles.productSub}>{BRANDING.appDescriptor}</Text>
      </Text>

      <View
        style={[
          styles.syncChip,
          syncVariant === "ok" && styles.syncOk,
          syncVariant === "warn" && styles.syncWarn,
          syncVariant === "off" && styles.syncOff,
        ]}
        accessibilityRole="summary"
      >
        <Ionicons
          name={
            syncVariant === "off"
              ? "cloud-offline-outline"
              : syncVariant === "warn"
                ? "time-outline"
                : "pulse"
          }
          size={14}
          color={
            syncVariant === "off"
              ? colors.textDim
              : syncVariant === "warn"
                ? colors.warning
                : colors.success
          }
        />
        <Text
          style={[
            styles.syncText,
            syncVariant === "off" && { color: colors.textMuted },
            syncVariant === "warn" && { color: colors.warning },
            syncVariant === "ok" && { color: colors.textSecondary },
          ]}
          numberOfLines={2}
        >
          {syncLine}
        </Text>
      </View>

      {/* Recording & Analysis Actions */}
      <DataLogger />

      {analysisReport && (
        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() => setShowReport(true)}
        >
          <Ionicons name="document-text" size={16} color={colors.accent} />
          <Text style={styles.reportBtnText}>View AI Analysis Report</Text>
        </TouchableOpacity>
      )}

      {analysisReport && (
        <ReportModal
          visible={showReport}
          onClose={() => setShowReport(false)}
          report={analysisReport}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: space.lg },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginBottom: space.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.accent,
    fontSize: font.titleLg,
    fontWeight: "800",
  },
  greet: {
    color: colors.text,
    fontSize: font.headline,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  date: {
    color: colors.textMuted,
    fontSize: font.caption,
    fontWeight: "600",
    marginTop: 2,
  },
  productLine: { marginBottom: space.md },
  productName: { color: colors.textSecondary, fontSize: font.caption, fontWeight: "800" },
  productSep: { color: colors.textDim, fontSize: font.caption },
  productSub: { color: colors.textMuted, fontSize: font.caption, fontWeight: "600" },
  syncChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.bgSubtle,
    marginBottom: space.md,
  },
  syncOk: { borderColor: "rgba(74, 222, 128, 0.25)" },
  syncWarn: { borderColor: "rgba(251, 191, 36, 0.35)" },
  syncOff: { borderColor: colors.border },
  syncText: {
    flex: 1,
    fontSize: font.overline,
    fontWeight: "700",
    lineHeight: 16,
  },
  reportBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    backgroundColor: colors.surface,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginTop: space.sm,
  },
  reportBtnText: {
    color: colors.accent,
    fontSize: font.caption,
    fontWeight: "700",
  },
});
