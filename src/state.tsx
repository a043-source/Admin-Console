import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSettings, login as apiLogin, patchSettings, restartServer } from "./api";
import { Language } from "./i18n";
import { DeepPartial, Settings, SettingsResponse, ServerInfo } from "./types";

interface AdminState {
  language: Language;
  toggleLanguage: () => void;
  server: ServerInfo | null;
  baseUrl: string | null;
  token: string | null;
  settings: Settings | null;
  setServer: (server: ServerInfo, baseUrl: string) => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSettings: () => Promise<SettingsResponse>;
  saveSettings: (patch: DeepPartial<Settings>) => Promise<SettingsResponse>;
  restart: () => Promise<void>;
}

const Context = createContext<AdminState | null>(null);
const LAST_SERVER_KEY = "oldpc2cloud.last-server";

export function AdminProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>("de");
  const [server, setServerState] = useState<ServerInfo | null>(null);
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_SERVER_KEY)
      .then((saved) => {
        if (!saved) return;
        const value = JSON.parse(saved) as { server: ServerInfo; baseUrl: string };
        setServerState(value.server);
        setBaseUrl(value.baseUrl);
        return SecureStore.getItemAsync(`oldpc2cloud.token:${value.baseUrl}`).then(setToken);
      })
      .catch(() => AsyncStorage.removeItem(LAST_SERVER_KEY));
  }, []);

  const setServer = useCallback(async (found: ServerInfo, url: string) => {
      const sameServer = url === baseUrl;
      setServerState(found);
      setBaseUrl(url);
      setSettings(null);
      const savedToken = sameServer ? await SecureStore.getItemAsync(`oldpc2cloud.token:${url}`) : null;
      setToken(savedToken);
      await AsyncStorage.setItem(LAST_SERVER_KEY, JSON.stringify({ server: found, baseUrl: url }));
    }, [baseUrl]);

  const signIn = useCallback(async (username: string, password: string) => {
      if (!baseUrl) throw new Error("Choose a server first.");
      const session = await apiLogin(baseUrl, username, password);
      await SecureStore.setItemAsync(`oldpc2cloud.token:${baseUrl}`, session.token);
      setToken(session.token);
    }, [baseUrl]);

  const signOut = useCallback(async () => {
      if (baseUrl) await SecureStore.deleteItemAsync(`oldpc2cloud.token:${baseUrl}`);
      setToken(null);
      setSettings(null);
    }, [baseUrl]);

  const refreshSettings = useCallback(async () => {
      if (!baseUrl || !token) throw new Error("Sign in to a server first.");
      try {
        const result = await getSettings(baseUrl, token);
        setSettings(result.settings);
        return result;
      } catch (error) {
        if (error instanceof Error && error.message === "SESSION_EXPIRED") {
          await SecureStore.deleteItemAsync(`oldpc2cloud.token:${baseUrl}`);
          setToken(null);
        }
        throw error;
      }
    }, [baseUrl, token]);

  const saveSettings = useCallback(async (patch: DeepPartial<Settings>) => {
      if (!baseUrl || !token) throw new Error("Sign in to a server first.");
      try {
        const result = await patchSettings(baseUrl, token, patch);
        setSettings(result.settings);
        return result;
      } catch (error) {
        if (error instanceof Error && error.message === "SESSION_EXPIRED") {
          await SecureStore.deleteItemAsync(`oldpc2cloud.token:${baseUrl}`);
          setToken(null);
        }
        throw error;
      }
    }, [baseUrl, token]);

  const restart = useCallback(async () => {
      if (!baseUrl || !token) throw new Error("Sign in to a server first.");
      await restartServer(baseUrl, token);
    }, [baseUrl, token]);

  const value = useMemo<AdminState>(() => ({
    language,
    toggleLanguage: () => setLanguage((current) => current === "de" ? "en" : "de"),
    server, baseUrl, token, settings,
    setServer, signIn, signOut, refreshSettings, saveSettings, restart,
  }), [language, server, baseUrl, token, settings, setServer, signIn, signOut, refreshSettings, saveSettings, restart]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAdmin(): AdminState {
  const state = useContext(Context);
  if (!state) throw new Error("AdminProvider is missing.");
  return state;
}
