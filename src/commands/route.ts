import type { PluginLogger } from "../index.js";
import type { RouteDecision } from "../types.js";
import { formatConstraints } from "../router.js";

export function logRouteDecision(
  logger: PluginLogger,
  decision: RouteDecision,
): void {
  logger.info(`NemoHermes route for role '${decision.role}'`);
  const requestDetails = formatConstraints(decision.request);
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
