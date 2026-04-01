import { homedir } from "os";
import { join } from "path";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";

export const APP_NAME = "posthog";
export const APP_CLI = "posthog-cli";
export const BASE_URL = "https://eu.posthog.com";
export const AUTH_TYPE = "bearer";
export const AUTH_HEADER = "Authorization";
export const TOKEN_PATH = join(homedir(), ".config", "tokens", `${APP_NAME}-cli.txt`);
export const ENV_PATH = join(homedir(), ".config", "tokens", `${APP_NAME}-cli-env.txt`);

export const globalFlags = {
  json: false,
  format: "text" as "text" | "json" | "csv" | "yaml",
  verbose: false,
  noColor: false,
  noHeader: false,
  env: "" as string,
};

export function getEnvId(): string {
  if (globalFlags.env) return globalFlags.env;
  if (existsSync(ENV_PATH)) {
    const id = readFileSync(ENV_PATH, "utf-8").trim();
    if (id) return id;
  }
  throw new Error("No environment ID configured. Run: posthog-cli config set-env <id>");
}

export function setEnvId(id: string): void {
  mkdirSync(join(homedir(), ".config", "tokens"), { recursive: true });
  writeFileSync(ENV_PATH, id.trim(), { mode: 0o600 });
}

export function envPath(resource: string): string {
  return `/api/environments/${getEnvId()}/${resource}`;
}

export function projectPath(resource: string): string {
  return `/api/projects/${getEnvId()}/${resource}`;
}
