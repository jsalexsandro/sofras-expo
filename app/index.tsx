import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/constants/theme";
import Navbar from "@/components/Navbar";
import type { NavItem } from "@/components/Navbar";
import HomeTab from "@/screens/HomeTab";
import CreateTab from "@/screens/CreateTab";
import SettingsTab from "@/screens/SettingsTab";

export default function Index() {
  const [active, setActive] = useState<NavItem>("home");

  const renderScreen = () => {
    switch (active) {
      case "home":
        return <HomeTab />;
      case "create":
        return <CreateTab />;
      case "settings":
        return <SettingsTab />;
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.main}>
        {renderScreen()}
      </SafeAreaView>
      <SafeAreaView edges={["bottom"]}>
        <Navbar active={active} onPress={setActive} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  main: {
    flex: 1,
  },
});
