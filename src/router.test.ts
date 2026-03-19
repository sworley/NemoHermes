import { describe, expect, it } from "vitest";
import { mergeCatalogs, routeCapability } from "./router.js";
import type { ServiceRecord } from "./types.js";

const localStt: ServiceRecord = {
  id: "local-stt",
  label: "Local STT",
  backend: "faster-whisper",
  family: "whisper",
  source: "local",
  endpoint: "http://127.0.0.1:10300",
  capabilities: {
    roles: ["stt"],
    input: ["audio"],
    output: ["text"],
    streaming: true,
    realtime: true,
  },
  health: {
    reachable: true,
    healthy: true,
    checkedAt: new Date().toISOString(),
  },
  metadata: {
    provider: "local",
    category: "speech",
    profileFit: ["dgx-spark"],
    priority: 8,
  },
};

const cloudStt: ServiceRecord = {
  id: "cloud-stt",
  label: "Cloud STT",
  backend: "nim",
  family: "parakeet",
  source: "cloud",
  endpoint: "https://integrate.api.nvidia.com/v1",
  capabilities: {
    roles: ["stt"],
    input: ["audio"],
    output: ["text"],
    streaming: true,
    realtime: true,
  },
  health: {
    reachable: true,
    healthy: true,
    checkedAt: new Date().toISOString(),
  },
  metadata: {
    provider: "nvidia",
    category: "speech",
    profileFit: ["mac-plus-spark"],
    priority: 5,
  },
};

const localVision: ServiceRecord = {
  id: "local-vision",
  label: "Local Vision",
  backend: "sglang",
  family: "multimodal",
  source: "local",
  endpoint: "http://127.0.0.1:30000/v1",
  capabilities: {
    roles: ["vision", "chat"],
    input: ["text", "image"],
    output: ["text"],
    streaming: true,
    structuredOutput: true,
  },
  health: {
    reachable: true,
    healthy: true,
    checkedAt: new Date().toISOString(),
  },
  metadata: {
    provider: "local",
    category: "multimodal",
    transport: "openai-compatible",
    profileFit: ["dgx-spark"],
    priority: 10,
  },
};

const cloudVision: ServiceRecord = {
  id: "cloud-vision",
  label: "Cloud Vision",
  backend: "nim",
  family: "multimodal",
  source: "cloud",
  endpoint: "https://integrate.api.nvidia.com/v1",
  capabilities: {
    roles: ["vision", "chat"],
    input: ["text", "image"],
    output: ["text"],
    streaming: true,
  },
  health: {
    reachable: true,
    healthy: true,
    checkedAt: new Date().toISOString(),
  },
  metadata: {
    provider: "nvidia",
    category: "vision",
    profileFit: ["mac-plus-spark"],
    priority: 4,
  },
};

describe("routeCapability", () => {
  it("prefers local services when policy says local-first", () => {
    const decision = routeCapability("stt", [cloudStt, localStt], {
      preferLocal: true,
      allowCloudFallback: true,
      profile: "dgx-spark",
    });

    expect(decision.selected?.id).toBe("local-stt");
    expect(decision.reason).toContain("local-first policy is enabled");
  });

  it("uses richer request constraints when selecting a route", () => {
    const decision = routeCapability(
      {
        role: "vision",
        input: ["text", "image"],
        output: ["text"],
        preferredBackend: "sglang",
        requireStreaming: true,
        requireStructuredOutput: true,
      },
      [cloudVision, localVision],
      {
        preferLocal: true,
        allowCloudFallback: true,
        profile: "dgx-spark",
      },
    );

    expect(decision.selected?.id).toBe("local-vision");
    expect(decision.reason).toContain("matches the dgx-spark profile");
  });

  it("returns no route when cloud fallback is disabled and no local service exists", () => {
    const decision = routeCapability("training", [], {
      preferLocal: true,
      allowCloudFallback: false,
      profile: "dgx-spark",
    });

    expect(decision.selected).toBeNull();
    expect(decision.fallbackHint).toContain("Enable cloud fallback");
  });

  it("merges static catalog entries with local services", () => {
    const merged = mergeCatalogs([localStt]);
    expect(merged.some((item) => item.id === "local-stt")).toBe(true);
    expect(merged.some((item) => item.id === "nvidia-nemo-trainer")).toBe(true);
    expect(merged.some((item) => item.id === "nim-canary-tts")).toBe(true);
  });
});
