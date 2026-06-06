import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { font, space } from "@/theme/tokens";

type Props = {
  kicker?: string;
  title: string;
};

export function SectionHeading({ kicker, title }: Props) {
  return (
    <View style={styles.wrap}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: space.md, marginTop: space.sm },
  kicker: {
    color: colors.textDim,
    fontSize: font.overline,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: space.xs,
  },
  title: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
});
