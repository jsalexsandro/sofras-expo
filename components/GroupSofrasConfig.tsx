import { Pressable, Text, StyleSheet } from "react-native";
import { colors } from "@/constants/theme";

interface GroupSofrasConfigProps {
  onPress?: () => void;
}

export default function GroupSofrasConfig({ onPress }: GroupSofrasConfigProps) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.icon}>⋯</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  icon: {
    fontSize: 20,
    color: colors.textSecondary,
  },
});
