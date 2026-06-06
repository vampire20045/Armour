import { FlatList, View, Text, StyleSheet, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, layout, radius, space } from "@/theme/tokens";
import type { IonIconName } from "@/components/SensorHeader";

const GAP = space.md;

type VitalItem = {
  key: string;
  label: string;
  value: string;
  unit: string;
  icon: IonIconName;
  accent: string;
};

export function VitalsCarousel() {
  const { healthData, seizureDetected } = useArmourData();
  const alert = seizureDetected ? colors.dangerStrong : undefined;

  const data: VitalItem[] = [
    {
      key: "hr",
      label: "Heart rate",
      value: Math.round(healthData.heartRate).toString(),
      unit: "BPM",
      icon: "heart-outline",
      accent: alert ?? colors.danger,
    },
    {
      key: "temp",
      label: "Temperature",
      value: healthData.temperature.toFixed(1),
      unit: "°C",
      icon: "thermometer-outline",
      accent: alert ?? colors.warning,
    },
    {
      key: "emg",
      label: "EMG",
      value: healthData.emg.toFixed(1),
      unit: "µV",
      icon: "flash-outline",
      accent: alert ?? colors.accent,
    },
    {
      key: "eda",
      label: "EDA",
      value: healthData.eda.toFixed(2),
      unit: "µS",
      icon: "pulse-outline",
      accent: alert ?? colors.accentSecondary,
    },
  ];

  const width = Dimensions.get("window").width;
  const cardW = Math.min(168, Math.round(width * 0.42));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Vital signs</Text>
      <FlatList
        horizontal
        data={data}
        keyExtractor={(i) => i.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: GAP, paddingRight: layout.screenPaddingX }}
        renderItem={({ item }) => (
          <View style={[styles.card, { width: cardW, borderLeftColor: item.accent }]}>
            <View style={styles.cardTop}>
              <View style={[styles.iconWrap, { borderColor: item.accent + "55" }]}>
                <Ionicons name={item.icon} size={16} color={item.accent} />
              </View>
              <Text style={styles.label} numberOfLines={2}>
                {item.label}
              </Text>
            </View>
            <Text style={styles.value}>{item.value}</Text>
            <Text style={[styles.unit, { color: item.accent }]}>{item.unit}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: space.lg },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: font.overline,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: space.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    padding: space.md,
    minHeight: 118,
    justifyContent: "space-between",
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bgSubtle,
  },
  label: {
    flex: 1,
    color: colors.textMuted,
    fontSize: font.overline,
    fontWeight: "700",
    lineHeight: 16,
  },
  value: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
    marginTop: space.sm,
  },
  unit: { fontSize: font.caption, fontWeight: "800", marginTop: 2 },
});
