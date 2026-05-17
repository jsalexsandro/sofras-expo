import { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import {
  loadGroups,
  saveGroup,
  type GroupCifraData,
} from "@/services/cifraStorage";

interface AddCifraToGroupProps {
  visible: boolean;
  cifraId: string;
  onClose: () => void;
}

export default function AddCifraToGroup({
  visible,
  cifraId,
  onClose,
}: AddCifraToGroupProps) {
  const [groups, setGroups] = useState<GroupCifraData[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!visible) return;
    loadGroups().then((all) => {
      setGroups(all);
      const s = new Set<string>();
      for (const g of all) {
        if (g.cifras.includes(cifraId)) s.add(g.groupUuid);
      }
      setSelected(s);
    });
  }, [visible, cifraId]);

  const toggle = (groupUuid: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(groupUuid)) {
        next.delete(groupUuid);
      } else {
        next.add(groupUuid);
      }
      return next;
    });
  };

  const handleSave = async () => {
    for (const group of groups) {
      const has = group.cifras.includes(cifraId);
      const want = selected.has(group.groupUuid);
      if (has !== want) {
        const updated: GroupCifraData = {
          ...group,
          cifras: want
            ? [...group.cifras, cifraId]
            : group.cifras.filter((id) => id !== cifraId),
        };
        await saveGroup(updated);
      }
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Adicionar a pasta</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          {groups.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhuma pasta ainda. Crie uma pasta na aba Home.
            </Text>
          ) : (
            <FlatList
              data={groups}
              keyExtractor={(item) => item.groupUuid}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const isChecked = selected.has(item.groupUuid);
                return (
                  <Pressable
                    style={styles.row}
                    onPress={() => toggle(item.groupUuid)}
                  >
                    <View style={styles.checkbox}>
                      {isChecked && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color={colors.primary}
                        />
                      )}
                    </View>
                    <View style={styles.rowInfo}>
                      <Text style={styles.rowTitle}>{item.title}</Text>
                      <Text style={styles.rowSub}>
                        {item.cifras.length +
                          (isChecked && !item.cifras.includes(cifraId) ? 1 : 0) -
                          (!isChecked && item.cifras.includes(cifraId) ? 1 : 0)}{" "}
                        cifras
                      </Text>
                    </View>
                    {isChecked && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.primary}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          )}

          {groups.length > 0 && (
            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Salvar</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  emptyText: {
    fontSize: fonts.size.md,
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.xxl,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  rowSub: {
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  saveButton: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.md,
  },
  saveText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
});
