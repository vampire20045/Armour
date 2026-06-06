import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

type Props = {
  title: string;
  children: React.ReactNode;
};

export function AnalysisCard({ title, children }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    marginBottom: space.md,
  },
  title: {
    color: colors.textSecondary,
    fontSize: font.caption,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: space.md,
  },
  body: { gap: space.md },
});
