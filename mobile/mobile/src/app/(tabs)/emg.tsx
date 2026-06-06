import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function EmgTab() {
  const { healthData, history } = useArmourData();
  const emgVals = history.map((h) => h.emg ?? 0);
  const peak = emgVals.length ? Math.max(0, ...emgVals) : 0;

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="fitness-outline"
        title="EMG"
        subtitle="Surface electromyography (µV)"
      />

      <View style={styles.row}>
        <MetricCard
          label="Muscle intensity"
          value={healthData.emg.toFixed(1)}
          unit="µV"
          iconName="flash-outline"
          accent={colors.accent}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Muscle analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Peak (window)</Text>
            <Text style={styles.big}>{peak.toFixed(1)}</Text>
            <Text style={styles.muted}>µV</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Status</Text>
            <StatusBadge
              label={healthData.emg > 40 ? "High load" : "Relaxed"}
              variant={healthData.emg > 40 ? "warn" : "ok"}
            />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="EMG history"
        data={history}
        series={[{ key: "emg", color: colors.accent, label: "EMG" }]}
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
