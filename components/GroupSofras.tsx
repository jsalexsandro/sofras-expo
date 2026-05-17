import { useState } from "react";
import { Text, View, Pressable, StyleSheet } from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import GroupSofrasConfig from "./GroupSofrasConfig";
import DropdownMenu from "./DropdownMenu";

interface GroupSofrasProps {
  title: string;
  subtitle: string;
  groupUuid: string;
  onPress?: () => void;
  onDelete?: (groupUuid: string) => void;
}

export default function GroupSofras({ title, subtitle, groupUuid, onPress, onDelete }: GroupSofrasProps) {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable style={styles.info} onPress={onPress}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </Pressable>
      <GroupSofrasConfig onPress={() => setMenuVisible(true)} />

      <DropdownMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        items={[
          {
            label: "Excluir pasta",
            destructive: true,
            onPress: () => onDelete?.(groupUuid),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  subtitle: {
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
