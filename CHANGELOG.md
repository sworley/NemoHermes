# Changelog

All notable changes to NemoHermes will live here.

The project is still young, so the changelog is keeping the first footprints rather than pretending to be ancient stone.

## [0.1.0] - 2026-03-21

Initial alpha release.

- standalone `nemohermes` CLI for discovery, registry inspection, routing, and doctor output
- NemoClaw-compatible plugin manifest and command registration surface
- persisted registry cache at `~/.nemohermes/registry.json`
- local probes for vLLM, SGLang, NIM, faster-whisper, and Piper
- static NVIDIA capability catalog for text, vision, speech, voice, training, fine-tuning, and hosting roles
- routing logic with modality, structured-output, tool-calling, backend, and realtime constraints
- release verification path with linting, formatting, build, tests, and `npm pack --dry-run`
- GitHub Actions CI workflow for push and pull request validation