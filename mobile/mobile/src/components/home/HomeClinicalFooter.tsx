import { Text, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { font, space } from "@/theme/tokens";

export function HomeClinicalFooter() {
  return (
    <Text style={styles.text}>
      This interface supports monitoring workflows only. Alerts require clinical correlation
      and must not replace professional assessment or emergency services.
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.textDim,
    fontSize: font.overline,
    lineHeight: 16,
    fontWeight: "500",
    marginTop: space.md,
    marginBottom: space.lg,
  },
});
