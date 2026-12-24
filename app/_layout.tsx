import { Stack } from "expo-router";
import React from "react";
import { Pressable, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { activateMockServer } from "../src/api";
import { AdminProvider, useAdmin } from "../src/state";
import { colors } from "../src/ui";

function Navigation() {
  const { language, toggleLanguage } = useAdmin();
  return <>
    <StatusBar style="dark" />
    <Stack screenOptions={{
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: "700" },
      headerRight: () => <Pressable onPress={toggleLanguage} accessibilityLabel="Change language"><Text style={{ color: colors.accent, fontWeight: "700", padding: 8 }}>{language === "de" ? "EN" : "DE"}</Text></Pressable>,
    }}>
      <Stack.Screen name="index" options={{ title: "OldPC2Cloud Admin" }} />
      <Stack.Screen name="login" options={{ title: language === "de" ? "Anmelden" : "Sign in" }} />
      <Stack.Screen name="settings" options={{ title: language === "de" ? "Einstellungen" : "Settings" }} />
      <Stack.Screen name="setting/[key]" options={{ title: language === "de" ? "Einstellung" : "Setting" }} />
    </Stack>
  </>;
}

export default function RootLayout() {
  activateMockServer();
  return <AdminProvider><Navigation /></AdminProvider>;
}
