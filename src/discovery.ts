import { request } from "node:http";
import type {
  CapabilityRole,
  ServiceCapability,
  ServiceMetadata,
  ServiceRecord,
} from "./types.js";

interface ProbeSpec {
  id: string;
  label: string;
  backend: ServiceRecord["backend"];
  family: string;
  endpoint: string;
  path: string;
  roles: CapabilityRole[];
  input: ServiceRecord["capabilities"]["input"];
  output: ServiceRecord["capabilities"]["output"];
  model?: string;
  capabilityFlags?: Omit<
    Partial<ServiceCapability>,
    "roles" | "input" | "output"
  >;
  metadata: Omit<ServiceMetadata, "discoveryOrigin" | "probePath">;
}

const sparkProfiles = ["dgx-spark", "mac-plus-spark"] as const;

const probeSpecs: ProbeSpec[] = [
  {
    id: "local-vllm",
    label: "Local vLLM",
    backend: "vllm",
    family: "openai-compatible",
    endpoint: "http://127.0.0.1:8000/v1",
    path: "/models",
    roles: ["chat", "coding", "reasoning"],
    input: ["text"],
    output: ["text"],
    capabilityFlags: {
      streaming: true,
      toolCalling: true,
      structuredOutput: true,
      maxContextTokens: 32000,
    },
    metadata: {
      provider: "local",
      category: "text",
      kind: "llm-runtime",
      transport: "openai-compatible",
      runtime: "container",
      accelerator: "nvidia-gpu",
      profileFit: [...sparkProfiles],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["text", "coding", "spark-local"],
      priority: 9,
      notes: "Strong default for local text generation on Spark-backed hosts.",
    },
  },
  {
    id: "local-sglang",
    label: "Local SGLang",
    backend: "sglang",
    family: "openai-compatible",
    endpoint: "http://127.0.0.1:30000/v1",
    path: "/models",
    roles: ["chat", "coding", "reasoning", "vision"],
    input: ["text", "image"],
    output: ["text"],
    capabilityFlags: {
      streaming: true,
      toolCalling: true,
      structuredOutput: true,
      maxContextTokens: 64000,
    },
    metadata: {
      provider: "local",
      category: "multimodal",
      kind: "multimodal-runtime",
      transport: "openai-compatible",
      runtime: "container",
      accelerator: "nvidia-gpu",
      profileFit: [...sparkProfiles],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["vision", "coding", "multimodal", "spark-local"],
      priority: 11,
      notes:
        "Good local multimodal runtime when Hermes Agent needs image-grounded chat on Spark.",
    },
  },
  {
    id: "local-nim",
    label: "Local NIM",
    backend: "nim",
    family: "nvidia-services",
    endpoint: "http://127.0.0.1:9000/v1",
    path: "/models",
    roles: ["chat", "reasoning", "vision", "stt", "tts", "v2v"],
    input: ["text", "image", "audio"],
    output: ["text", "audio"],
    capabilityFlags: {
      streaming: true,
      toolCalling: true,
      realtime: true,
      structuredOutput: true,
      maxContextTokens: 128000,
    },
    metadata: {
      provider: "nvidia",
      category: "multimodal",
      kind: "nim-runtime",
      transport: "openai-compatible",
      runtime: "container",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "nvidia-workstation"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["nim", "multimodal", "voice", "spark-local"],
      priority: 13,
      notes:
        "Preferred Spark-local NVIDIA surface when it covers the requested role.",
    },
  },
  {
    id: "local-faster-whisper",
    label: "Local faster-whisper",
    backend: "faster-whisper",
    family: "whisper",
    endpoint: "http://127.0.0.1:10300",
    path: "/health",
    roles: ["stt"],
    input: ["audio"],
    output: ["text"],
    capabilityFlags: {
      streaming: true,
      realtime: true,
    },
    metadata: {
      provider: "local",
      category: "speech",
      kind: "speech-recognition",
      transport: "http",
      runtime: "service",
      accelerator: "hybrid",
      profileFit: [...sparkProfiles],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["stt", "speech", "local"],
      priority: 8,
      notes: "Dedicated local ASR path for voice-heavy workflows.",
    },
  },
  {
    id: "local-piper",
    label: "Local Piper TTS",
    backend: "piper",
    family: "piper",
    endpoint: "http://127.0.0.1:10200",
    path: "/health",
    roles: ["tts"],
    input: ["text"],
    output: ["audio"],
    capabilityFlags: {
      streaming: true,
      realtime: true,
    },
    metadata: {
      provider: "local",
      category: "voice",
      kind: "speech-synthesis",
      transport: "http",
      runtime: "service",
      accelerator: "cpu",
      profileFit: [...sparkProfiles],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["tts", "voice", "local"],
      priority: 7,
      notes: "Low-friction local TTS surface for spoken responses and alerts.",
    },
  },
];

function httpProbe(urlString: string): Promise<boolean> {
  const url = new URL(urlString);
  return new Promise((resolve) => {
    const req = request(
      {
        method: "GET",
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        timeout: 1500,
      },
      (res) => {
        resolve((res.statusCode ?? 500) < 500);
        res.resume();
      },
    );
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
    req.on("error", () => resolve(false));
    req.end();
  });
}

export async function discoverLocalServices(): Promise<ServiceRecord[]> {
  const checkedAt = new Date().toISOString();
  const records = await Promise.all(
    probeSpecs.map(async (probe) => {
      const healthy = await httpProbe(`${probe.endpoint}${probe.path}`);
      return {
        id: probe.id,
        label: probe.label,
        backend: probe.backend,
        family: probe.family,
        source: "local",
        endpoint: probe.endpoint,
        model: probe.model,
        capabilities: {
          roles: probe.roles,
          input: probe.input,
          output: probe.output,
          ...probe.capabilityFlags,
        },
        health: {
          reachable: healthy,
          healthy,
          checkedAt,
          detail: healthy
            ? `Probe OK (${probe.path})`
            : `Probe failed (${probe.path})`,
        },
        metadata: {
          ...probe.metadata,
          discoveryOrigin: "probe",
          probePath: probe.path,
        },
      } satisfies ServiceRecord;
    }),
  );

  return records;
}
