export interface ServerInfo {
  name: string;
  hostname: string;
  address: string;
  port: number;
  version: string;
  api_version: number;
}

export interface Settings {
  config_version: number;
  system: {
    name: string;
    hostname: string;
    language: "en-US" | "de-DE";
    timezone: string;
    keyboard_layout: string;
  };
  boot: {
    show_logo: boolean;
    startup_delay: number;
    start_on_boot: boolean;
  };
  sound: {
    enabled: boolean;
    startup: { enabled: boolean; file: string; volume: number };
  };
  interface: {
    theme: "dark" | "light";
    accent: string;
    animations: boolean;
    show_clock: boolean;
    show_system_stats: boolean;
    refresh_interval_seconds: number;
  };
  network: {
    dhcp: boolean;
    wifi_enabled: boolean;
    ethernet_enabled: boolean;
    connectivity_check_url: string;
    dns: string[];
  };
  storage: {
    warn_threshold_percent: number;
    critical_threshold_percent: number;
    show_virtual_filesystems: boolean;
  };
  security: {
    ssh_enabled: boolean;
    ssh_port: number;
    ssh_password_auth: boolean;
  };
  updates: {
    channel: string;
    auto_check: boolean;
    repository: string;
  };
  store: {
    enabled: boolean;
    github_account: string;
    github_topic: string;
    check_seconds: number;
  };
  modules: { log_lines: number };
  advanced: {
    log_level: "debug" | "info" | "warn" | "error";
    command_timeout_seconds: number;
  };
}

export interface SettingsResponse {
  settings: Settings;
  applied_at: string;
  restart_required?: boolean;
  apply_errors?: string[];
}

export interface ApiErrorShape {
  error: string;
  message: string;
}

export interface ApiSession {
  token: string;
  expires_at: string;
}

export interface SettingField {
  key: string;
  section: keyof Omit<Settings, "config_version">;
  label: string;
  description: string;
  kind: "text" | "number" | "toggle" | "select" | "list";
  options?: string[];
  min?: number;
  max?: number;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[]
    ? U[]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};
