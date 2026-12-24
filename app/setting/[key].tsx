import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { apiErrorText } from "../../src/api";
import { localizedField, settingFields } from "../../src/fields";
import { translate } from "../../src/i18n";
import { useAdmin } from "../../src/state";
import { parseFieldValue } from "../../src/validation";
import { Button, Card, FieldInput, Heading, Label, Message, Screen, colors } from "../../src/ui";
import { DeepPartial, Settings, SettingField } from "../../src/types";

function getValue(root: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, part) => {
    if (typeof value !== "object" || value === null) return undefined;
    return (value as Record<string, unknown>)[part];
  }, root);
}

function setValue(root: Record<string, unknown>, path: string, value: unknown): void {
  const parts = path.split(".");
  let target: Record<string, unknown> = root;
  for (const part of parts.slice(0, -1)) {
    const child = target[part];
    if (typeof child !== "object" || child === null || Array.isArray(child)) target[part] = {};
    target = target[part] as Record<string, unknown>;
  }
  target[parts[parts.length - 1]] = value;
}

export default function SettingDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ key: string }>();
  const { language, settings, saveSettings, restart } = useAdmin();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const fullKey = typeof params.key === "string" ? params.key : "";
  const field = useMemo(() => {
    const [section, ...parts] = fullKey.split(".");
    return settingFields.find((item) => item.section === section && item.key === parts.join(".")) ?? null;
  }, [fullKey]);

  useEffect(() => {
    if (!settings || !field) return;
    const value = getValue(settings[field.section], field.key);
    setInput(Array.isArray(value) ? value.join(", ") : String(value));
  }, [settings, field]);

  const save = async (override?: string) => {
    if (!field) return;
    setBusy(true);
    setError("");
    try {
      const value = parseFieldValue(field, override ?? input);
      const patch: Record<string, unknown> = { [field.section]: {} };
      setValue(patch[field.section] as Record<string, unknown>, field.key, value);
      const settingsPatch = patch as DeepPartial<Settings>;
      const result = await saveSettings(settingsPatch);
      router.back();
      if (result.apply_errors?.length) {
        Alert.alert(t("applyWarning"), result.apply_errors.join("\n"));
      } else if (result.restart_required) {
        Alert.alert(t("restartPrompt"), undefined, [
          { text: t("cancel"), style: "cancel" },
          { text: t("restart"), style: "destructive", onPress: () => restart().catch((err) => setError(apiErrorText(err))) },
        ]);
      }
    } catch (err) {
      setError(apiErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  if (!settings || !field) {
    return <Screen><Message error>{t("loadError")}</Message></Screen>;
  }
  const currentValue = getValue(settings[field.section], field.key);
  const { label, description } = localizedField(field, language);
  const toggle = field.kind === "toggle";

  return <Screen>
    <Heading title={label} subtitle={description} />
    <Card>
      <Label>{label}</Label>
      {toggle ? <View style={{ flexDirection: "row", gap: 10 }}>
        {[true, false].map((choice) => <Pressable key={String(choice)} onPress={() => setInput(String(choice))} style={{ flex: 1, padding: 13, borderRadius: 10, borderWidth: 1, borderColor: input === String(choice) ? colors.accent : colors.border, backgroundColor: input === String(choice) ? colors.accentSoft : "white" }}>
          <Text style={{ color: colors.text, textAlign: "center", fontWeight: "700" }}>{choice ? (language === "de" ? "An" : "On") : (language === "de" ? "Aus" : "Off")}</Text>
        </Pressable>)}
      </View> : field.kind === "select" ? <View style={{ gap: 8 }}>
        {field.options?.map((option) => <Pressable key={option} onPress={() => setInput(option)} style={{ padding: 13, borderRadius: 10, borderWidth: 1, borderColor: input === option ? colors.accent : colors.border, backgroundColor: input === option ? colors.accentSoft : "white" }}>
          <Text style={{ color: colors.text, fontWeight: "600" }}>{option}</Text>
        </Pressable>)}
      </View> : <FieldInput value={input} onChangeText={setInput} keyboardType={field.kind === "number" ? "numeric" : "default"} placeholder={field.kind === "list" ? "9.9.9.9, 1.1.1.1" : t("enterValue")} />}
      <Text style={{ color: colors.muted, fontSize: 13 }}>{language === "de" ? "Aktuell: " : "Current: "}{Array.isArray(currentValue) ? currentValue.join(", ") : String(currentValue)}</Text>
      <Message error>{error}</Message>
      <Button title={busy ? t("saving") : t("save")} onPress={() => save()} disabled={busy} />
    </Card>
  </Screen>;
}
