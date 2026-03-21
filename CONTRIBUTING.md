# Contributing to NemoHermes

NemoHermes is still an alpha.
The project aims to make local NVIDIA AI setups easier to inspect and route, especially for Hermes Agent users and NemoClaw users on DGX Spark.

## Good contributions

Useful work usually looks like one of these:
- better service discovery for NIM, vLLM, SGLang, STT, TTS, or V2V
- clearer capability metadata
- routing fixes with concrete before/after examples
- DGX Spark runtime notes
- Mac + Spark ergonomics notes
- real-world test reports with exact services and expected routes

## Development

```bash
npm install
npm test
npm run build
```

## Style

Keep it small and easy to understand.
The project should stay more like a clean capability layer than a sprawling platform.

Prefer:
- explicit metadata
- explainable routing
- local-first defaults
- concrete docs over vague promises

Avoid:
- generic backend abstraction for its own sake
- adding support for everything before the NVIDIA/Spark path feels solid
- routing rules that are difficult to explain or debug

## Reporting issues

The best issue reports include:
- machine type
- whether this is DGX Spark, Mac + Spark, or another NVIDIA setup
- which services were running
- what NemoHermes discovered
- what route you expected
- what route it actually selected
- relevant command output
