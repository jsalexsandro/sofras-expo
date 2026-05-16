import { Text, View, StyleSheet } from "react-native";
import { colors, fonts } from "@/constants/theme";

export default function SettingsTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Config</Text>
      <Text style={styles.subtitle}>Ajustes do app</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.bg,
    padding: 24,
  },
  title: {
    fontSize: fonts.size.xxl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: fonts.size.md,
    color: colors.textSecondary,
    marginTop: 8,
  },
});
