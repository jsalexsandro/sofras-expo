import { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import { downloadGroup } from "@/services/downloadGroup";

interface DownloadGroupScreenProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialId?: string;
}

export default function DownloadGroupScreen({
  visible,
  onClose,
  onSuccess,
  initialId,
}: DownloadGroupScreenProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible && initialId) {
      setInput(initialId);
    }
  }, [visible, initialId]);

  const extractId = (text: string): string => {
    const trimmed = text.trim();
    const segments = trimmed.split("/");
    return segments[segments.length - 1];
  };

  const handleDownload = async () => {
    const sharedID = extractId(input);
    if (!sharedID) return;
    setLoading(true);
    setError("");

    try {
      const title = await downloadGroup(sharedID);
      setInput("");
      onClose();
      onSuccess?.();
      Alert.alert("Sucesso", `Pasta "${title}" baixada com sucesso!`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erro ao baixar pasta";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setInput("");
    setError("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Baixar pasta</Text>
            <Pressable onPress={handleClose}>
              <Ionicons
                name="close"
                size={24}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>

          <Text style={styles.description}>
            Insira o ID ou link compartilhado da pasta para baixá-la.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="ID ou link compartilhado"
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={(text) => {
              setInput(text);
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
                styles.downloadButton,
                (!input.trim() || loading) && styles.downloadDisabled,
              ]}
              onPress={handleDownload}
              disabled={!input.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.text} size="small" />
              ) : (
                <Text style={styles.downloadText}>Baixar</Text>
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
  description: {
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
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
  downloadButton: {
    flex: 1,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  downloadDisabled: {
    opacity: 0.5,
  },
  downloadText: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
});
