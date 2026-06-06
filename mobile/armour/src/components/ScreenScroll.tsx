import {
  ScrollView,
  StyleSheet,
  ViewStyle,
  type ScrollViewProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/theme/colors";
import { layout, space } from "@/theme/tokens";

type Props = {
  children: React.ReactNode;
  contentStyle?: ViewStyle;
  refreshControl?: ScrollViewProps["refreshControl"];
};

export function ScreenScroll({ children, contentStyle, refreshControl }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        refreshControl={refreshControl}
        contentContainerStyle={[styles.scrollContent, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scrollContent: {
    paddingHorizontal: layout.screenPaddingX,
    paddingBottom: layout.tabBarOffset,
    paddingTop: space.sm,
  },
});
