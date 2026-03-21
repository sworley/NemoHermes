# NemoHermes v0.1.0 alpha

First public alpha release of NemoHermes: a local NVIDIA capability registry and routing layer for AI services, with integration support for Hermes Agent and NemoClaw and a strong focus on DGX Spark and Mac + Spark workflows.

## What is in this release

- standalone `nemohermes` CLI for discovery, registry inspection, routing, and environment checks
- persistent local registry cache at `~/.nemohermes/registry.json`
- discovery probes for vLLM, SGLang, NIM, faster-whisper, and Piper
- static NVIDIA-oriented capability catalog covering text, vision, speech, voice, training, fine-tuning, and hosting roles
- explainable routing based on role, modality, structured output, tool calling, backend preference, and realtime preference
- NemoClaw-compatible manifest and command surface for host integration

## Who this is for

- Hermes Agent users running local NVIDIA-backed services
- NemoClaw users on DGX Spark
- operators working in mixed Mac + Spark setups

## Quick start

Install from the repo, then run:

```bash
npx nemohermes doctor
npx nemohermes discover
npx nemohermes models
npx nemohermes route --role vision --input text,image --output text
```

## Feedback that helps most

Useful reports are concrete:
- machine type
- which services were running
- expected route
- actual route
- missing service metadata
- rough edges in Spark or Mac + Spark workflows

## Current limitations

- discovery still relies on known probe targets and heuristics
- some catalog entries are workflow-oriented rather than runtime-driven
- host integrations are currently limited
- this is the capability layer, not the full end-user shell
