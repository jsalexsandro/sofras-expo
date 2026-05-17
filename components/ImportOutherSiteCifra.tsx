import { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import { captureExternalCifra } from "@/services/captureExternalCifra";

export interface ImportedCifra {
  cifra: string;
  cifraHtml: string;
  song: string;
  tom: string;
  tomIndex: number | null;
  tomType: string | null;
  url: string;
}

interface ImportOutherSiteCifraProps {
  visible: boolean;
  onClose: () => void;
  onImport: (data: ImportedCifra) => void;
}

export default function ImportOutherSiteCifra({
  visible,
  onClose,
  onImport,
}: ImportOutherSiteCifraProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImport = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError("");

    try {
      const data = await captureExternalCifra(url.trim());
      onImport({
        cifra: data.content_html || data.content.join("\n"),
        cifraHtml: data.content_html,
        song: data.song,
        tom: data.tom,
        tomIndex: data.tom_index,
        tomType: data.tom_type,
        url: url.trim(),
      });
      setUrl("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao importar cifra");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setUrl("");
    setError("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Importar</Text>
            <Pressable onPress={handleClose}>
              <Text style={styles.closeBtn}>X</Text>
            </Pressable>
          </View>

          <Text style={styles.mainText}>importar do cifra club</Text>

          <TextInput
            style={styles.input}
            placeholder="URL do Cifra Club"
            placeholderTextColor={colors.textMuted}
            value={url}
            onChangeText={(text) => {
              setUrl(text);
              setError("");
            }}
            editable={!loading}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttons}>
            <Pressable
              style={styles.cancelButton}
              onPress={handleClose}
              disabled={loading}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[
                styles.importButton,
                (!url.trim() || loading) && styles.importDisabled,
              ]}
              onPress={handleImport}
              disabled={!url.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.text} size="small" />
              ) : (
                <Text style={styles.importText}>Importar</Text>
              )}
            </Pressable>
          </View>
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
  closeBtn: {
    fontSize: fonts.size.lg,
    color: colors.textSecondary,
    fontWeight: fonts.weight.bold,
  },
  mainText: {
    fontSize: fonts.size.md,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  input: {
    height: 44,
    backgroundColor: colors.bg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    fontSize: fonts.size.md,
    color: colors.text,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: fonts.size.sm,
    color: colors.error,
    marginBottom: spacing.md,
    textAlign: "center",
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
  importButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  importDisabled: {
    opacity: 0.5,
  },
  importText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
});
