import { useState, useRef, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import ImportOutherSiteCifra, { type ImportedCifra } from "./ImportOutherSiteCifra";
import { type CifraData } from "@/services/cifraStorage";

interface CreateSofrasComponentProps {
  visible: boolean;
  onClose: () => void;
  onSave: (title: string, tom: string, content: string, contentHtml?: string, id?: string, tomIndex?: number, tomType?: string, isImported?: boolean, urlImported?: string, imageUri?: string) => void;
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
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [imgSize, setImgSize] = useState<{ width: number; height: number } | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const { width: screenWidth } = useWindowDimensions();

  useEffect(() => {
    if (imageUri) {
      Image.getSize(imageUri, (w, h) => setImgSize({ width: w, height: h }));
    } else {
      setImgSize(null);
    }
  }, [imageUri]);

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
      setImageUri(editData.imageUri ?? null);
    } else if (!visible) {
      setTitle("");
      setTom("");
      setContent("");
      setContentHtml("");
      setTomIndex(null);
      setTomType(null);
      setIsImported(false);
      setUrlImported("");
      setImageUri(null);
    }
  }, [visible, editData]);

  const handlePickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permissão necessária", "Precisamos de acesso à sua galeria para adicionar imagens.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        legacy: true,
      });
      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Erro", "Não foi possível selecionar a imagem. Tente novamente.");
    }
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave(title.trim(), tom.trim(), content.trim(), contentHtml || undefined, editData?.id, tomIndex ?? undefined, tomType ?? undefined, isImported || undefined, urlImported || undefined, imageUri ?? undefined);
    setTitle("");
    setTom("");
    setContent("");
    setContentHtml("");
    setTomIndex(null);
    setTomType(null);
    setIsImported(false);
    setUrlImported("");
    setImageUri(null);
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
    setImageUri(null);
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
                <Pressable onPress={handlePickImage}>
                  <Ionicons
                    name="image-outline"
                    size={24}
                    color={colors.primary}
                  />
                </Pressable>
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

              {imageUri && (() => {
                const maxW = screenWidth - spacing.md * 2;
                const s = imgSize
                  ? { width: Math.min(imgSize.width, maxW), height: (Math.min(imgSize.width, maxW) / imgSize.width) * imgSize.height }
                  : { width: maxW, height: 180 };
                return (
                  <View style={styles.imagePreviewContainer}>
                    <Image source={{ uri: imageUri }} style={[styles.imagePreview, s]} />
                    <Pressable
                      style={styles.removeImageBtn}
                      onPress={() => {
                        setImageUri(null);
                        setImgSize(null);
                      }}
                    >
                      <Ionicons name="close-circle" size={22} color={colors.error} />
                    </Pressable>
                  </View>
                );
              })()}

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
  imagePreviewContainer: {
    position: "relative",
    marginBottom: spacing.md,
  },
  imagePreview: {
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
  },
  removeImageBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: colors.bg,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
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
