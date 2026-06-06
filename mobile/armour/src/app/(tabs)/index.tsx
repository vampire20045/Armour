import { useCallback, useState } from "react";
import { RefreshControl } from "react-native";
import { ScreenScroll } from "@/components/ScreenScroll";
import { DashboardHome } from "@/components/DashboardHome";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";

export default function HomeTab() {
  const { refreshStream } = useArmourData();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refreshStream();
    setTimeout(() => setRefreshing(false), 900);
  }, [refreshStream]);

  return (
    <ScreenScroll
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
    >
      <DashboardHome />
    </ScreenScroll>
  );
}
