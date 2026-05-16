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
import { loadCifras, saveCifra, removeCifra, type CifraData } from "@/services/cifraStorage";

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
  const [viewCifra, setViewCifra] = useState<CifraData | null>(null);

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

  const handleSave = useCallback(async (title: string, tom: string, content: string, contentHtml?: string) => {
    const newCifra: CifraData = {
      id: uuid(),
      title,
      tom,
      content,
      contentHtml,
    };
    setCifras((prev) => [newCifra, ...prev]);
    await saveCifra(newCifra);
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
            onPress={handleOpenView}
            onDelete={handleDelete}
          />
        )}
      />

      <CreateSofrasComponent
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />

      <MagicSofrasView
        visible={!!viewCifra}
        title={viewCifra?.title ?? ""}
        tom={viewCifra?.tom ?? ""}
        content={viewCifra?.content ?? ""}
        contentHtml={viewCifra?.contentHtml}
        onClose={() => setViewCifra(null)}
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
