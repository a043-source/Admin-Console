import { SettingField } from "./types";

export const settingFields: SettingField[] = [
  { section: "system", key: "name", label: "Server name", description: "Name shown by the console and discovery.", kind: "text" },
  { section: "system", key: "hostname", label: "Hostname", description: "Network hostname. A restart may be needed.", kind: "text" },
  { section: "system", key: "language", label: "Language", description: "Language used by the server console.", kind: "select", options: ["en-US", "de-DE"] },
  { section: "system", key: "timezone", label: "Time zone", description: "IANA time zone, for example Europe/Berlin.", kind: "text" },
  { section: "system", key: "keyboard_layout", label: "Keyboard layout", description: "Console keyboard layout.", kind: "select", options: ["us", "de", "gb", "fr", "es", "it", "pt", "nl", "dk", "no", "se", "pl", "cz", "tr", "ru"] },

  { section: "boot", key: "show_logo", label: "Show boot logo", description: "Show the startup logo.", kind: "toggle" },
  { section: "boot", key: "startup_delay", label: "Logo delay", description: "Startup logo delay in seconds.", kind: "number", min: 0, max: 15 },
  { section: "boot", key: "start_on_boot", label: "Start at boot", description: "Start the OldPC2Cloud service automatically.", kind: "toggle" },

  { section: "sound", key: "enabled", label: "Sound", description: "Enable server sounds.", kind: "toggle" },
  { section: "sound", key: "startup.enabled", label: "Startup sound", description: "Play a sound when the server starts.", kind: "toggle" },
  { section: "sound", key: "startup.file", label: "Startup sound file", description: "Absolute path to the sound file.", kind: "text" },
  { section: "sound", key: "startup.volume", label: "Volume", description: "Startup sound volume (0–100).", kind: "number", min: 0, max: 100 },

  { section: "interface", key: "theme", label: "Theme", description: "Console appearance.", kind: "select", options: ["dark", "light"] },
  { section: "interface", key: "accent", label: "Accent color", description: "Console highlight color.", kind: "select", options: ["white", "amber", "orange", "red", "green", "blue", "purple"] },
  { section: "interface", key: "animations", label: "Animations", description: "Enable console animations.", kind: "toggle" },
  { section: "interface", key: "show_clock", label: "Clock", description: "Show the clock in the console.", kind: "toggle" },
  { section: "interface", key: "show_system_stats", label: "System information", description: "Show live system statistics.", kind: "toggle" },
  { section: "interface", key: "refresh_interval_seconds", label: "Refresh interval", description: "Refresh interval in seconds (1–10).", kind: "number", min: 1, max: 10 },

  { section: "network", key: "dhcp", label: "DHCP", description: "Use DHCP for new network connections.", kind: "toggle" },
  { section: "network", key: "wifi_enabled", label: "Wi-Fi", description: "Allow Wi-Fi networking.", kind: "toggle" },
  { section: "network", key: "ethernet_enabled", label: "Ethernet", description: "Allow wired networking. Keep at least one network active.", kind: "toggle" },
  { section: "network", key: "connectivity_check_url", label: "Connectivity check URL", description: "HTTP(S) URL used to check internet connectivity.", kind: "text" },
  { section: "network", key: "dns", label: "DNS servers", description: "One to four IPv4 or IPv6 addresses, separated by commas.", kind: "list" },

  { section: "storage", key: "warn_threshold_percent", label: "Warning threshold", description: "Storage warning percentage (1–99).", kind: "number", min: 1, max: 99 },
  { section: "storage", key: "critical_threshold_percent", label: "Critical threshold", description: "Must be greater than the warning threshold and at most 100.", kind: "number", min: 2, max: 100 },
  { section: "storage", key: "show_virtual_filesystems", label: "Virtual filesystems", description: "Include virtual filesystems in storage information.", kind: "toggle" },

  { section: "security", key: "ssh_enabled", label: "SSH", description: "Enable secure-shell access.", kind: "toggle" },
  { section: "security", key: "ssh_port", label: "SSH port", description: "Port number from 1 through 65535.", kind: "number", min: 1, max: 65535 },
  { section: "security", key: "ssh_password_auth", label: "SSH password login", description: "Allow SSH logins with a password.", kind: "toggle" },

  { section: "updates", key: "channel", label: "Update channel", description: "Release channel supported by this server.", kind: "select", options: ["stable"] },
  { section: "updates", key: "auto_check", label: "Check automatically", description: "Check for system updates automatically.", kind: "toggle" },
  { section: "updates", key: "repository", label: "GitHub repository", description: "Repository in owner/name format.", kind: "text" },

  { section: "store", key: "enabled", label: "App Store", description: "Enable the module store.", kind: "toggle" },
  { section: "store", key: "github_account", label: "GitHub account", description: "GitHub account that publishes modules.", kind: "text" },
  { section: "store", key: "github_topic", label: "GitHub topic", description: "Topic used to find modules.", kind: "text" },
  { section: "store", key: "check_seconds", label: "Check interval", description: "App Store check interval in seconds (10–3600).", kind: "number", min: 10, max: 3600 },

  { section: "modules", key: "log_lines", label: "Log lines", description: "Number of module log lines (20–5000).", kind: "number", min: 20, max: 5000 },
  { section: "advanced", key: "log_level", label: "Log level", description: "Server log verbosity.", kind: "select", options: ["debug", "info", "warn", "error"] },
  { section: "advanced", key: "command_timeout_seconds", label: "Command timeout", description: "System command timeout in seconds (5–120).", kind: "number", min: 5, max: 120 },
];

