import { useState, useRef } from "react";
import { View, Text, Modal, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";
import HtmlCifra from "./HtmlCifra";
import { transposeTom, transposeContent, transposeContentHtml, classifyTom } from "@/services/tomTranspose";
import { type CifraData } from "@/services/cifraStorage";

interface MagicSofrasViewProps {
  visible: boolean;
  id: string;
  title: string;
  tom: string;
  content: string;
  contentHtml?: string;
  tomIndex?: number;
  onClose: () => void;
  onUpdateCifra?: (cifra: CifraData) => void;
}

export default function MagicSofrasView({
  visible,
  id,
  title,
  tom,
  content,
  contentHtml,
  tomIndex,
  onClose,
  onUpdateCifra,
}: MagicSofrasViewProps) {
  const [scale, setScale] = useState(1);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const pinchRef = useRef({ baseScale: 1, lastDist: 0 });

  const handleTranspose = (direction: 1 | -1) => {
    if (!onUpdateCifra) return;
    const newTom = transposeTom(tom, direction);
    const newContent = transposeContent(content, direction);
    const newContentHtml = contentHtml ? transposeContentHtml(contentHtml, direction) : undefined;
    const newTomIndex = tomIndex !== undefined
      ? ((tomIndex + direction + 12) % 12)
      : undefined;
    onUpdateCifra({
      id,
      title,
      tom: newTom,
      content: newContent,
      contentHtml: newContentHtml,
      tomIndex: newTomIndex,
      tomType: classifyTom(newTom),
    });
  };

  const handleTouchStart = (e: any) => {
    const touches = e.nativeEvent.touches;
    if (touches && touches.length === 2) {
      const dx = touches[0].pageX - touches[1].pageX;
      const dy = touches[0].pageY - touches[1].pageY;
      pinchRef.current = {
        baseScale: scale,
        lastDist: Math.sqrt(dx * dx + dy * dy),
      };
      setScrollEnabled(false);
    }
  };

  const handleTouchMove = (e: any) => {
    const touches = e.nativeEvent.touches;
    if (touches && touches.length === 2 && pinchRef.current.lastDist > 0) {
      const dx = touches[0].pageX - touches[1].pageX;
      const dy = touches[0].pageY - touches[1].pageY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const s = pinchRef.current.baseScale * (dist / pinchRef.current.lastDist);
      setScale(Math.max(0.5, Math.min(3, s)));
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current.lastDist = 0;
    setScrollEnabled(true);
  };

  return (
    <Modal visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.title}>{title}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.transposeGroup}>
              <Pressable style={styles.transposeBtn} onPress={() => handleTranspose(-1)}>
                <Ionicons name="remove" size={18} color={colors.text} />
              </Pressable>
              <Text style={styles.transposeLabel}>{tom}</Text>
              <Pressable style={styles.transposeBtn} onPress={() => handleTranspose(1)}>
                <Ionicons name="add" size={18} color={colors.text} />
              </Pressable>
            </View>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          scrollEnabled={scrollEnabled}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <View style={{ transform: [{ scale }] }}>
            {contentHtml ? (
              <HtmlCifra html={contentHtml} />
            ) : (
              <Text style={styles.content} selectable>
                {content}
              </Text>
            )}
          </View>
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
  headerInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  title: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  transposeGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  transposeBtn: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  transposeLabel: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    paddingHorizontal: spacing.xs,
    minWidth: 36,
    textAlign: "center",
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
  content: {
    fontSize: fonts.size.md,
    color: colors.text,
    lineHeight: 24,
    fontFamily: "monospace",
  },
});
