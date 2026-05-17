import { useState, useRef, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import ImportOutherSiteCifra, { type ImportedCifra } from "./ImportOutherSiteCifra";
import { type CifraData } from "@/services/cifraStorage";

interface CreateSofrasComponentProps {
  visible: boolean;
  onClose: () => void;
  onSave: (title: string, tom: string, content: string, contentHtml?: string, id?: string, tomIndex?: number, tomType?: string, isImported?: boolean, urlImported?: string) => void;
  editData?: CifraData;
}

export default function CreateSofrasComponent({
  visible,
  onClose,
  onSave,
  editData,
}: CreateSofrasComponentProps) {
  const isEditing = !!editData;
  const [title, setTitle] = useState("");
  const [tom, setTom] = useState("");
  const [content, setContent] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [tomIndex, setTomIndex] = useState<number | null>(null);
  const [tomType, setTomType] = useState<string | null>(null);
  const [isImported, setIsImported] = useState(false);
  const [urlImported, setUrlImported] = useState("");
  const [importModalVisible, setImportModalVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible && editData) {
      setTitle(editData.title);
      setTom(editData.tom);
      setContent(editData.content);
      setContentHtml(editData.contentHtml ?? "");
      setTomIndex(editData.tomIndex ?? null);
      setTomType(editData.tomType ?? null);
      setIsImported(editData.isImported ?? false);
      setUrlImported(editData.urlImported ?? "");
    } else if (!visible) {
      setTitle("");
      setTom("");
      setContent("");
      setContentHtml("");
      setTomIndex(null);
      setTomType(null);
      setIsImported(false);
      setUrlImported("");
    }
  }, [visible, editData]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave(title.trim(), tom.trim(), content.trim(), contentHtml || undefined, editData?.id, tomIndex ?? undefined, tomType ?? undefined, isImported || undefined, urlImported || undefined);
    setTitle("");
    setTom("");
    setContent("");
    setContentHtml("");
    setTomIndex(null);
    setTomType(null);
    setIsImported(false);
    setUrlImported("");
    onClose();
  };

  const handleClose = () => {
    setTitle("");
    setTom("");
    setContent("");
    setContentHtml("");
    setTomIndex(null);
    setTomType(null);
    setIsImported(false);
    setUrlImported("");
    onClose();
  };

  const handleImport = (data: ImportedCifra) => {
    setTitle(data.song);
    setTom(data.tom);
    setContent(data.cifra);
    setContentHtml(data.cifraHtml);
    setTomIndex(data.tomIndex);
    setTomType(data.tomType);
    setIsImported(true);
    setUrlImported(data.url);
  };

  return (
    <>
      <Modal visible={visible} animationType="slide">
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{isEditing ? "Editar Cifra" : "Criar Cifra"}</Text>
              <View style={styles.headerRight}>
                {!isEditing && (
                  <Pressable onPress={() => setImportModalVisible(true)}>
                    <Ionicons
                      name="download-outline"
                      size={24}
                      color={colors.primary}
                    />
                  </Pressable>
                )}
                <Pressable onPress={handleClose}>
                  <Ionicons name="close" size={26} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.flex}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>Título da cifra/música</Text>
              <TextInput
                style={styles.input}
                placeholder="Título da cifra/música"
                placeholderTextColor={colors.textMuted}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.label}>Tom da música</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: A, C#m, D7..."
                placeholderTextColor={colors.textMuted}
                value={tom}
                onChangeText={setTom}
              />

              <Text style={styles.label}>Cifra</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Escreva a cifra aqui..."
                placeholderTextColor={colors.textMuted}
                value={content}
                onChangeText={(text) => {
                  setContent(text);
                  setContentHtml(text);
                }}
                multiline
                textAlignVertical="top"
                onContentSizeChange={() =>
                  scrollRef.current?.scrollToEnd({ animated: true })
                }
              />

              <View style={styles.buttons}>
                <Pressable style={styles.cancelButton} onPress={handleClose}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.saveButton,
                    !title.trim() && styles.saveDisabled,
                  ]}
                  onPress={handleSave}
                  disabled={!title.trim()}
                >
                  <Text style={styles.saveText}>{isEditing ? "Salvar alterações" : "Adicionar cifra"}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <ImportOutherSiteCifra
        visible={importModalVisible}
        onClose={() => setImportModalVisible(false)}
        onImport={handleImport}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  headerTitle: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  label: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  input: {
    height: 44,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    fontSize: fonts.size.md,
    color: colors.text,
    marginBottom: spacing.md,
  },
  textArea: {
    minHeight: 200,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fonts.size.md,
    color: colors.text,
    marginBottom: spacing.lg,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  buttons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.textSecondary,
  },
  saveButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  saveDisabled: {
    opacity: 0.5,
  },
  saveText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
});
