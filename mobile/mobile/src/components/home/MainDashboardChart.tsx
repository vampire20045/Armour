import { View, StyleSheet, Text } from "react-native";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

export function MainDashboardChart() {
  const { history } = useArmourData();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Live Telemetry</Text>
        <Text style={styles.title}>Motion & Autonomic</Text>
      </View>
      
      <View style={styles.chartWrapper}>
        <LineSeriesChart
          title="Motion Stress (Accelerometer)"
          subtitle="Real-time fused axis (m/s²)"
          data={history}
          height={200}
          series={[
            { key: "accelX", color: "rgba(244, 63, 94, 0.8)", label: "Lat" },
            { key: "accelY", color: "rgba(56, 189, 248, 0.8)", label: "Vert" },
            { key: "accelZ", color: "rgba(74, 222, 128, 0.8)", label: "Fwd" },
          ]}
        />
      </View>

      <View style={styles.chartWrapper}>
         <LineSeriesChart
          title="Autonomic Activity (EDA/PPG)"
          subtitle="Micro-Siemens & Pulse"
          data={history}
          height={140}
          series={[
            { key: "eda", color: colors.accentSecondary, label: "EDA" },
            { key: "ppg", color: colors.warning, label: "PPG" },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: space.xl,
    backgroundColor: "rgba(11, 18, 32, 0.6)",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    padding: space.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  header: {
    paddingHorizontal: space.xs,
    marginBottom: space.sm,
  },
  kicker: {
    color: colors.accent,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  chartWrapper: {
    marginBottom: space.sm,
  }
});
