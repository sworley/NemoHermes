import type { ServiceMetadata, ServiceRecord } from "./types.js";

function now(): string {
  return new Date().toISOString();
}

function catalogEntry(
  record: Omit<ServiceRecord, "health" | "metadata"> & {
    detail?: string;
    metadata: ServiceMetadata;
  },
): ServiceRecord {
  return {
    ...record,
    health: {
      reachable: true,
      healthy: true,
      checkedAt: now(),
      detail: record.detail ?? "Static NVIDIA capability catalog entry",
    },
    metadata: {
      ...record.metadata,
      discoveryOrigin: "static-catalog",
    },
  };
}

export const staticCatalog: ServiceRecord[] = [
  catalogEntry({
    id: "nim-nemotron-text",
    label: "NVIDIA NIM Nemotron Text + Reasoning",
    backend: "nim",
    family: "nemotron",
    source: "cloud",
    endpoint: "https://integrate.api.nvidia.com/v1",
    model: "nvidia/llama-3.3-nemotron-super-49b-v1.5",
    capabilities: {
      roles: ["chat", "reasoning", "coding"],
      input: ["text"],
      output: ["text"],
      streaming: true,
      toolCalling: true,
      structuredOutput: true,
      maxContextTokens: 128000,
    },
    metadata: {
      provider: "nvidia",
      category: "text",
      kind: "nim-api",
      transport: "openai-compatible",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "mac-plus-spark", "nvidia-workstation"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["text", "reasoning", "coding", "hosted-fallback"],
      priority: 12,
      notes:
        "Cloud fallback for text-heavy agent work when no local Spark-backed model is available.",
    },
  }),
  catalogEntry({
    id: "nim-nvila-vision",
    label: "NVIDIA NIM Vision + Multimodal Chat",
    backend: "nim",
    family: "multimodal",
    source: "cloud",
    endpoint: "https://integrate.api.nvidia.com/v1",
    model: "nvidia/vila",
    capabilities: {
      roles: ["chat", "vision"],
      input: ["text", "image"],
      output: ["text"],
      streaming: true,
      structuredOutput: true,
      maxContextTokens: 32000,
    },
    metadata: {
      provider: "nvidia",
      category: "vision",
      kind: "nim-api",
      transport: "openai-compatible",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "mac-plus-spark"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["vision", "multimodal", "analysis"],
      priority: 10,
      notes:
        "Fallback vision surface for image-grounded chat and screenshot analysis.",
    },
  }),
  catalogEntry({
    id: "nim-parakeet-stt",
    label: "NVIDIA STT Pipeline",
    backend: "nim",
    family: "parakeet",
    source: "cloud",
    endpoint: "https://integrate.api.nvidia.com/v1",
    model: "nvidia/parakeet-ctc-1.1b",
    capabilities: {
      roles: ["stt"],
      input: ["audio"],
      output: ["text"],
      streaming: true,
      realtime: true,
    },
    metadata: {
      provider: "nvidia",
      category: "speech",
      kind: "speech-recognition",
      transport: "http",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "mac-plus-spark"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["stt", "speech", "transcription"],
      priority: 8,
      notes:
        "Speech-to-text fallback when local ASR is not running on the Spark host.",
    },
  }),
  catalogEntry({
    id: "nim-canary-tts",
    label: "NVIDIA TTS Pipeline",
    backend: "nim",
    family: "canary-tts",
    source: "cloud",
    endpoint: "https://integrate.api.nvidia.com/v1",
    model: "nvidia/canary-tts",
    capabilities: {
      roles: ["tts"],
      input: ["text"],
      output: ["audio"],
      streaming: true,
      realtime: true,
    },
    metadata: {
      provider: "nvidia",
      category: "voice",
      kind: "speech-synthesis",
      transport: "http",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "mac-plus-spark"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["tts", "voice", "speech"],
      priority: 8,
      notes:
        "Speech synthesis fallback for voice responses and spoken summaries.",
    },
  }),
  catalogEntry({
    id: "nvidia-voice-v2v",
    label: "NVIDIA Voice-to-Voice Runtime",
    backend: "cloud",
    family: "voice-loop",
    source: "hybrid",
    endpoint: "https://build.nvidia.com",
    capabilities: {
      roles: ["v2v", "stt", "tts"],
      input: ["audio"],
      output: ["audio", "text"],
      streaming: true,
      realtime: true,
    },
    metadata: {
      provider: "nvidia",
      category: "voice",
      kind: "realtime-pipeline",
      transport: "workflow",
      accelerator: "hybrid",
      profileFit: ["dgx-spark", "mac-plus-spark"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["v2v", "realtime", "speech-loop"],
      priority: 7,
      notes:
        "Conceptual catalog slot for low-latency voice loops spanning Spark-local and hosted services.",
    },
  }),
  catalogEntry({
    id: "nvidia-nemo-trainer",
    label: "NVIDIA NeMo Training Workbench",
    backend: "cloud",
    family: "nemo-training",
    source: "hybrid",
    endpoint: "https://build.nvidia.com",
    capabilities: {
      roles: ["training"],
      input: ["text", "image", "audio"],
      output: ["text"],
      batching: true,
    },
    metadata: {
      provider: "nvidia",
      category: "training",
      kind: "workflow",
      transport: "workflow",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "nvidia-workstation"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["training", "dataset-prep", "workflows"],
      priority: 5,
      notes:
        "Represents downstream training workflows that start from services discovered by NemoHermes.",
    },
  }),
  catalogEntry({
    id: "nvidia-nemo-fine-tuning",
    label: "NVIDIA NeMo Fine-Tuning",
    backend: "cloud",
    family: "nemo-customization",
    source: "hybrid",
    endpoint: "https://build.nvidia.com",
    capabilities: {
      roles: ["fine-tuning"],
      input: ["text", "image", "audio"],
      output: ["text"],
      batching: true,
      structuredOutput: true,
    },
    metadata: {
      provider: "nvidia",
      category: "fine-tuning",
      kind: "workflow",
      transport: "workflow",
      accelerator: "nvidia-gpu",
      profileFit: ["dgx-spark", "nvidia-workstation"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["fine-tuning", "customization", "alignment"],
      priority: 5,
      notes:
        "Tracks fine-tuning and adaptation workflows rather than an inference endpoint.",
    },
  }),
  catalogEntry({
    id: "nvidia-nim-hosting",
    label: "NVIDIA NIM Hosting Surface",
    backend: "cloud",
    family: "nim-deployment",
    source: "hybrid",
    endpoint: "https://build.nvidia.com",
    capabilities: {
      roles: ["hosting"],
      input: ["text"],
      output: ["text"],
      structuredOutput: true,
    },
    metadata: {
      provider: "nvidia",
      category: "hosting",
      kind: "deployment",
      transport: "workflow",
      accelerator: "hybrid",
      profileFit: ["dgx-spark", "mac-plus-spark", "nvidia-workstation"],
      audience: ["hermes-agent", "nemoclaw"],
      tags: ["hosting", "deployment", "nim"],
      priority: 6,
      notes:
        "Catalog slot for moving from Spark-local experimentation to hosted NIM deployment surfaces.",
    },
  }),
];
