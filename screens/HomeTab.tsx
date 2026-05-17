import { useState, useEffect, useCallback } from "react";
import { Text, View, ScrollView, Pressable, StyleSheet } from "react-native";
import { colors, fonts, spacing } from "@/constants/theme";
import GroupSofras from "@/components/GroupSofras";
import GroupSofrasCreate from "@/components/GroupSofrasCreate";
import GroupSofrasView from "@/components/GroupSofrasView";
import { loadGroups, saveGroup, removeGroup, type GroupCifraData } from "@/services/cifraStorage";

export default function HomeTab() {
  const [groups, setGroups] = useState<GroupCifraData[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewGroupUuid, setViewGroupUuid] = useState<string | null>(null);

  useEffect(() => {
    loadGroups().then(setGroups);
  }, []);

  const handleCreate = useCallback(async (title: string, groupUuid: string) => {
    const newGroup: GroupCifraData = { title, groupUuid, cifras: [] };
    setGroups((prev) => [newGroup, ...prev]);
    await saveGroup(newGroup);
  }, []);

  const handleDeleteGroup = useCallback(async (groupUuid: string) => {
    setGroups((prev) => prev.filter((g) => g.groupUuid !== groupUuid));
    await removeGroup(groupUuid);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.h1}>Suas Pastas:</Text>
        <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addIcon}>+</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {groups.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma pasta ainda. Toque em + para criar.</Text>
        ) : (
          groups.map((group) => (
            <GroupSofras
              key={group.groupUuid}
              title={group.title}
              subtitle={`${group.cifras.length} cifras`}
              groupUuid={group.groupUuid}
              onPress={() => setViewGroupUuid(group.groupUuid)}
              onDelete={handleDeleteGroup}
            />
          ))
        )}
      </ScrollView>
      <GroupSofrasCreate
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreate={handleCreate}
      />
      <GroupSofrasView
        visible={!!viewGroupUuid}
        groupUuid={viewGroupUuid ?? ""}
        onClose={() => setViewGroupUuid(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  h1: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  addIcon: {
    fontSize: 20,
    color: colors.text,
    fontWeight: fonts.weight.bold,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fonts.size.md,
    textAlign: "center",
    paddingVertical: spacing.xxl,
  },
});
