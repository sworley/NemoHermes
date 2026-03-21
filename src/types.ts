export type ServiceBackend =
  | "nim"
  | "vllm"
  | "sglang"
  | "piper"
  | "faster-whisper"
  | "custom"
  | "cloud";

export type CapabilityRole =
  | "chat"
  | "coding"
  | "reasoning"
  | "vision"
  | "image-gen"
  | "stt"
  | "tts"
  | "v2v"
  | "embedding"
  | "reranker"
  | "training"
  | "fine-tuning"
  | "hosting";

export type Modality = "text" | "image" | "audio" | "video";

export type DeploymentProfile =
  | "dgx-spark"
  | "mac-plus-spark"
  | "nvidia-workstation"
  | "generic";

export type ServiceAudience = "hermes-agent" | "nemoclaw";

export type DiscoveryOrigin = "static-catalog" | "probe" | "cache" | "manual";

export type ServiceCategory =
  | "text"
  | "vision"
  | "speech"
  | "voice"
  | "multimodal"
  | "training"
  | "fine-tuning"
  | "hosting";

export type ServiceTransport =
  | "openai-compatible"
  | "http"
  | "grpc"
  | "workflow";

export interface ServiceHealth {
  reachable: boolean;
  healthy: boolean;
  checkedAt: string;
  detail?: string;
}

export interface ServiceCapability {
  roles: CapabilityRole[];
  input: Modality[];
  output: Modality[];
  streaming?: boolean;
  toolCalling?: boolean;
  realtime?: boolean;
  structuredOutput?: boolean;
  batching?: boolean;
  maxContextTokens?: number;
}

export interface ServiceMetadata {
  provider: string;
  category: ServiceCategory;
  kind?: string;
  transport?: ServiceTransport;
  runtime?: string;
  accelerator?: "nvidia-gpu" | "cpu" | "hybrid";
  profileFit?: DeploymentProfile[];
  audience?: ServiceAudience[];
  tags?: string[];
  priority?: number;
  discoveryOrigin?: DiscoveryOrigin;
  probePath?: string;
  notes?: string;
}

export interface ServiceRecord {
  id: string;
  label: string;
  backend: ServiceBackend;
  family: string;
  source: "local" | "cloud" | "hybrid";
  endpoint: string;
  model?: string;
  capabilities: ServiceCapability;
  health: ServiceHealth;
  metadata?: ServiceMetadata;
}

export interface RoutePolicy {
  preferLocal: boolean;
  allowCloudFallback: boolean;
  profile?: DeploymentProfile | string;
}

export interface RouteRequest {
  role: CapabilityRole;
  input?: Modality[];
  output?: Modality[];
  preferredBackend?: ServiceBackend;
  requireStreaming?: boolean;
  requireToolCalling?: boolean;
  requireStructuredOutput?: boolean;
  preferRealtime?: boolean;
}

export interface RouteDecision {
  role: CapabilityRole;
  request: RouteRequest;
  selected: ServiceRecord | null;
  candidates: ServiceRecord[];
  reason: string;
  fallbackHint?: string;
}

export interface NemoHermesPluginConfig extends RoutePolicy {
  profile: DeploymentProfile | string;
  registryPath: string;
  registryMaxAgeMs: number;
}

export interface RegistryState {
  version: 1;
  profile: string;
  updatedAt: string;
  services: ServiceRecord[];
}

export interface RegistrySyncResult {
  state: RegistryState;
  path: string;
  source: "cache" | "refreshed";
}
