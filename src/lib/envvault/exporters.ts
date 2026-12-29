import type { ParsedEntry } from "./types";

export type ExportFormat = "env" | "json" | "docker";

export const EXPORT_FORMATS: { id: ExportFormat; label: string; filename: string; hint: string }[] = [
  { id: "env", label: ".env.example", filename: ".env.example", hint: "KEY=YOUR_KEY_HERE" },
  { id: "json", label: ".json", filename: "env.example.json", hint: "JSON object" },
  { id: "docker", label: "Docker", filename: "docker-compose.yml", hint: "compose snippet" },
];

const PLACEHOLDER = "YOUR_KEY_HERE";

function uniqueEntries(entries: ParsedEntry[]): ParsedEntry[] {
  const seen = new Set<string>();
  const list: ParsedEntry[] = [];
  for (const e of entries) {
    if (e.error || seen.has(e.key)) continue;
    seen.add(e.key);
    list.push(e);
  }
  return list;
}

export function toEnvExample(entries: ParsedEntry[]): string {
  return uniqueEntries(entries)
    .map((e) => `${e.key}=${PLACEHOLDER}`)
    .join("\n");
}

export function toJsonExample(entries: ParsedEntry[]): string {
  const obj: Record<string, string> = {};
  for (const e of uniqueEntries(entries)) obj[e.key] = PLACEHOLDER;
  return JSON.stringify(obj, null, 2);
}

export function toDockerExample(entries: ParsedEntry[]): string {
  const list = uniqueEntries(entries);
  const envLines = list.map((e) => `      - ${e.key}=${PLACEHOLDER}`).join("\n");
  return [
    "services:",
    "  app:",
    "    image: your-image:latest",
    "    env_file:",
    "      - .env",
    "    environment:",
    envLines || "      - KEY=YOUR_KEY_HERE",
    "",
  ].join("\n");
}

export function formatExport(entries: ParsedEntry[], format: ExportFormat): string {
  switch (format) {
    case "json":
      return toJsonExample(entries);
    case "docker":
      return toDockerExample(entries);
    case "env":
    default:
      return toEnvExample(entries);
  }
}
