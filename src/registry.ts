import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { discoverLocalServices } from "./discovery.js";
import { mergeCatalogs } from "./router.js";
import type {
  NemoHermesPluginConfig,
  RegistryState,
  RegistrySyncResult,
  ServiceRecord,
} from "./types.js";

const REGISTRY_VERSION = 1;

export interface RegistryInspection {
  path: string;
  state: RegistryState | null;
  ageMs: number | null;
  isFresh: boolean;
}

function expandHomePath(pathValue: string): string {
  if (pathValue === "~") return homedir();
  if (pathValue.startsWith("~/")) return resolve(homedir(), pathValue.slice(2));
  return pathValue;
}

export function resolveRegistryPath(pathValue: string): string {
  return resolve(expandHomePath(pathValue));
}

function isRegistryState(value: unknown): value is RegistryState {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<RegistryState>;
  return (
    candidate.version === REGISTRY_VERSION &&
    typeof candidate.updatedAt === "string" &&
    Array.isArray(candidate.services)
  );
}

function createRegistryState(
  profile: string,
  services: ServiceRecord[],
): RegistryState {
  return {
    version: REGISTRY_VERSION,
    profile,
    updatedAt: new Date().toISOString(),
    services,
  };
}

async function readRegistryFile(path: string): Promise<RegistryState | null> {
  try {
    const raw = await readFile(path, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return isRegistryState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function writeRegistryFile(
  path: string,
  state: RegistryState,
): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

export async function inspectRegistry(
  config: Pick<NemoHermesPluginConfig, "registryPath" | "registryMaxAgeMs">,
): Promise<RegistryInspection> {
  const path = resolveRegistryPath(config.registryPath);
  const state = await readRegistryFile(path);
  const ageMs = state
    ? Math.max(0, Date.now() - Date.parse(state.updatedAt))
    : null;

  return {
    path,
    state,
    ageMs,
    isFresh: ageMs !== null && ageMs <= config.registryMaxAgeMs,
  };
}

export async function syncRegistry(
  config: NemoHermesPluginConfig,
  options: { forceRefresh?: boolean } = {},
): Promise<RegistrySyncResult> {
  const inspection = await inspectRegistry(config);

  if (!options.forceRefresh && inspection.state && inspection.isFresh) {
    return {
      state: inspection.state,
      path: inspection.path,
      source: "cache",
    };
  }

  try {
    const discovered = await discoverLocalServices();
    const state = createRegistryState(
      String(config.profile),
      mergeCatalogs(discovered),
    );

    await writeRegistryFile(inspection.path, state);

    return {
      state,
      path: inspection.path,
      source: "refreshed",
    };
  } catch (error) {
    if (inspection.state) {
      return {
        state: inspection.state,
        path: inspection.path,
        source: "cache",
      };
    }
    throw error;
  }
}
