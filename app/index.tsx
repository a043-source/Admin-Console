import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { apiErrorText, inspectServer, normalizeServerAddress } from "../src/api";
import { discoverServers } from "../src/discovery";
import { translate } from "../src/i18n";
import { useAdmin } from "../src/state";
import { Button, Card, FieldInput, Heading, Label, Message, Screen, colors } from "../src/ui";
import { ServerInfo } from "../src/types";

export default function ServerSearchScreen() {
  const router = useRouter();
  const { language, server: lastServer, baseUrl: lastBaseUrl, setServer } = useAdmin();
  const [address, setAddress] = useState("");
  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [oldApi, setOldApi] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  useEffect(() => {
    if (lastServer?.address) setAddress(lastServer.address);
  }, [lastServer?.address]);

  const connect = async (input: string) => {
    setBusy(true);
    setError("");
    setOldApi(false);
    try {
      const baseUrl = normalizeServerAddress(input);
      const info = await inspectServer(baseUrl);
      const resolved = { ...info, address: new URL(baseUrl).hostname, port: Number(new URL(baseUrl).port) };
      await setServer(resolved, baseUrl);
      router.push("/login");
    } catch (err) {
      const message = apiErrorText(err);
      if (message === "API_TOO_OLD") setOldApi(true);
      else setError(message);
    } finally {
      setBusy(false);
    }
  };

  const search = async () => {
    setBusy(true);
    setError("");
    setOldApi(false);
    setServers([]);
    try {
      const discovered = await discoverServers(3000);
      if (discovered.length === 0) setError(t("noResults"));
      setServers(discovered);
    } catch (err) {
      setError(apiErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return <Screen>
    <Heading title={t("search")} subtitle={t("searchHelp")} />
    <Button title={busy ? t("scanning") : t("scan")} onPress={search} disabled={busy} />
    <Message error={!!error}>{error}</Message>
    {oldApi ? <Message error>{t("oldApi")}</Message> : null}
    {lastServer && lastBaseUrl ? <Card>
      <Label>{t("lastServer")}</Label>
      <Text style={{ color: colors.text, fontWeight: "700", fontSize: 17 }}>{lastServer.name}</Text>
      <Text style={{ color: colors.muted }}>{lastServer.address}:{lastServer.port} · v{lastServer.version}</Text>
      <Button title={t("connect")} secondary onPress={() => connect(lastBaseUrl)} disabled={busy} />
    </Card> : <Message>{t("noServer")}</Message>}
    {servers.map((item) => <Pressable key={`${item.address}:${item.port}`} onPress={() => connect(`${item.address}:${item.port}`)}>
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: colors.text, fontWeight: "700", fontSize: 17 }}>{item.name}</Text>
          <Text style={{ color: colors.muted }}>v{item.version}</Text>
        </View>
        <Text style={{ color: colors.muted }}>{item.address}:{item.port}</Text>
      </Card>
    </Pressable>)}
    <Card>
      <Label>{t("manualAddress")}</Label>
      <FieldInput value={address} onChangeText={setAddress} placeholder="192.168.1.20 oder server.local" />
      <Button title={busy ? t("scanning") : t("connect")} onPress={() => connect(address)} disabled={busy || !address.trim()} />
    </Card>
    {busy ? <ActivityIndicator color={colors.accent} /> : null}
  </Screen>;
}
