import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { apiErrorText } from "../src/api";
import { localizedField, localizedSectionName, sectionNames, settingFields } from "../src/fields";
import { translate } from "../src/i18n";
import { useAdmin } from "../src/state";
import { Button, Card, Heading, Message, Screen, colors } from "../src/ui";

function settingValue(root: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((current, part) => {
    if (typeof current !== "object" || current === null) return undefined;
    return (current as Record<string, unknown>)[part];
  }, root);
}

function displayValue(value: unknown, language: "de" | "en"): string {
  if (typeof value === "boolean") return language === "de" ? value ? "An" : "Aus" : value ? "On" : "Off";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

export default function SettingsScreen() {
  const router = useRouter();
  const { language, server, settings, token, refreshSettings, saveSettings, signOut, restart } = useAdmin();
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [busy, setBusy] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  useFocusEffect(useCallback(() => {
    let active = true;
    setBusy(true);
    refreshSettings().catch((err) => {
      if (active) setError(apiErrorText(err));
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => { active = false; };
  }, [refreshSettings]));

  const handleRestart = () => {
    Alert.alert(t("restart"), t("restartPrompt"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("restart"), style: "destructive", onPress: () => restart().then(() => setWarning(t("restartSent"))).catch((err) => setError(apiErrorText(err))) },
    ]);
  };

  const logout = async () => {
    await signOut();
    router.replace("/");
  };

  return <Screen>
    <Heading title={t("settings")} subtitle={server ? `${server.name} · ${server.address}` : undefined} />
    {!token ? <Message error>{t("tokenExpired")}</Message> : null}
    <Message error>{error}</Message>
    <Message>{warning}</Message>
    {busy ? <Text style={{ color: colors.muted }}>{t("saving")}</Text> : null}
    {!busy && !settings && !error ? <Message>{t("loadError")}</Message> : null}
    {settings ? Object.keys(sectionNames).map((section) => {
      const fields = settingFields.filter((field) => field.section === section);
      return <View key={section} style={{ gap: 8 }}>
        <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13, textTransform: "uppercase", letterSpacing: 0.7, marginTop: 8 }}>{localizedSectionName(section, language)}</Text>
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {fields.map((field, index) => {
            const value = settingValue(settings[field.section], field.key);
            return <Pressable key={field.key} onPress={() => router.push({ pathname: "/setting/[key]", params: { key: `${field.section}.${field.key}` } })} style={{ padding: 14, borderBottomWidth: index === fields.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                <Text style={{ flex: 1, color: colors.text, fontWeight: "600", fontSize: 15 }}>{localizedField(field, language).label}</Text>
                <Text style={{ color: colors.muted, maxWidth: "50%", textAlign: "right" }} numberOfLines={1}>{displayValue(value, language)}</Text>
              </View>
            </Pressable>;
          })}
        </Card>
      </View>;
    }) : null}
    {settings ? <Button title={t("restart")} secondary onPress={handleRestart} /> : null}
    <Button title={t("logout")} secondary onPress={logout} />
  </Screen>;
}
