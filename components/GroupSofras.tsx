import { useState } from "react";
import { Text, View, Pressable, StyleSheet, Share, Alert } from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import GroupSofrasConfig from "./GroupSofrasConfig";
import DropdownMenu from "./DropdownMenu";
import { shareGroup } from "@/services/shareGroup";

interface GroupSofrasProps {
  title: string;
  subtitle: string;
  groupUuid: string;
  onPress?: () => void;
  onDelete?: (groupUuid: string) => void;
}

export default function GroupSofras({ title, subtitle, groupUuid, onPress, onDelete }: GroupSofrasProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    setSharing(true);
    try {
      const data = await shareGroup(groupUuid);
      const fullUrl = `https://sofras-api-next.vercel.app${data.sharedLink}`;
      await Share.share({
        message: fullUrl,
        title: `Compartilhar pasta: ${title}`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao compartilhar pasta";
      Alert.alert("Erro", msg);
    } finally {
      setSharing(false);
    }
  };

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
            label: sharing ? "Compartilhando..." : "Compartilhar pasta",
            onPress: handleShare,
          },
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
