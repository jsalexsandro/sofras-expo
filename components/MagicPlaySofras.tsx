import { useState, useEffect } from "react";
import { Modal, View, Text, ScrollView, Pressable, Image, StyleSheet, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import HtmlCifra from "./HtmlCifra";
import { type CifraData } from "@/services/cifraStorage";

interface MagicPlaySofrasProps {
  visible: boolean;
  cifras: CifraData[];
  onClose: () => void;
}

export default function MagicPlaySofras({
  visible,
  cifras,
  onClose,
}: MagicPlaySofrasProps) {
  const [imgSizes, setImgSizes] = useState<Record<string, { width: number; height: number }>>({});
  const { width: screenWidth } = useWindowDimensions();

  useEffect(() => {
    const sizes: Record<string, { width: number; height: number }> = {};
    let pending = 0;
    for (const c of cifras) {
      if (c.imageUri) {
        pending++;
        Image.getSize(c.imageUri, (w, h) => {
          sizes[c.id] = { width: w, height: h };
          pending--;
          if (pending === 0) setImgSizes({ ...sizes });
        });
      }
    }
    if (pending === 0) setImgSizes(sizes);
  }, [cifras]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Modo Play</Text>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          {cifras.map((cifra, index) => {
            const size = cifra.imageUri && imgSizes[cifra.id];
            const maxW = screenWidth - spacing.md * 2;
            const imgStyle = size
              ? { width: Math.min(size.width, maxW), height: (Math.min(size.width, maxW) / size.width) * size.height }
              : null;

            return (
              <View key={cifra.id}>
                <Text style={styles.cifraTitle}>{cifra.title}</Text>
                {cifra.imageUri && (
                  <Image
                    source={{ uri: cifra.imageUri }}
                    style={[styles.playImage, imgStyle ?? { width: maxW, height: 200 }]}
                  />
                )}
                <ScrollView horizontal showsHorizontalScrollIndicator nestedScrollEnabled>
                  {cifra.contentHtml ? (
                    <HtmlCifra html={cifra.contentHtml} />
                  ) : (
                    <Text style={styles.content} selectable>
                      {cifra.content}
                    </Text>
                  )}
                </ScrollView>
                {index < cifras.length - 1 && <View style={styles.separator} />}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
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
  title: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  cifraTitle: {
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  playImage: {
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceLight,
  },
  content: {
    fontSize: fonts.size.md,
    color: colors.text,
    lineHeight: 24,
    fontFamily: "monospace",
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xl,
  },
});
