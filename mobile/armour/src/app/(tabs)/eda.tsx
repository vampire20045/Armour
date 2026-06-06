import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function EdaTab() {
  const { healthData, history } = useArmourData();
  const edaPoints = history.map((h) => h.eda ?? 0);
  const basal =
    edaPoints.length > 0
      ? edaPoints.reduce((a, b) => a + b, 0) / edaPoints.length
      : 0;

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="pulse-outline"
        title="EDA"
        subtitle="Electrodermal activity (µS)"
      />

      <View style={styles.row}>
        <MetricCard
          label="Skin conductance"
          value={healthData.eda.toFixed(2)}
          unit="µS"
          iconName="water-outline"
          accent={colors.accentSecondary}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Stress analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Basal (avg)</Text>
            <Text style={styles.big}>{basal.toFixed(2)}</Text>
            <Text style={styles.muted}>µS</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Level</Text>
            <StatusBadge
              label={healthData.eda > 3 ? "Elevated" : "Low"}
              variant={healthData.eda > 3 ? "warn" : "ok"}
            />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="EDA history"
        data={history}
        series={[{ key: "eda", color: colors.accentSecondary, label: "EDA" }]}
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
