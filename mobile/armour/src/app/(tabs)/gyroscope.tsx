import { View, Text, StyleSheet } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { SensorHeader } from "@/components/SensorHeader";
import { MetricCard } from "@/components/MetricCard";
import { AnalysisCard } from "@/components/AnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function GyroscopeTab() {
  const { gyroscope, history } = useArmourData();
  const magnitude = Math.sqrt(gyroscope.x ** 2 + gyroscope.y ** 2 + gyroscope.z ** 2);

  return (
    <ScreenScroll>
      <SensorHeader
        iconName="sync-outline"
        title="Gyroscope"
        subtitle="Angular velocity (rad/s)"
      />

      <View style={styles.row}>
        <MetricCard
          label="Pitch (X)"
          value={gyroscope.x.toFixed(3)}
          unit="rad/s"
          accent={colors.danger}
        />
        <MetricCard
          label="Yaw (Y)"
          value={gyroscope.y.toFixed(3)}
          unit="rad/s"
          accent={colors.accent}
        />
      </View>
      <View style={[styles.row, { marginTop: 10 }]}>
        <MetricCard
          label="Roll (Z)"
          value={gyroscope.z.toFixed(3)}
          unit="rad/s"
          accent={colors.success}
        />
        <View style={{ flex: 1 }} />
      </View>

      <AnalysisCard title="Rotation analysis">
        <View style={styles.analysisRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Magnitude</Text>
            <Text style={styles.big}>{magnitude.toFixed(3)}</Text>
            <Text style={styles.muted}>rad/s</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Stability</Text>
            <StatusBadge
              label={magnitude > 1.5 ? "Unstable" : "Stable"}
              variant={magnitude > 1.5 ? "warn" : "ok"}
            />
          </View>
        </View>
      </AnalysisCard>

      <LineSeriesChart
        title="Gyro history"
        data={history}
        series={[
          { key: "gyroX", color: colors.danger, label: "X" },
          { key: "gyroY", color: colors.accent, label: "Y" },
          { key: "gyroZ", color: colors.success, label: "Z" },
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
