import { View, StyleSheet, Text } from "react-native";
import { HomeScreenHeader } from "@/components/home/HomeScreenHeader";
import { SeizureMonitorCard } from "@/components/home/SeizureMonitorCard";
import { MainDashboardChart } from "@/components/home/MainDashboardChart";
import { VitalsCarousel } from "@/components/home/VitalsCarousel";
import { ActivitySummaryCard } from "@/components/home/ActivitySummaryCard";
import { QuickSensorLinks } from "@/components/home/QuickSensorLinks";
import { HomeClinicalFooter } from "@/components/home/HomeClinicalFooter";
import { colors } from "@/theme/colors";
import { font, space } from "@/theme/tokens";

function SectionDivider({ title }: { title: string }) {
  return (
    <View style={styles.dividerContainer}>
      <Text style={styles.dividerText}>{title}</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

export function DashboardHome() {
  return (
    <View style={styles.root}>
      <HomeScreenHeader />
      
      <View style={styles.section}>
        <SectionDivider title="Clinical Alerts" />
        <SeizureMonitorCard />
      </View>
      
      <View style={styles.section}>
        <SectionDivider title="Real-Time Telemetry" />
        <MainDashboardChart />
      </View>
      
      <View style={styles.section}>
        <SectionDivider title="Vital Signs Snapshot" />
        <VitalsCarousel />
      </View>
      
      <View style={styles.section}>
        <SectionDivider title="Activity & Sensors" />
        <ActivitySummaryCard />
        <View style={{ height: space.md }} />
        <QuickSensorLinks />
      </View>

      <HomeClinicalFooter />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingBottom: space.xxl },
  section: {
    marginBottom: space.xxl,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: space.lg,
    paddingHorizontal: space.sm,
  },
  dividerText: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginRight: space.md,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  }
});
