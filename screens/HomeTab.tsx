import { Text, View, ScrollView, Pressable, StyleSheet } from "react-native";
import { colors, fonts, spacing } from "@/constants/theme";
import GroupSofras from "@/components/GroupSofras";

const folders = [
  { title: "Rock Nacional", subtitle: "12 cifras" },
  { title: "MPB", subtitle: "8 cifras" },
  { title: "Internacionais", subtitle: "5 cifras" },
  { title: "Sertanejo", subtitle: "15 cifras" },
];

export default function HomeTab() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.h1}>Suas Pastas:</Text>
        <Pressable style={styles.addButton}>
          <Text style={styles.addIcon}>+</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {folders.map((folder, index) => (
          <GroupSofras
            key={index}
            title={folder.title}
            subtitle={folder.subtitle}
          />
        ))}
      </ScrollView>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  h1: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  addIcon: {
    fontSize: 20,
    color: colors.text,
    fontWeight: fonts.weight.bold,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
