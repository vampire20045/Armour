import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { LineSeriesChart } from "@/components/charts/LineSeriesChart";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, layout, radius, space } from "@/theme/tokens";

export function SignalChartCarousel() {
  const { history } = useArmourData();
  const { width: winW } = useWindowDimensions();
  const pageW = winW - layout.screenPaddingX * 2;

  return (
    <View style={styles.section}>
      <Text style={styles.kicker}>Waveforms</Text>
      <Text style={styles.title}>Swipe for channel detail</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: space.md, paddingRight: layout.screenPaddingX }}
      >
        <View style={{ width: pageW }}>
          <LineSeriesChart
            title="Acceleration"
            subtitle="m/s² · motion stress"
            data={history}
            height={168}
            series={[
              { key: "accelX", color: colors.danger, label: "X" },
              { key: "accelY", color: colors.accent, label: "Y" },
              { key: "accelZ", color: colors.success, label: "Z" },
            ]}
          />
        </View>
        <View style={{ width: pageW }}>
          <LineSeriesChart
            title="EMG"
            subtitle="µV · muscle load"
            data={history}
            height={168}
            series={[{ key: "emg", color: colors.accent, label: "EMG" }]}
          />
        </View>
        <View style={{ width: pageW }}>
          <LineSeriesChart
            title="PPG"
            subtitle="Perfusion proxy"
            data={history}
            height={168}
            series={[{ key: "ppg", color: colors.accentSecondary, label: "PPG" }]}
          />
        </View>
        <View style={{ width: pageW }}>
          <LineSeriesChart
            title="Temperature"
            subtitle="°C"
            data={history}
            height={168}
            series={[{ key: "temperature", color: colors.warning, label: "Temp" }]}
          />
        </View>
        <View style={{ width: pageW }}>
          <LineSeriesChart
            title="EDA"
            subtitle="µS · sympathetic proxy"
            data={history}
            height={168}
            series={[{ key: "eda", color: colors.accentSecondary, label: "EDA" }]}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: space.lg },
  kicker: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "700",
    marginBottom: space.md,
    marginTop: 4,
    letterSpacing: -0.2,
  },
});
