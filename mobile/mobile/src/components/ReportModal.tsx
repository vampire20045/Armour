import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import { AnalysisReport } from "@/types/armour";

type Props = {
  visible: boolean;
  onClose: () => void;
  report: AnalysisReport;
};

export function ReportModal({ visible, onClose, report }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>AI Clinical Report</Text>
              <Text style={styles.subtitle}>
                Session: {report.filename}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            {/* Status Summary */}
            <View style={[styles.statusCard, { borderColor: getStatusColor(report.ai.overall_status) }]}>
              <View style={styles.statusRow}>
                <View>
                  <Text style={styles.label}>Overall Status</Text>
                  <Text style={[styles.statusValue, { color: getStatusColor(report.ai.overall_status) }]}>
                    {report.ai.overall_status}
                  </Text>
                </View>
                <View style={styles.riskBadge}>
                  <Text style={styles.riskLabel}>Risk: {report.ai.risk_level}</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <Text style={styles.summary}>{report.ai.summary}</Text>
            </View>

            {/* Session Info */}
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Participant</Text>
                <Text style={styles.infoValue}>{report.patient}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Duration</Text>
                <Text style={styles.infoValue}>{report.duration_s}s</Text>
              </View>
            </View>

            {/* Findings */}
            <Text style={styles.sectionTitle}>Key Findings</Text>
            {report.ai.findings.map((finding, idx) => (
              <View key={idx} style={styles.findingCard}>
                <View style={styles.findingHeader}>
                  <Text style={styles.findingSensor}>{finding.sensor}</Text>
                  <Text style={[styles.findingSignificance, { color: getSignificanceColor(finding.significance) }]}>
                    {finding.significance}
                  </Text>
                </View>
                <Text style={styles.findingObs}>{finding.observation}</Text>
              </View>
            ))}

            {/* Recommendations */}
            <Text style={styles.sectionTitle}>Recommendations</Text>
            <View style={styles.listCard}>
              {report.ai.recommendations.map((rec, idx) => (
                <View key={idx} style={styles.listItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.accent} />
                  <Text style={styles.listText}>{rec}</Text>
                </View>
              ))}
            </View>

            {/* Notes */}
            {report.ai.notes && (
              <>
                <Text style={styles.sectionTitle}>Notes</Text>
                <View style={styles.notesCard}>
                  <Text style={styles.notesText}>{report.ai.notes}</Text>
                </View>
              </>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.footerBtn} onPress={onClose}>
            <Text style={styles.footerBtnText}>Close Report</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function getStatusColor(status: string) {
  if (status.includes("Normal")) return colors.success;
  if (status.includes("Review")) return colors.warning;
  return colors.danger;
}

function getSignificanceColor(sig: string) {
  if (sig === "Normal") return colors.success;
  if (sig === "Abnormal" || sig === "Elevated") return colors.danger;
  return colors.warning;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  container: {
    height: "90%",
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: space.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: space.xl,
    marginBottom: space.lg,
  },
  title: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: font.caption,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: space.xl,
    paddingTop: 0,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderLeftWidth: 4,
    marginBottom: space.lg,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  statusValue: {
    fontSize: font.headline,
    fontWeight: "800",
    marginTop: 2,
  },
  riskBadge: {
    backgroundColor: colors.bgSubtle,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  riskLabel: {
    color: colors.textSecondary,
    fontSize: font.overline,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: space.md,
  },
  summary: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: "row",
    gap: space.md,
    marginBottom: space.xl,
  },
  infoItem: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoLabel: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "700",
  },
  infoValue: {
    color: colors.text,
    fontSize: font.caption,
    fontWeight: "700",
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: font.caption,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: space.md,
    marginTop: space.md,
  },
  findingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  findingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  findingSensor: {
    color: colors.text,
    fontSize: font.caption,
    fontWeight: "700",
  },
  findingSignificance: {
    fontSize: font.overline,
    fontWeight: "800",
  },
  findingObs: {
    color: colors.textSecondary,
    fontSize: font.caption,
    lineHeight: 18,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listItem: {
    flexDirection: "row",
    gap: space.sm,
    alignItems: "flex-start",
  },
  listText: {
    flex: 1,
    color: colors.text,
    fontSize: font.caption,
    lineHeight: 18,
  },
  notesCard: {
    backgroundColor: colors.bgSubtle,
    borderRadius: radius.md,
    padding: space.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  notesText: {
    color: colors.textMuted,
    fontSize: font.caption,
    fontStyle: "italic",
    lineHeight: 18,
  },
  footerBtn: {
    margin: space.xl,
    height: 54,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  footerBtnText: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: "700",
  },
});