export const sectionNames: Record<string, string> = {
  system: "System",
  boot: "Boot",
  sound: "Sound",
  interface: "Interface",
  network: "Network",
  storage: "Storage",
  security: "Security",
  updates: "Updates",
  store: "App Store",
  modules: "Modules",
  advanced: "Advanced",
};

const germanFieldText: Record<string, { label: string; description: string }> = {
  "system.name": { label: "Servername", description: "Name, der in der Konsole und bei der Suche angezeigt wird." },
  "system.hostname": { label: "Hostname", description: "Netzwerk-Hostname. Ein Neustart kann erforderlich sein." },
  "system.language": { label: "Sprache", description: "Sprache der Serverkonsole." },
  "system.timezone": { label: "Zeitzone", description: "IANA-Zeitzone, zum Beispiel Europe/Berlin." },
  "system.keyboard_layout": { label: "Tastaturlayout", description: "Tastaturlayout der Konsole." },
  "boot.show_logo": { label: "Startlogo anzeigen", description: "Logo beim Start einblenden." },
  "boot.startup_delay": { label: "Logo-Verzögerung", description: "Verzögerung des Startlogos in Sekunden." },
  "boot.start_on_boot": { label: "Beim Hochfahren starten", description: "OldPC2Cloud beim Systemstart automatisch starten." },
  "sound.enabled": { label: "Ton", description: "Servertöne aktivieren." },
  "sound.startup.enabled": { label: "Startton", description: "Beim Start einen Ton abspielen." },
  "sound.startup.file": { label: "Startton-Datei", description: "Absoluter Pfad zur Audiodatei." },
  "sound.startup.volume": { label: "Lautstärke", description: "Lautstärke des Starttons (0–100)." },
  "interface.theme": { label: "Design", description: "Darstellung der Konsole." },
  "interface.accent": { label: "Akzentfarbe", description: "Hervorhebungsfarbe der Konsole." },
  "interface.animations": { label: "Animationen", description: "Konsolenanimationen aktivieren." },
  "interface.show_clock": { label: "Uhr", description: "Uhr in der Konsole anzeigen." },
  "interface.show_system_stats": { label: "Systemdaten", description: "Live-Systemdaten anzeigen." },
  "interface.refresh_interval_seconds": { label: "Aktualisierungsintervall", description: "Aktualisierung in Sekunden (1–10)." },
  "network.dhcp": { label: "DHCP", description: "DHCP für neue Netzwerkverbindungen verwenden." },
  "network.wifi_enabled": { label: "WLAN", description: "WLAN-Verbindungen erlauben." },
  "network.ethernet_enabled": { label: "LAN", description: "Kabelgebundene Verbindungen erlauben." },
  "network.connectivity_check_url": { label: "Verbindungsprüfungs-URL", description: "HTTP(S)-Adresse zur Prüfung der Internetverbindung." },
  "network.dns": { label: "DNS-Server", description: "Ein bis vier IPv4- oder IPv6-Adressen, durch Kommas getrennt." },
  "storage.warn_threshold_percent": { label: "Warnschwelle", description: "Speicherwarnung in Prozent (1–99)." },
  "storage.critical_threshold_percent": { label: "Kritische Schwelle", description: "Muss über der Warnschwelle und höchstens 100 liegen." },
  "storage.show_virtual_filesystems": { label: "Virtuelle Dateisysteme", description: "Virtuelle Dateisysteme in der Speicherübersicht anzeigen." },
  "security.ssh_enabled": { label: "SSH", description: "Secure-Shell-Zugriff aktivieren." },
  "security.ssh_port": { label: "SSH-Port", description: "Portnummer von 1 bis 65535." },
  "security.ssh_password_auth": { label: "SSH-Passwortanmeldung", description: "SSH-Anmeldung mit Passwort erlauben." },
  "updates.channel": { label: "Update-Kanal", description: "Vom Server unterstützter Update-Kanal." },
  "updates.auto_check": { label: "Automatisch prüfen", description: "Automatisch nach Systemupdates suchen." },
  "updates.repository": { label: "GitHub-Repository", description: "Repository im Format owner/name." },
  "store.enabled": { label: "App Store", description: "Modul-Store aktivieren." },
  "store.github_account": { label: "GitHub-Konto", description: "GitHub-Konto, das Module veröffentlicht." },
  "store.github_topic": { label: "GitHub-Thema", description: "Thema zur Suche nach Modulen." },
  "store.check_seconds": { label: "Prüfintervall", description: "Prüfung des App Stores in Sekunden (10–3600)." },
  "modules.log_lines": { label: "Anzahl Logzeilen", description: "Anzahl der angezeigten Modul-Logzeilen (20–5000)." },
  "advanced.log_level": { label: "Log-Level", description: "Ausführlichkeit der Serverprotokolle." },
  "advanced.command_timeout_seconds": { label: "Befehls-Zeitlimit", description: "Zeitlimit für Systembefehle in Sekunden (5–120)." },
};

const germanSectionNames: Record<string, string> = {
  system: "System", boot: "Start", sound: "Ton", interface: "Oberfläche", network: "Netzwerk",
  storage: "Speicher", security: "Sicherheit", updates: "Updates", store: "App Store",
  modules: "Module", advanced: "Erweitert",
};

export function localizedField(field: SettingField, language: "de" | "en"): { label: string; description: string } {
  if (language === "de") return germanFieldText[`${field.section}.${field.key}`] ?? { label: field.label, description: field.description };
  return { label: field.label, description: field.description };
}

export function localizedSectionName(section: string, language: "de" | "en"): string {
  return language === "de" ? (germanSectionNames[section] ?? section) : (sectionNames[section] ?? section);
}
