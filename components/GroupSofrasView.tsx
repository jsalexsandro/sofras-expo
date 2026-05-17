import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import CardSofrasComponent from "./CardSofrasComponent";
import MagicSofrasView from "./MagicSofrasView";
import MagicPlaySofras from "./MagicPlaySofras";
import {
  loadGroups,
  loadCifras,
  removeCifra,
  updateCifra,
  saveGroup,
  type GroupCifraData,
  type CifraData,
} from "@/services/cifraStorage";

interface GroupSofrasViewProps {
  visible: boolean;
  groupUuid: string;
  onClose: () => void;
}

export default function GroupSofrasView({
  visible,
  groupUuid,
  onClose,
}: GroupSofrasViewProps) {
  const [group, setGroup] = useState<GroupCifraData | null>(null);
  const [cifras, setCifras] = useState<CifraData[]>([]);
  const [viewCifra, setViewCifra] = useState<CifraData | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [playVisible, setPlayVisible] = useState(false);

  useEffect(() => {
    if (!visible || !groupUuid) return;
    loadGroups().then((groups) => {
      const found = groups.find((g) => g.groupUuid === groupUuid);
      if (found) setGroup(found);
    });
    loadCifras().then((all) => {
      setCifras(all);
    });
  }, [visible, groupUuid]);

  const groupCifras = useMemo(() => {
    if (!group) return [];
    const map = new Map(cifras.map((c) => [c.id, c]));
    const ids = isReordering ? orderedIds : group.cifras;
    return ids.map((id) => map.get(id)).filter(Boolean) as CifraData[];
  }, [group, cifras, isReordering, orderedIds]);

  const handleDeleteCifra = useCallback(
    async (id: string) => {
      await removeCifra(id);
      setCifras((prev) => prev.filter((c) => c.id !== id));
      if (group) {
        const updated: GroupCifraData = {
          ...group,
          cifras: group.cifras.filter((cid) => cid !== id),
        };
        setGroup(updated);
      }
    },
    [group]
  );

  const handleRemoveFromGroup = useCallback(
    async (cifraId: string, gUuid: string) => {
      const groups = await loadGroups();
      const found = groups.find((g) => g.groupUuid === gUuid);
      if (found) {
        const updated: GroupCifraData = {
          ...found,
          cifras: found.cifras.filter((id) => id !== cifraId),
        };
        setGroup(updated);
        await saveGroup(updated);
      }
    },
    []
  );

  const handleUpdateCifra = useCallback(async (updated: CifraData) => {
    setCifras((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setViewCifra(updated);
    await updateCifra(updated);
  }, []);

  const handleOpenView = useCallback(
    (id: string) => {
      const cifra = cifras.find((c) => c.id === id);
      if (cifra) setViewCifra(cifra);
    },
    [cifras]
  );

  const toggleReordering = useCallback(() => {
    if (isReordering) {
      setOrderedIds([]);
      setIsReordering(false);
    } else if (group) {
      setOrderedIds([...group.cifras]);
      setIsReordering(true);
    }
  }, [isReordering, group]);

  const moveUp = useCallback((index: number) => {
    if (index === 0) return;
    setOrderedIds((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }, []);

  const moveDown = useCallback((index: number) => {
    setOrderedIds((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  }, []);

  const handleSaveReorder = useCallback(async () => {
    if (!group) return;
    const updated: GroupCifraData = { ...group, cifras: orderedIds };
    setGroup(updated);
    await saveGroup(updated);
    setIsReordering(false);
  }, [group, orderedIds]);

  return (
    <>
      <Modal visible={visible} animationType="slide">
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerInfo}>
              <Text style={styles.title}>{group?.title ?? "Pasta"}</Text>
              <Text style={styles.cifraCount}>
                {groupCifras.length} cifras
              </Text>
            </View>
            <View style={styles.headerRight}>
              {isReordering ? (
                <>
                  <Pressable style={styles.reorderBtn} onPress={toggleReordering}>
                    <Ionicons name="close" size={22} color={colors.textSecondary} />
                  </Pressable>
                  <Pressable style={styles.reorderSaveBtn} onPress={handleSaveReorder}>
                    <Ionicons name="checkmark" size={22} color={colors.text} />
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable style={styles.reorderBtn} onPress={() => setPlayVisible(true)}>
                    <Ionicons name="play" size={20} color={colors.primary} />
                  </Pressable>
                  <Pressable style={styles.reorderBtn} onPress={toggleReordering}>
                    <Ionicons name="pencil" size={20} color={colors.textSecondary} />
                  </Pressable>
                </>
              )}
              <Pressable style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <FlatList
            data={groupCifras}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>
                  Nenhuma cifra nesta pasta.
                </Text>
              </View>
            }
            renderItem={({ item, index }) => (
              <View style={styles.row}>
                {isReordering && (
                  <View style={styles.moveBtns}>
                    <Pressable
                      style={styles.moveBtn}
                      onPress={() => moveUp(index)}
                    >
                      <Ionicons
                        name="chevron-up"
                        size={18}
                        color={index === 0 ? colors.textMuted : colors.primary}
                      />
                    </Pressable>
                    <Pressable
                      style={styles.moveBtn}
                      onPress={() => moveDown(index)}
                    >
                      <Ionicons
                        name="chevron-down"
                        size={18}
                        color={
                          index === groupCifras.length - 1
                            ? colors.textMuted
                            : colors.primary
                        }
                      />
                    </Pressable>
                  </View>
                )}
                <View style={styles.cardWrapper}>
                  <CardSofrasComponent
                    id={item.id}
                    title={item.title}
                    tom={item.tom ?? ""}
                    content={item.content}
                    imageUri={item.imageUri}
                    onPress={handleOpenView}
                    onDelete={handleDeleteCifra}
                    modo="pasta"
                    groupUuid={groupUuid}
                    onRemoveFromGroup={handleRemoveFromGroup}
                  />
                </View>
              </View>
            )}
          />
        </View>
      </Modal>

      <MagicSofrasView
        visible={!!viewCifra}
        id={viewCifra?.id ?? ""}
        title={viewCifra?.title ?? ""}
        tom={viewCifra?.tom ?? ""}
        content={viewCifra?.content ?? ""}
        contentHtml={viewCifra?.contentHtml}
        imageUri={viewCifra?.imageUri}
        tomIndex={viewCifra?.tomIndex}
        onClose={() => setViewCifra(null)}
        onUpdateCifra={handleUpdateCifra}
      />

      <MagicPlaySofras
        visible={playVisible}
        cifras={groupCifras}
        onClose={() => setPlayVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  cifraCount: {
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  empty: {
    paddingVertical: spacing.xxl,
    alignItems: "center",
  },
  emptyText: {
    fontSize: fonts.size.md,
    color: colors.textMuted,
    textAlign: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  reorderBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  reorderSaveBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  moveBtns: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    marginLeft: spacing.sm,
  },
  moveBtn: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  cardWrapper: {
    flex: 1,
  },
});
