import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function TemperatureTab() {
  const { healthData, history } = useArmourData();
  const temps = history.map((h) => h.temperature ?? 0).filter((t) => t > 0);
  const spread =
    temps.length > 0 ? Math.max(...temps) - Math.min(...temps) : 0;

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="thermometer-outline"
        title="Body temperature"
        subtitle="Thermal channel (°C)"
      />

      <View style={styles.row}>
        <MetricCard
          label="Current"
          value={healthData.temperature.toFixed(1)}
          unit="°C"
          iconName="thermometer-outline"
          accent={colors.warning}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Thermal analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Window variation</Text>
            <Text style={styles.big}>± {spread.toFixed(2)}</Text>
            <Text style={styles.muted}>°C</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Status</Text>
            <StatusBadge
              label={healthData.temperature > 37.5 ? "Elevated" : "Normal"}
              variant={healthData.temperature > 37.5 ? "warn" : "ok"}
            />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="Temperature history"
        data={history}
        series={[{ key: "temperature", color: colors.warning, label: "°C" }]}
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
