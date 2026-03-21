import { Command } from "commander";
import type { PluginCliContext } from "./index.js";
import { inspectRegistry, syncRegistry } from "./registry.js";
import { logModels } from "./commands/models.js";
import { logRouteDecision } from "./commands/route.js";
import { routeCapability } from "./router.js";
import type {
  CapabilityRole,
  Modality,
  NemoHermesPluginConfig,
  ServiceBackend,
} from "./types.js";

const routeChoices: CapabilityRole[] = [
  "chat",
  "coding",
  "reasoning",
  "vision",
  "image-gen",
  "stt",
  "tts",
  "v2v",
  "embedding",
  "reranker",
  "training",
  "fine-tuning",
  "hosting",
];

const modalityChoices: Modality[] = ["text", "image", "audio", "video"];
const backendChoices: ServiceBackend[] = [
  "nim",
  "vllm",
  "sglang",
  "piper",
  "faster-whisper",
  "custom",
  "cloud",
];

function parseModalityList(
  value: string,
  previous: Modality[] = [],
): Modality[] {
  return [
    ...previous,
    ...value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ] as Modality[];
}

function ensureModalities(
  values: Modality[],
  logger: PluginCliContext["logger"],
): boolean {
  const invalid = values.filter((value) => !modalityChoices.includes(value));
  if (invalid.length > 0) {
    logger.error(
      `Unknown modality value(s): ${invalid.join(", ")}. Supported: ${modalityChoices.join(", ")}`,
    );
    return false;
  }
  return true;
}

function emitJson(logger: PluginCliContext["logger"], payload: unknown): void {
  logger.info(JSON.stringify(payload, null, 2));
}

