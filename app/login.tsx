import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text } from "react-native";
import { apiErrorText } from "../src/api";
import { translate } from "../src/i18n";
import { useAdmin } from "../src/state";
import { Button, Card, FieldInput, Heading, Label, Message, Screen, colors } from "../src/ui";

export default function LoginScreen() {
  const router = useRouter();
  const { language, server, token, signIn } = useAdmin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  useEffect(() => {
    if (token) router.replace("/settings");
  }, [router, token]);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      await signIn(username.trim(), password);
      setPassword("");
      router.replace("/settings");
    } catch (err) {
      setError(apiErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return <Screen>
    <Heading title={t("login")} subtitle={server ? `${server.name} · ${server.address}` : undefined} />
    <Card>
      <Label>{t("username")}</Label>
      <FieldInput value={username} onChangeText={setUsername} placeholder={t("username")} />
      <Label>{t("password")}</Label>
      <FieldInput value={password} onChangeText={setPassword} placeholder={t("password")} secureTextEntry />
      <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 19 }}>
        {language === "de" ? "Das Passwort wird nur zur Anmeldung verwendet und nicht gespeichert." : "Your password is used only to sign in and is never stored."}
      </Text>
      <Message error>{error}</Message>
      <Button title={busy ? t("saving") : t("signIn")} onPress={submit} disabled={busy || !username.trim() || !password} />
    </Card>
  </Screen>;
}
