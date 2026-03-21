import type { PluginLogger } from "../index.js";
import type { RouteDecision } from "../types.js";

function formatRequest(decision: RouteDecision): string | null {
  const parts: string[] = [];

  if (decision.request.input?.length)
    parts.push(`input=${decision.request.input.join(",")}`);
  if (decision.request.output?.length)
    parts.push(`output=${decision.request.output.join(",")}`);
  if (decision.request.preferredBackend)
    parts.push(`backend-preference=${decision.request.preferredBackend}`);
  if (decision.request.requireStreaming) parts.push("streaming");
  if (decision.request.requireToolCalling) parts.push("tool-calling");
  if (decision.request.requireStructuredOutput) parts.push("structured-output");
  if (decision.request.preferRealtime) parts.push("prefer-realtime");

  return parts.length > 0 ? parts.join("; ") : null;
}

export function logRouteDecision(
  logger: PluginLogger,
  decision: RouteDecision,
): void {
  logger.info(`NemoHermes route for role '${decision.role}'`);
  const requestDetails = formatRequest(decision);
  if (requestDetails) logger.info(`  Request:  ${requestDetails}`);

  if (!decision.selected) {
    logger.warn(`  ${decision.reason}`);
    if (decision.fallbackHint) {
      logger.info(`  ${decision.fallbackHint}`);
    }
    return;
  }

  logger.info(`  Selected: ${decision.selected.label}`);
  logger.info(`  Backend:  ${decision.selected.backend}`);
  logger.info(`  Endpoint: ${decision.selected.endpoint}`);
  logger.info(
    `  Profiles: ${decision.selected.metadata?.profileFit?.join(",") ?? "unspecified"}`,
  );
  logger.info(`  Reason:   ${decision.reason}`);
  if (decision.fallbackHint) {
    logger.info(`  Fallback: ${decision.fallbackHint}`);
  }
}
