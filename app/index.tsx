import { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import { colors } from "@/constants/theme";
import Navbar from "@/components/Navbar";
import type { NavItem } from "@/components/Navbar";
import HomeTab from "@/screens/HomeTab";
import CreateTab from "@/screens/CreateTab";

function extractSharedId(url: string): string | null {
  const match = url.match(/shared\/([a-f0-9-]+)/i);
  return match ? match[1] : null;
}

export default function Index() {
  const [active, setActive] = useState<NavItem>("home");
  const [pendingDownloadId, setPendingDownloadId] = useState<string | null>(null);

  useEffect(() => {
    const handleUrl = (url: string | null) => {
      if (!url) return;
      const id = extractSharedId(url);
      if (id) {
        setPendingDownloadId(id);
        setActive("home");
      }
    };

    Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener("url", (e) => handleUrl(e.url));
    return () => sub.remove();
  }, []);

  const renderScreen = () => {
    switch (active) {
      case "home":
        return (
          <HomeTab
            pendingDownloadId={pendingDownloadId}
            onClearPendingDownload={() => setPendingDownloadId(null)}
          />
        );
      case "create":
        return <CreateTab />;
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
