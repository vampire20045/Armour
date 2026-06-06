import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function AccelerometerTab() {
  const { accelerometer, history } = useArmourData();
  const magnitude = Math.sqrt(
    accelerometer.x ** 2 + accelerometer.y ** 2 + accelerometer.z ** 2
  );

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="analytics-outline"
        title="Accelerometer"
        subtitle="Triaxial linear acceleration (m/s²)"
      />

      <View style={styles.row}>
        <MetricCard
          label="X · lateral"
          value={accelerometer.x.toFixed(2)}
          unit="m/s²"
          accent={colors.danger}
        />
        <MetricCard
          label="Y · vertical"
          value={accelerometer.y.toFixed(2)}
          unit="m/s²"
          accent={colors.accent}
        />
      </View>
      <View style={[styles.row, { marginTop: 10 }]}>
        <MetricCard
          label="Z · forward"
          value={accelerometer.z.toFixed(2)}
          unit="m/s²"
          accent={colors.success}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Movement analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Total magnitude</Text>
            <Text style={styles.big}>{magnitude.toFixed(2)}</Text>
            <Text style={styles.muted}>m/s²</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Status</Text>
            <StatusBadge
              label={magnitude > 2 ? "High activity" : "Normal"}
              variant={magnitude > 2 ? "warn" : "ok"}
            />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="Acceleration history"
        data={history}
        series={[
          { key: "accelX", color: colors.danger, label: "X" },
          { key: "accelY", color: colors.accent, label: "Y" },
          { key: "accelZ", color: colors.success, label: "Z" },
        ]}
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
