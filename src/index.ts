import type { Command } from "commander";
import { registerCliCommands } from "./cli.js";
import type { NemoHermesPluginConfig } from "./types.js";

export interface HostConfig {
  [key: string]: unknown;
}

export type OpenClawConfig = HostConfig;

export interface PluginLogger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  debug(message: string): void;
}

export interface AgentHostCliContext {
  program: Command;
  config: HostConfig;
  workspaceDir?: string;
  logger: PluginLogger;
}

export type PluginCliContext = AgentHostCliContext;

export type PluginCliRegistrar = (
  ctx: AgentHostCliContext,
) => void | Promise<void>;

export interface AgentHostApi {
  id: string;
  name: string;
  version?: string;
  config: HostConfig;
  pluginConfig?: Record<string, unknown>;
  logger: PluginLogger;
  registerCli: (
    registrar: PluginCliRegistrar,
    opts?: { commands?: string[] },
  ) => void;
}

export type OpenClawPluginApi = AgentHostApi;

const DEFAULT_PLUGIN_CONFIG: NemoHermesPluginConfig = {
  profile: "dgx-spark",
  preferLocal: true,
  allowCloudFallback: true,
  registryPath: "~/.nemohermes/registry.json",
  registryMaxAgeMs: 5 * 60 * 1000,
};

function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value === "true") return true;
    if (value === "false") return false;
  }
  return fallback;
}

function parseNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function normalizeNemoHermesConfig(
  raw: Record<string, unknown> = {},
): NemoHermesPluginConfig {
  return {
    profile:
      typeof raw["profile"] === "string"
        ? raw["profile"]
        : DEFAULT_PLUGIN_CONFIG.profile,
    preferLocal: parseBoolean(
      raw["preferLocal"],
      DEFAULT_PLUGIN_CONFIG.preferLocal,
    ),
    allowCloudFallback: parseBoolean(
      raw["allowCloudFallback"],
      DEFAULT_PLUGIN_CONFIG.allowCloudFallback,
    ),
    registryPath:
      typeof raw["registryPath"] === "string"
        ? raw["registryPath"]
        : DEFAULT_PLUGIN_CONFIG.registryPath,
    registryMaxAgeMs: parseNumber(
      raw["registryMaxAgeMs"],
      DEFAULT_PLUGIN_CONFIG.registryMaxAgeMs,
    ),
  };
}

export function loadEnvConfig(
  env: NodeJS.ProcessEnv = process.env,
): Partial<NemoHermesPluginConfig> {
  return {
    profile: env.NEMOHERMES_PROFILE,
    preferLocal: env.NEMOHERMES_PREFER_LOCAL,
    allowCloudFallback: env.NEMOHERMES_ALLOW_CLOUD_FALLBACK,
    registryPath: env.NEMOHERMES_REGISTRY_PATH,
    registryMaxAgeMs: env.NEMOHERMES_REGISTRY_MAX_AGE_MS,
  } as Partial<NemoHermesPluginConfig>;
}

export function getPluginConfig(api: AgentHostApi): NemoHermesPluginConfig {
  return normalizeNemoHermesConfig(api.pluginConfig);
}

export default {
  register(api: AgentHostApi) {
    const config = getPluginConfig(api);
    api.logger.info("NemoHermes compatibility bridge loaded");
    api.registerCli((ctx) => registerCliCommands(ctx, config), {
      commands: ["nemohermes"],
    });
  },
};
