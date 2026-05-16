import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { colors, fonts, spacing, borderRadius } from "@/constants/theme";

interface DropdownItem {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface DropdownMenuProps {
  visible: boolean;
  onClose: () => void;
  items: DropdownItem[];
}

export default function DropdownMenu({ visible, onClose, items }: DropdownMenuProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.menu}>
          {items.map((item, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.item,
                index < items.length - 1 && styles.itemBorder,
                pressed && styles.itemPressed,
              ]}
              onPress={() => {
                onClose();
                item.onPress();
              }}
            >
              <Text style={[styles.itemText, item.destructive && styles.destructive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  menu: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 200,
    overflow: "hidden",
  },
  item: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  itemBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  itemPressed: {
    backgroundColor: colors.surfaceLight,
  },
  itemText: {
    fontSize: fonts.size.md,
    color: colors.text,
    textAlign: "center",
  },
  destructive: {
    color: colors.error,
  },
});