function registerCommandTree(
  command: Command,
  logger: PluginCliContext["logger"],
  pluginConfig: NemoHermesPluginConfig,
): void {
  command
    .command("discover")
    .description(
      "Probe local services and refresh the persisted NemoHermes registry cache",
    )
    .option("--json", "Emit JSON instead of formatted text")
    .action(async (opts: { json?: boolean }) => {
      const registry = await syncRegistry(pluginConfig, { forceRefresh: true });
      if (opts.json) {
        emitJson(logger, registry);
        return;
      }
      logModels(logger, registry.state.services, {
        registryPath: registry.path,
        registrySource: registry.source,
        updatedAt: registry.state.updatedAt,
      });
    });

  command
    .command("models")
    .description(
      "Show the merged local + NVIDIA capability registry from cache or fresh discovery",
    )
    .option("--json", "Emit JSON instead of formatted text")
    .action(async (opts: { json?: boolean }) => {
      const registry = await syncRegistry(pluginConfig);
      if (opts.json) {
        emitJson(logger, registry.state);
        return;
      }
      logModels(logger, registry.state.services, {
        registryPath: registry.path,
        registrySource: registry.source,
        updatedAt: registry.state.updatedAt,
      });
    });

  command
    .command("route")
    .description(
      "Explain which service NemoHermes would choose for a capability role",
    )
    .requiredOption("--role <role>", "Capability role to resolve")
    .option(
      "--input <modality>",
      "Required input modality; repeat or pass a comma-separated list",
      parseModalityList,
      [],
    )
    .option(
      "--output <modality>",
      "Required output modality; repeat or pass a comma-separated list",
      parseModalityList,
      [],
    )
    .option("--backend <backend>", "Prefer a specific backend")
    .option("--streaming", "Require streaming support")
    .option("--tool-calling", "Require tool calling support")
    .option("--structured-output", "Require structured output support")
    .option("--realtime", "Prefer realtime-capable services")
    .option("--json", "Emit JSON instead of formatted text")
    .action(
      async (opts: {
        role: CapabilityRole;
        input: Modality[];
        output: Modality[];
        backend?: ServiceBackend;
        streaming?: boolean;
        toolCalling?: boolean;
        structuredOutput?: boolean;
        realtime?: boolean;
        json?: boolean;
      }) => {
        if (!routeChoices.includes(opts.role)) {
          logger.error(
            `Unknown role '${opts.role}'. Supported: ${routeChoices.join(", ")}`,
          );
          return;
        }
        if (
          !ensureModalities(opts.input, logger) ||
          !ensureModalities(opts.output, logger)
        ) {
          return;
        }
        if (opts.backend && !backendChoices.includes(opts.backend)) {
          logger.error(
            `Unknown backend '${opts.backend}'. Supported: ${backendChoices.join(", ")}`,
          );
          return;
        }

        const registry = await syncRegistry(pluginConfig);
        const decision = routeCapability(
          {
            role: opts.role,
            input: opts.input,
            output: opts.output,
            preferredBackend: opts.backend,
            requireStreaming: opts.streaming,
            requireToolCalling: opts.toolCalling,
            requireStructuredOutput: opts.structuredOutput,
            preferRealtime: opts.realtime,
          },
          registry.state.services,
          {
            preferLocal: pluginConfig.preferLocal,
            allowCloudFallback: pluginConfig.allowCloudFallback,
            profile: pluginConfig.profile,
          },
        );
        if (opts.json) {
          emitJson(logger, decision);
          return;
        }
        logRouteDecision(logger, decision);
      },
    );

  command
    .command("registry")
    .description("Inspect or refresh the persisted registry cache")
    .option("--refresh", "Force a refresh before printing registry info")
    .option("--json", "Emit JSON instead of formatted text")
    .action(async (opts: { refresh?: boolean; json?: boolean }) => {
      const inspection = opts.refresh
        ? await syncRegistry(pluginConfig, { forceRefresh: true })
        : await inspectRegistry(pluginConfig);

      if ("state" in inspection && "source" in inspection) {
        if (opts.json) {
          emitJson(logger, inspection);
          return;
        }
        logger.info("NemoHermes registry");
        logger.info(`  path=${inspection.path}`);
        logger.info(`  source=${inspection.source}`);
        logger.info(`  updatedAt=${inspection.state.updatedAt}`);
        logger.info(`  services=${inspection.state.services.length}`);
        return;
      }

      if (opts.json) {
        emitJson(logger, inspection);
        return;
      }
      logger.info("NemoHermes registry");
      logger.info(`  path=${inspection.path}`);
      logger.info(`  cachePresent=${inspection.state ? "yes" : "no"}`);
      logger.info(`  cacheFresh=${inspection.isFresh}`);
      if (inspection.state) {
        logger.info(`  updatedAt=${inspection.state.updatedAt}`);
        logger.info(`  services=${inspection.state.services.length}`);
      }
    });

  command
    .command("doctor")
    .description(
      "Show the active profile, registry cache, and intended Spark-oriented operating model",
    )
    .action(async () => {
      const inspection = await inspectRegistry(pluginConfig);
      logger.info("NemoHermes doctor");
      logger.info(`  profile=${pluginConfig.profile}`);
      logger.info(`  preferLocal=${pluginConfig.preferLocal}`);
      logger.info(`  allowCloudFallback=${pluginConfig.allowCloudFallback}`);
      logger.info(`  registryPath=${inspection.path}`);
      logger.info(`  registryMaxAgeMs=${pluginConfig.registryMaxAgeMs}`);
      logger.info(`  cachePresent=${inspection.state ? "yes" : "no"}`);
      logger.info(`  cacheFresh=${inspection.isFresh}`);
      if (inspection.state) {
        logger.info(`  cacheUpdatedAt=${inspection.state.updatedAt}`);
        logger.info(`  cachedServices=${inspection.state.services.length}`);
      }
      logger.info(
        "  audience=Hermes Agent users and NemoClaw users on NVIDIA hardware, especially DGX Spark",
      );
      logger.info(
        "  scope=shared discovery, registry cache, and routing across text, vision, speech, voice, training, fine-tuning, and hosting surfaces",
      );
      logger.info(
        "  ergonomics=Mac + Spark workflows belong here when they improve operator handoff and multimachine use",
      );
    });
}

export function registerCliCommands(
  ctx: PluginCliContext,
  pluginConfig: NemoHermesPluginConfig,
): void {
  const nemohermes = ctx.program
    .command("nemohermes")
    .description(
      "NVIDIA capability registry and routing layer for Hermes Agent and NemoClaw on Spark-class hardware",
    );

  registerCommandTree(nemohermes, ctx.logger, pluginConfig);
}

export function registerStandaloneCommands(
  program: Command,
  logger: PluginCliContext["logger"],
  pluginConfig: NemoHermesPluginConfig,
): void {
  registerCommandTree(program, logger, pluginConfig);
}
