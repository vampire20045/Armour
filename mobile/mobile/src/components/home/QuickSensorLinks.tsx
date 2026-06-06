import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import type { IonIconName } from "@/components/SensorHeader";

type LinkDef = { href: "/accelerometer" | "/gyroscope" | "/emg" | "/eda" | "/ppg" | "/temperature"; label: string; icon: IonIconName };

const LINKS: LinkDef[] = [
  { href: "/accelerometer", label: "Motion", icon: "analytics-outline" },
  { href: "/gyroscope", label: "Rotation", icon: "sync-outline" },
  { href: "/emg", label: "EMG", icon: "pulse-outline" },
  { href: "/eda", label: "EDA", icon: "git-network-outline" },
  { href: "/ppg", label: "PPG", icon: "heart-outline" },
  { href: "/temperature", label: "Temp", icon: "thermometer-outline" },
];

export function QuickSensorLinks() {
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Channels</Text>
      <View style={styles.grid}>
        {LINKS.map((l) => (
          <Pressable
            key={l.href}
            onPress={() => router.push(l.href)}
            style={({ pressed }) => [styles.tile, pressed && { opacity: 0.9 }]}
            accessibilityRole="button"
            accessibilityLabel={`Open ${l.label}`}
          >
            <Ionicons name={l.icon} size={20} color={colors.accent} />
            <Text style={styles.tileLabel}>{l.label}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textDim} style={styles.chev} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: space.lg },
  title: {
    color: colors.textSecondary,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: space.md,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  tile: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    width: "48%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
  },
  tileLabel: {
    flex: 1,
    color: colors.text,
    fontSize: font.caption,
    fontWeight: "700",
  },
  chev: { opacity: 0.7 },
});
