import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function PpgTab() {
  const { healthData, history } = useArmourData();
  const latest = history[history.length - 1];
  const hr = Math.round(latest?.heartRate ?? healthData.heartRate ?? 0);
  const quality = healthData.ppg > 0.2 ? "Good" : "Weak";
  const qualityVariant = healthData.ppg > 0.2 ? "ok" : "warn";

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="heart-outline"
        title="PPG"
        subtitle="Photoplethysmography · perfusion"
      />

      <View style={styles.row}>
        <MetricCard
          label="Pulse intensity"
          value={healthData.ppg.toFixed(3)}
          unit="rel."
          iconName="trending-up-outline"
          accent={colors.accentSecondary}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Pulse analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Est. heart rate</Text>
            <Text style={styles.big}>{hr}</Text>
            <Text style={styles.muted}>BPM</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Signal quality</Text>
            <StatusBadge label={quality} variant={qualityVariant} />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="PPG history"
        data={history}
        series={[{ key: "ppg", color: colors.accentSecondary, label: "PPG" }]}
      />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  analysisRow: { flexDirection: "row", gap: 16 },
  muted: { color: colors.textMuted, fontSize: 12, fontWeight: "600" },
  big: { color: colors.text, fontSize: 28, fontWeight: "900", marginTop: 4 },
});
