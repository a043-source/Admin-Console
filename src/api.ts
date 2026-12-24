import { DeepPartial, Settings, SettingsResponse, ServerInfo } from "./types";

const API_VERSION = 1;
const REQUEST_TIMEOUT_MS = 5000;

class ApiError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

export function normalizeServerAddress(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Enter an IP address or hostname.");
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== "http:" || parsed.username || parsed.password || parsed.search || parsed.hash || (parsed.pathname !== "" && parsed.pathname !== "/")) {
    throw new Error("Use an http:// hostname or IP address without a path.");
  }
  const port = parsed.port || "8790";
  const host = parsed.hostname;
  if (!host) throw new Error("Enter a valid server address.");
  const authorityHost = host.startsWith("[") ? host : host.includes(":") ? `[${host}]` : host;
  return `http://${authorityHost}:${port}`;
}

async function request<T>(baseUrl: string, path: string, token?: string, init?: RequestInit, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401) throw new Error("SESSION_EXPIRED");
      const fieldErrors = Array.isArray(body?.fields)
        ? body.fields.map((field: { field?: string; message?: string }) => `${field.field ?? "settings"}: ${field.message ?? "invalid value"}`).join("\n")
        : "";
      const message = [body?.message || body?.error || `Request failed (${response.status})`, fieldErrors].filter(Boolean).join("\n");
      throw new ApiError(message, body?.error);
    }
    return body as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function inspectServer(baseUrl: string): Promise<ServerInfo> {
  let info: ServerInfo;
  try {
    info = await request<ServerInfo>(baseUrl, "/api/v1/info");
  } catch (error) {
    if (error instanceof ApiError && (error.code === "not_found" || error.message.includes("404"))) {
      throw new Error("API_TOO_OLD");
    }
    throw error;
  }
  if (typeof info.api_version !== "number" || info.api_version < API_VERSION) throw new Error("API_TOO_OLD");
  return info;
}

export async function login(baseUrl: string, username: string, password: string): Promise<{ token: string; expires_at: string }> {
  return request(baseUrl, "/api/v1/login", undefined, {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function getSettings(baseUrl: string, token: string): Promise<SettingsResponse> {
  return request(baseUrl, "/api/v1/settings", token);
}

export async function patchSettings(baseUrl: string, token: string, patch: DeepPartial<Settings>): Promise<SettingsResponse> {
  return request(baseUrl, "/api/v1/settings", token, {
    method: "PATCH",
    body: JSON.stringify(patch),
  }, 150_000);
}

export async function restartServer(baseUrl: string, token: string): Promise<void> {
  await request(baseUrl, "/api/v1/restart", token, {
    method: "POST",
    body: JSON.stringify({ confirmed: true }),
  });
}

export function apiErrorText(error: unknown): string {
  if (!(error instanceof Error)) return "Unexpected connection error.";
  if (error.message === "API_TOO_OLD") return "API_TOO_OLD";
  if (error.message === "SESSION_EXPIRED") return "SESSION_EXPIRED";
  if (error.name === "AbortError") return "The server did not respond before the request timed out.";
  return error.message;
}

export const mockFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  const body: Record<string, unknown> = typeof init?.body === "string" ? JSON.parse(init.body) as Record<string, unknown> : {};
  const json = (value: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }));

  if (url.endsWith("/api/v1/info")) {
    return json({ name: "OldPC2Cloud demo", hostname: "demo-server", version: "0.1.0", api_version: 1, port: 8790 });
  }
  if (url.endsWith("/api/v1/login")) {
    if (!body.username || !body.password) return json({ error: "unauthorized", message: "Benutzername oder Passwort ist ungültig." }, 401);
    return json({ token: "mock-session-token", expires_at: new Date(Date.now() + 30 * 60_000).toISOString() });
  }
  if (url.endsWith("/api/v1/settings") && init?.method === "PATCH") {
    const merge = (target: object, patch: object) => {
      const targetFields = target as Record<string, unknown>;
      for (const [key, value] of Object.entries(patch)) {
        const current = targetFields[key];
        if (typeof value === "object" && value !== null && !Array.isArray(value) && typeof current === "object" && current !== null && !Array.isArray(current)) {
          merge(current, value);
        } else {
          targetFields[key] = value;
        }
      }
    };
    merge(mockSettings, body);
    return json({ settings: mockSettings, applied_at: new Date().toISOString(), restart_required: true });
  }
  if (url.endsWith("/api/v1/settings")) {
    return json({ settings: mockSettings, applied_at: new Date().toISOString() });
  }
  if (url.endsWith("/api/v1/restart")) return json({ accepted: true }, 202);
  return json({ error: "not_found", message: "API route not found." }, 404);
};

const mockSettings: Settings = {
  config_version: 3,
  system: { name: "OldPC2Cloud demo", hostname: "demo-server", language: "de-DE", timezone: "Europe/Berlin", keyboard_layout: "de" },
  boot: { show_logo: true, startup_delay: 2, start_on_boot: true },
  sound: { enabled: true, startup: { enabled: false, file: "/usr/share/oldpc2cloud/sounds/startup.wav", volume: 70 } },
  interface: { theme: "dark", accent: "white", animations: true, show_clock: true, show_system_stats: true, refresh_interval_seconds: 5 },
  network: { dhcp: true, wifi_enabled: true, ethernet_enabled: true, connectivity_check_url: "http://www.google.com", dns: ["9.9.9.9", "1.1.1.1"] },
  storage: { warn_threshold_percent: 85, critical_threshold_percent: 90, show_virtual_filesystems: true },
  security: { ssh_enabled: false, ssh_port: 22, ssh_password_auth: true },
  updates: { channel: "stable", auto_check: true, repository: "a043-source/OS" },
  store: { enabled: true, github_account: "a043-source", github_topic: "module-os", check_seconds: 20 },
  modules: { log_lines: 200 },
  advanced: { log_level: "debug", command_timeout_seconds: 30 },
};

export function activateMockServer(): void {
  if (process.env.EXPO_PUBLIC_USE_MOCK_SERVER === "true") globalThis.fetch = mockFetch;
}
