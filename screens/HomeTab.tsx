import { useState, useEffect, useCallback } from "react";
import { Text, View, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing } from "@/constants/theme";
import GroupSofras from "@/components/GroupSofras";
import GroupSofrasCreate from "@/components/GroupSofrasCreate";
import GroupSofrasView from "@/components/GroupSofrasView";
import DownloadGroupScreen from "@/components/DownloadGroupScreen";
import { loadGroups, saveGroup, removeGroup, type GroupCifraData } from "@/services/cifraStorage";

interface HomeTabProps {
  pendingDownloadId?: string | null;
  onClearPendingDownload?: () => void;
}

export default function HomeTab({ pendingDownloadId, onClearPendingDownload }: HomeTabProps) {
  const [groups, setGroups] = useState<GroupCifraData[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewGroupUuid, setViewGroupUuid] = useState<string | null>(null);
  const [downloadVisible, setDownloadVisible] = useState(false);

  useEffect(() => {
    loadGroups().then(setGroups);
  }, []);

  useEffect(() => {
    if (pendingDownloadId) {
      setDownloadVisible(true);
    }
  }, [pendingDownloadId]);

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
        <View style={styles.headerButtons}>
          <Pressable style={styles.downloadButton} onPress={() => setDownloadVisible(true)}>
            <Ionicons name="download-outline" size={18} color={colors.text} />
          </Pressable>
          <Pressable style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.addIcon}>+</Text>
          </Pressable>
        </View>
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
      <DownloadGroupScreen
        visible={downloadVisible}
        initialId={pendingDownloadId ?? undefined}
        onClose={() => {
          setDownloadVisible(false);
          onClearPendingDownload?.();
        }}
        onSuccess={() => loadGroups().then(setGroups)}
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
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  downloadButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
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
