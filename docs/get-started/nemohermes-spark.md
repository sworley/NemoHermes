---
title:
  page: "Getting Started with NemoHermes on DGX Spark"
  nav: "NemoHermes on Spark"
description: "Use NemoHermes as the standalone NVIDIA capability registry and routing layer on DGX Spark."
keywords: ["nemohermes spark", "dgx spark setup", "nim", "vllm", "sglang"]
topics: ["generative_ai", "ai_agents"]
tags: ["nemohermes", "dgx spark", "nvidia", "hermes-agent", "nemoclaw"]
content:
  type: guide
  difficulty: beginner
  audience: ["developer", "engineer"]
status: draft
---

# Getting Started with NemoHermes on DGX Spark

NemoHermes is the layer that makes Spark-hosted services legible.
Instead of forcing Hermes Agent or NemoClaw users to memorize ports and model strings, it exposes roles such as `chat`, `vision`, `stt`, `tts`, `v2v`, `training`, `fine-tuning`, and `hosting`.

## Intended workflow

1. Bring up the local services you care about on the Spark host.
   - NIM
   - vLLM
   - SGLang
   - local STT and TTS where available
2. Run `node dist/standalone.js discover` to probe them and refresh the persisted registry cache.
3. Run `node dist/standalone.js models` to inspect the merged local + NVIDIA capability registry.
4. Run `node dist/standalone.js route --role <role>` to see which service NemoHermes would choose.

If you are loading NemoHermes through a NemoClaw-compatible host, the same flow is available under `openclaw nemohermes ...`.

## Why the registry cache matters

Spark operators often bounce between active services, temporary experiments, and mixed local/cloud fallback.
The persisted cache keeps routing and inventory commands useful even when discovery is not run on every invocation.

By default the cache:
- lives at `~/.nemohermes/registry.json`
- is refreshed explicitly by `discover`
- is reused for up to five minutes
- is used as a fallback if a refresh attempt fails

## Capability coverage in the current prototype

The first catalog slice is explicit about the main NVIDIA-oriented surfaces this layer is supposed to reason about:
- text and reasoning
- vision and multimodal chat
- STT
- TTS
- V2V
- training
- fine-tuning
- hosting

That coverage matters because DGX Spark users rarely operate just one endpoint class.
The useful system boundary is the capability layer above those runtimes.

## Mac + Spark note

A common setup is a Mac laptop as the control surface and DGX Spark as the inference box.
NemoHermes treats that pairing as a primary workflow target, not an edge case.
The cache and route inspection commands are meant to support that split-machine usage without turning every action into remote endpoint archaeology.
