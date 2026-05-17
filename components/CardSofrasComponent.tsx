import { useState } from "react";
import { Text, View, Pressable, Image, StyleSheet } from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import DropdownMenu from "./DropdownMenu";

export interface CardSofrasComponentProps {
  id: string;
  title: string;
  tom: string;
  content: string;
  imageUri?: string;
  onPress?: (id: string) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  onAddToGroup?: (id: string) => void;
  modo?: "natural" | "pasta";
  groupUuid?: string;
  onRemoveFromGroup?: (cifraId: string, groupUuid: string) => void;
}

export default function CardSofrasComponent({ id, title, tom, content, imageUri, onPress, onDelete, onEdit, onAddToGroup, modo, groupUuid, onRemoveFromGroup }: CardSofrasComponentProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const isPasta = modo === "pasta";

  return (
    <View style={styles.card}>
      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.thumbnail} />
      )}
      <Pressable style={styles.body} onPress={() => onPress?.(id)}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {tom ? <Text style={styles.tom}>{tom}</Text> : null}
      </Pressable>
      <Pressable style={styles.configButton} onPress={() => setMenuVisible(true)}>
        <Text style={styles.configIcon}>⋯</Text>
      </Pressable>

      <DropdownMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        items={
          isPasta
            ? [
                {
                  label: "Remover cifra da pasta",
                  destructive: true,
                  onPress: () => onRemoveFromGroup?.(id, groupUuid ?? ""),
                },
              ]
            : [
                {
                  label: "Adicionar cifra a pasta",
                  onPress: () => onAddToGroup?.(id),
                },
                {
                  label: "Editar cifra",
                  onPress: () => onEdit?.(id),
                },
                {
                  label: "Deletar cifra",
                  destructive: true,
                  onPress: () => onDelete?.(id),
                },
              ]
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingLeft: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 6,
    marginRight: spacing.sm,
    backgroundColor: colors.surfaceLight,
  },
  body: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
    flex: 1,
  },
  tom: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  configButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  configIcon: {
    fontSize: 20,
    color: colors.textSecondary,
  },
});
