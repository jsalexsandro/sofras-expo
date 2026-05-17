import { useState, useEffect, useRef } from "react";
import { View, Text, Modal, ScrollView, Pressable, Image, StyleSheet, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GestureDetector, Gesture, GestureHandlerRootView } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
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
  imageUri?: string;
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
  imageUri,
  tomIndex,
  onClose,
  onUpdateCifra,
}: MagicSofrasViewProps) {
  const [scale, setScale] = useState(1);
  const savedPinchScale = useRef(1);
  const [imgSize, setImgSize] = useState<{ width: number; height: number } | null>(null);
  const { width: screenWidth } = useWindowDimensions();
  const scaledFontSize = Math.round(fonts.size.md * scale);
  const scaledLineHeight = Math.round(scaledFontSize * 1.5);

  useEffect(() => {
    if (imageUri) {
      Image.getSize(imageUri, (w, h) => setImgSize({ width: w, height: h }));
    } else {
      setImgSize(null);
    }
  }, [imageUri]);

  const imageDisplay = imgSize
    ? { width: Math.min(imgSize.width, screenWidth - spacing.md * 2) * scale, height: (Math.min(imgSize.width, screenWidth - spacing.md * 2) / imgSize.width) * imgSize.height * scale }
    : null;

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
      imageUri,
      tomIndex: newTomIndex,
      tomType: classifyTom(newTom),
    });
  };

  const zoomIn = () => setScale((s) => Math.min(3, +(s * 1.25).toFixed(2)));
  const zoomOut = () => setScale((s) => Math.max(0.5, +(s / 1.25).toFixed(2)));

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      savedPinchScale.current = scale;
    })
    .onUpdate((e) => {
      const s = Math.min(3, Math.max(0.5, +(savedPinchScale.current * e.scale).toFixed(2)));
      runOnJS(setScale)(s);
    });

  return (
    <Modal visible={visible} animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>{title}</Text>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.headerControls}>
            <View style={styles.transposeGroup}>
              <Pressable style={styles.transposeBtn} onPress={() => handleTranspose(-1)}>
                <Ionicons name="remove" size={18} color={colors.text} />
              </Pressable>
              <Text style={styles.transposeLabel}>{tom}</Text>
              <Pressable style={styles.transposeBtn} onPress={() => handleTranspose(1)}>
                <Ionicons name="add" size={18} color={colors.text} />
              </Pressable>
            </View>
            <View style={styles.zoomGroup}>
              <Pressable style={styles.zoomBtn} onPress={zoomOut}>
                <Ionicons name="text" size={14} color={colors.text} />
              </Pressable>
              <Text style={styles.zoomLabel}>{Math.round(scale * 100)}%</Text>
              <Pressable style={styles.zoomBtn} onPress={zoomIn}>
                <Ionicons name="text" size={18} color={colors.text} />
              </Pressable>
            </View>
          </View>
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          <GestureDetector gesture={pinchGesture}>
            <View>
              {imageUri && imageDisplay && (
                <Image
                  source={{ uri: imageUri }}
                  style={[styles.displayImage, { width: imageDisplay.width, height: imageDisplay.height }]}
                />
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator nestedScrollEnabled>
                {contentHtml ? (
                  <HtmlCifra html={contentHtml} fontSize={scaledFontSize} />
                ) : (
                  <Text style={[styles.content, { fontSize: scaledFontSize, lineHeight: scaledLineHeight }]} selectable>
                    {content}
                  </Text>
                )}
              </ScrollView>
            </View>
          </GestureDetector>
        </ScrollView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  headerControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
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
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  transposeLabel: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    paddingHorizontal: 4,
    minWidth: 32,
    textAlign: "center",
  },
  zoomGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  zoomBtn: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  zoomLabel: {
    fontSize: 10,
    fontWeight: fonts.weight.bold,
    color: colors.text,
    paddingHorizontal: 4,
    minWidth: 34,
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
  displayImage: {
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceLight,
  },
  content: {
    color: colors.text,
    fontFamily: "monospace",
  },
});
