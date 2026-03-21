---
title:
  page: "NemoHermes Architecture"
  nav: "Architecture"
description: "Design notes for NemoHermes as a standalone NVIDIA/Spark capability registry with a NemoClaw compatibility bridge."
keywords: ["nemohermes", "dgx spark", "nim", "vllm", "sglang", "multimodal routing"]
topics: ["generative_ai", "ai_agents"]
tags: ["nemohermes", "nemoclaw", "hermes-agent", "nvidia", "inference_routing"]
content:
  type: reference
  difficulty: intermediate
  audience: ["developer", "engineer"]
status: published
---

# NemoHermes Architecture

NemoHermes is a standalone project with a small NemoClaw-compatible integration surface.
Its job is to discover local services, normalize capability metadata, persist that registry, and route requests by role.

## Why it exists

DGX Spark usage is usually fragmented across local and cloud tools.
NIM, vLLM, SGLang, STT, TTS, and future voice or training workflows all expose different surfaces.
NemoHermes provides one registry and one routing vocabulary so Hermes Agent and NemoClaw users can ask for a role such as `vision` or `stt` instead of a raw endpoint string.

## Project shape

```text
nemohermes/
├── src/
│   ├── standalone.ts         Standalone CLI entry
│   ├── index.ts              NemoClaw compatibility bridge
│   ├── cli.ts                Shared command registration
│   ├── types.ts              Shared service, route, and registry types
│   ├── catalog.ts            Static NVIDIA capability catalog
│   ├── discovery.ts          Local service probes
│   ├── registry.ts           Persisted registry cache
│   ├── router.ts             Constraint-aware routing logic
│   └── commands/
│       ├── models.ts         Registry display helpers
│       └── route.ts          Route explanation helpers
├── docs/
├── openclaw.plugin.json      Compatibility manifest for NemoClaw hosts
└── package.json
```

## Registry model

Each service is normalized into a `ServiceRecord` with:
- backend
- family
- endpoint
- model
- health
- roles
- input and output modalities
- feature flags such as streaming, realtime, tool calling, and structured output
- metadata such as provider, category, transport, runtime, profile fit, and priority

The persisted registry stores the merged local discovery results and static NVIDIA catalog.
That gives NemoHermes a small but durable cache boundary.

## Routing model

Routing starts with a role such as `vision` or `tts`, then applies optional constraints:
- required input modalities
- required output modalities
- backend preference
- streaming requirement
- tool-calling requirement
- structured-output requirement
- realtime preference

Candidate scoring then adds policy and metadata signals:
- local-first preference
- endpoint health
- DGX Spark or Mac + Spark profile fit
- service metadata priority

## NVIDIA capability catalog

The static catalog is intentionally explicit about the surfaces this layer should know about:
- text and reasoning
- vision
- STT
- TTS
- V2V
- training
- fine-tuning
- hosting

The point is not to pretend every workflow is already fully implemented.
The point is to keep the routing vocabulary and registry shape honest about the real NVIDIA/Spark surface area the project is supposed to cover.
