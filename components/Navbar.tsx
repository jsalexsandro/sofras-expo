import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, navbar } from "@/constants/theme";

export type NavItem = "home" | "create" | "settings";

const items: { key: NavItem; label: string; icon: keyof typeof Ionicons.glyphMap; iconFilled: keyof typeof Ionicons.glyphMap }[] = [
  { key: "home", label: "Home", icon: "home-outline", iconFilled: "home" },
  { key: "create", label: "Criar", icon: "add-circle-outline", iconFilled: "add-circle" },
  { key: "settings", label: "Config", icon: "settings-outline", iconFilled: "settings" },
];

interface NavbarProps {
  active: NavItem;
  onPress: (item: NavItem) => void;
}

export default function Navbar({ active, onPress }: NavbarProps) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const isActive = active === item.key;
        return (
          <Pressable
            key={item.key}
            style={styles.item}
            onPress={() => onPress(item.key)}
          >
            <Ionicons
              name={isActive ? item.iconFilled : item.icon}
              size={24}
              color={isActive ? colors.navbarActive : colors.navbarInactive}
            />
            <Text
              style={[
                styles.label,
                { color: isActive ? colors.navbarActive : colors.navbarInactive },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: navbar.height,
    flexDirection: "row",
    backgroundColor: colors.navbarBg,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  item: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
  },
  label: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.medium,
  },
});
