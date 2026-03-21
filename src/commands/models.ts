import type { PluginLogger } from "../index.js";
import type { ServiceRecord } from "../types.js";

interface ModelLogOptions {
  registryPath?: string;
  registrySource?: "cache" | "refreshed";
  updatedAt?: string;
}

function formatProfiles(service: ServiceRecord): string {
  return service.metadata?.profileFit?.join(",") ?? "unspecified";
}

export function logModels(
  logger: PluginLogger,
  services: ServiceRecord[],
  options: ModelLogOptions = {},
): void {
  logger.info("NemoHermes capability registry");
  if (options.registryPath) logger.info(`  cache=${options.registryPath}`);
  if (options.registrySource) logger.info(`  source=${options.registrySource}`);
  if (options.updatedAt) logger.info(`  updatedAt=${options.updatedAt}`);

  if (services.length === 0) {
    logger.info("  No services discovered.");
    return;
  }

  for (const service of services) {
    logger.info(
      [
        `  - ${service.label}`,
        `backend=${service.backend}`,
        `source=${service.source}`,
        `category=${service.metadata?.category ?? "unknown"}`,
        `roles=${service.capabilities.roles.join(",")}`,
        `profiles=${formatProfiles(service)}`,
        `endpoint=${service.endpoint}`,
        `health=${service.health.healthy ? "healthy" : "down"}`,
      ].join("  "),
    );
  }
}
