import { View, StyleSheet } from "react-native";
import { HomeScreenHeader } from "@/components/home/HomeScreenHeader";
import { SeizureMonitorCard } from "@/components/home/SeizureMonitorCard";
import { VitalsCarousel } from "@/components/home/VitalsCarousel";
import { ActivitySummaryCard } from "@/components/home/ActivitySummaryCard";
import { QuickSensorLinks } from "@/components/home/QuickSensorLinks";
import { SignalChartCarousel } from "@/components/home/SignalChartCarousel";
import { HomeClinicalFooter } from "@/components/home/HomeClinicalFooter";

export function DashboardHome() {
  return (
    <View style={styles.root}>
      <HomeScreenHeader />
      <SeizureMonitorCard />
      <VitalsCarousel />
      <ActivitySummaryCard />
      <QuickSensorLinks />
      <SignalChartCarousel />
      <HomeClinicalFooter />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
