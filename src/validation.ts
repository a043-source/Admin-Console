import { SettingField } from "./types";

export function parseFieldValue(field: SettingField, input: string): unknown {
  if (field.kind === "toggle") return input === "true";
  if (field.kind === "number") {
    const value = Number(input);
    if (!Number.isInteger(value) || value < (field.min ?? Number.MIN_SAFE_INTEGER) || value > (field.max ?? Number.MAX_SAFE_INTEGER)) {
      throw new Error(`Value must be an integer from ${field.min} to ${field.max}.`);
    }
    return value;
  }
  if (field.kind === "list") {
    const values = input.split(",").map((item) => item.trim()).filter(Boolean);
    if (values.length < 1 || values.length > 4 || values.some((item) => !isIP(item))) {
      throw new Error("Provide one to four valid IPv4 or IPv6 DNS addresses.");
    }
    return values;
  }
  if (field.kind === "select" && !field.options?.includes(input)) {
    throw new Error("Choose one of the available options.");
  }
  if (!input.trim()) throw new Error("This value cannot be empty.");
  if (field.key === "hostname" && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(input)) {
    throw new Error("Hostname must contain 1–63 lowercase letters, digits or hyphens.");
  }
  if (field.key === "timezone" && !/^[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+)*$/.test(input)) {
    throw new Error("Use an IANA time zone such as Europe/Berlin.");
  }
  if (field.key === "repository" && !/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(input)) {
    throw new Error("Use owner/repository format.");
  }
  return input.trim();
}

function isIP(value: string): boolean {
  const ipv4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
  if (ipv4.test(value)) return true;
  if (!value.includes(":")) return false;
  try {
    return new URL(`http://[${value}]/`).hostname.length > 0;
  } catch {
    return false;
  }
}
