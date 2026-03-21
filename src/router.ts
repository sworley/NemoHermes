import { staticCatalog } from "./catalog.js";
import type {
  CapabilityRole,
  Modality,
  RouteDecision,
  RoutePolicy,
  RouteRequest,
  ServiceRecord,
} from "./types.js";

function includesAll(available: Modality[], required?: Modality[]): boolean {
  return (
    !required?.length || required.every((item) => available.includes(item))
  );
}

function dedupeServices(services: ServiceRecord[]): ServiceRecord[] {
  const seen = new Set<string>();
  const deduped: ServiceRecord[] = [];

  for (const service of services) {
    if (seen.has(service.id)) continue;
    seen.add(service.id);
    deduped.push(service);
  }

  return deduped;
}

function matchesRequest(record: ServiceRecord, request: RouteRequest): boolean {
  if (!record.capabilities.roles.includes(request.role)) return false;
  if (!includesAll(record.capabilities.input, request.input)) return false;
  if (!includesAll(record.capabilities.output, request.output)) return false;
  if (request.requireStreaming && !record.capabilities.streaming) return false;
  if (request.requireToolCalling && !record.capabilities.toolCalling)
    return false;
  if (request.requireStructuredOutput && !record.capabilities.structuredOutput)
    return false;
  return true;
}

function scoreCandidate(
  record: ServiceRecord,
  request: RouteRequest,
  policy: RoutePolicy,
): number {
  let score = 100;

  if (record.health.healthy) score += 25;
  if (record.health.reachable) score += 10;
  if (policy.preferLocal && record.source === "local") score += 20;
  if (!policy.preferLocal && record.source === "cloud") score += 5;
  if (request.preferredBackend && record.backend === request.preferredBackend)
    score += 12;
  if (request.preferRealtime && record.capabilities.realtime) score += 10;
  if (
    record.capabilities.realtime &&
    (request.role === "tts" || request.role === "v2v" || request.role === "stt")
  ) {
    score += 5;
  }
  if (request.requireToolCalling && record.capabilities.toolCalling) score += 6;
  if (request.requireStructuredOutput && record.capabilities.structuredOutput)
    score += 6;
  if (record.metadata?.profileFit?.some((item) => item === policy.profile))
    score += 12;
  if (record.metadata?.transport === "openai-compatible") score += 2;
  score += record.metadata?.priority ?? 0;

  return score;
}

function describeSelection(
  record: ServiceRecord,
  request: RouteRequest,
  policy: RoutePolicy,
): string {
  const reasons: string[] = [];

  reasons.push(
    record.source === "local" ? "it is local" : "it is a catalog fallback",
  );
  if (policy.preferLocal && record.source === "local")
    reasons.push("local-first policy is enabled");
  if (request.preferredBackend && record.backend === request.preferredBackend) {
    reasons.push(
      `it matches the preferred ${request.preferredBackend} backend`,
    );
  }
  if (record.metadata?.profileFit?.some((item) => item === policy.profile)) {
    reasons.push(`it matches the ${policy.profile} profile`);
  }
  if (request.requireToolCalling && record.capabilities.toolCalling)
    reasons.push("it supports tool calling");
  if (request.requireStructuredOutput && record.capabilities.structuredOutput) {
    reasons.push("it supports structured output");
  }
  if (request.preferRealtime && record.capabilities.realtime)
    reasons.push("it supports realtime delivery");
  if (record.health.healthy) reasons.push("the endpoint is healthy");

  return reasons.join(", ");
}

export function formatConstraints(request: RouteRequest): string {
  const constraints: string[] = [];

  if (request.input?.length)
    constraints.push(`input=${request.input.join(",")}`);
  if (request.output?.length)
    constraints.push(`output=${request.output.join(",")}`);
  if (request.preferredBackend)
    constraints.push(`backend-preference=${request.preferredBackend}`);
  if (request.requireStreaming) constraints.push("streaming");
  if (request.requireToolCalling) constraints.push("tool-calling");
  if (request.requireStructuredOutput) constraints.push("structured-output");
  if (request.preferRealtime) constraints.push("prefer-realtime");

  return constraints.join("; ");
}

export function mergeCatalogs(
  local: ServiceRecord[],
  extras: ServiceRecord[] = [],
): ServiceRecord[] {
  return dedupeServices([...local, ...extras, ...staticCatalog]);
}

export function routeCapability(
  roleOrRequest: CapabilityRole | RouteRequest,
  services: ServiceRecord[],
  policy: RoutePolicy,
): RouteDecision {
  const request =
    typeof roleOrRequest === "string" ? { role: roleOrRequest } : roleOrRequest;
  const candidates = services
    .filter((record) => matchesRequest(record, request))
    .filter((record) => policy.allowCloudFallback || record.source !== "cloud")
    .sort(
      (a, b) =>
        scoreCandidate(b, request, policy) - scoreCandidate(a, request, policy),
    );

  const selected = candidates[0] ?? null;

  if (!selected) {
    const constraints = formatConstraints(request);
    return {
      role: request.role,
      request,
      selected: null,
      candidates,
      reason: constraints
        ? `No service currently satisfies role '${request.role}' with ${constraints}.`
        : `No service currently satisfies role '${request.role}'.`,
      fallbackHint: policy.allowCloudFallback
        ? "Refresh discovery, start a local runtime, or extend the NVIDIA catalog."
        : "Enable cloud fallback or start a matching local service on the Spark host.",
    };
  }

  return {
    role: request.role,
    request,
    selected,
    candidates,
    reason: `Selected ${selected.label} because ${describeSelection(selected, request, policy)}.`,
    fallbackHint: candidates[1]
      ? `Next fallback: ${candidates[1].label} (${candidates[1].backend}, ${candidates[1].source})`
      : "No secondary fallback registered.",
  };
}
