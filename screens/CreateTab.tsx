import { useState, useMemo, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import CreateSofrasComponent from "@/components/CreateSofrasComponent";
import CardSofrasComponent from "@/components/CardSofrasComponent";
import MagicSofrasView from "@/components/MagicSofrasView";
import AddCifraToGroup from "@/components/AddCifraToGroup";
import { loadCifras, saveCifra, removeCifra, updateCifra, saveImage, type CifraData } from "@/services/cifraStorage";
import { classifyTom, indexTom } from "@/services/tomTranspose";

function uuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function CreateTab() {
  const [search, setSearch] = useState("");
  const [cifras, setCifras] = useState<CifraData[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCifra, setEditingCifra] = useState<CifraData | null>(null);
  const [viewCifra, setViewCifra] = useState<CifraData | null>(null);
  const [addToGroupId, setAddToGroupId] = useState<string | null>(null);

  useEffect(() => {
    loadCifras().then(setCifras);
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return cifras;
    const q = search.toLowerCase();
    return cifras.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q)
    );
  }, [search, cifras]);

  const handleDelete = useCallback(async (id: string) => {
    setCifras((prev) => prev.filter((c) => c.id !== id));
    await removeCifra(id);
  }, []);

  const handleOpenView = useCallback((id: string) => {
    const cifra = cifras.find((c) => c.id === id);
    if (cifra) setViewCifra(cifra);
  }, [cifras]);

  const handleAddToGroup = useCallback((id: string) => {
    setAddToGroupId(id);
  }, []);

  const handleEdit = useCallback((id: string) => {
    const cifra = cifras.find((c) => c.id === id);
    if (cifra) {
      setEditingCifra(cifra);
      setModalVisible(true);
    }
  }, [cifras]);

  const handleSave = useCallback(async (title: string, tom: string, content: string, contentHtml?: string, id?: string, tomIndex?: number, tomType?: string, isImported?: boolean, urlImported?: string, imageUri?: string) => {
    if (id) {
      const finalImageUri = imageUri ? await saveImage(id, imageUri) : undefined;
      const updated: CifraData = { id, title, tom, tomIndex, tomType: tomType as "maior" | "menor" | undefined, content, contentHtml, isImported, urlImported, imageUri: finalImageUri };
      setCifras((prev) => prev.map((c) => (c.id === id ? updated : c)));
      await updateCifra(updated);
    } else {
      const newId = uuid();
      const finalImageUri = imageUri ? await saveImage(newId, imageUri) : undefined;
      const newCifra: CifraData = {
        id: newId,
        title,
        tom,
        tomIndex: tomIndex ?? indexTom(tom),
        tomType: (tomType ?? classifyTom(tom)) as "maior" | "menor",
        content,
        contentHtml,
        isImported,
        urlImported,
        imageUri: finalImageUri,
      };
      setCifras((prev) => [newCifra, ...prev]);
      await saveCifra(newCifra);
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setEditingCifra(null);
  }, []);

  const handleUpdateCifra = useCallback(async (updated: CifraData) => {
    setCifras((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setViewCifra(updated);
    await updateCifra(updated);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar cifras..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <Pressable
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addIcon}>+</Text>
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {search
                ? "Nenhuma cifra encontrada"
                : "Nenhuma cifra ainda. Toque em + para criar."}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CardSofrasComponent
            id={item.id}
            title={item.title}
            tom={item.tom}
            content={item.content}
            imageUri={item.imageUri}
            onPress={handleOpenView}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onAddToGroup={handleAddToGroup}
          />
        )}
      />

      <CreateSofrasComponent
        visible={modalVisible}
        onClose={handleCloseModal}
        onSave={handleSave}
        editData={editingCifra ?? undefined}
      />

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

      <AddCifraToGroup
        visible={!!addToGroupId}
        cifraId={addToGroupId ?? ""}
        onClose={() => setAddToGroupId(null)}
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
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    fontSize: fonts.size.md,
    color: colors.text,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  addIcon: {
    fontSize: 22,
    color: colors.text,
    fontWeight: fonts.weight.bold,
  },
  listContent: {
    paddingHorizontal: spacing.md,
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
});
