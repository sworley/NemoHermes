# NemoHermes alpha note

NemoHermes is a standalone NVIDIA/Spark capability layer for:
- Hermes Agent users
- NemoClaw users
- people building local-first AI workflows on DGX Spark

It is not aimed at generic OpenClaw users.

## What to tell testers

Try this if you already have some combination of:
- NIM
- vLLM
- SGLang
- local STT
- local TTS
- a DGX Spark host
- a Mac + Spark desk setup

The current alpha is useful for:
- discovering what local services exist
- keeping a cached registry of them
- seeing a merged NVIDIA-oriented capability catalog
- explaining which service would be chosen for a capability role

## Example test flow

```bash
npm install
npm test
npm run build
node dist/standalone.js doctor
node dist/standalone.js discover
node dist/standalone.js models
node dist/standalone.js route --role chat --input text --output text
node dist/standalone.js route --role stt --input audio --output text --realtime
node dist/standalone.js route --role tts --input text --output audio --realtime
```

## Best feedback

The most valuable reports are not vibes alone.
They should include:
- machine type
- which services were running
- expected route
- actual route
- missing service metadata
- bad assumptions about Spark or Mac + Spark ergonomics

## Current rough edges

- discovery still relies on fixed probe targets and heuristics
- NVIDIA catalog entries are partly conceptual for workflow surfaces like training and fine-tuning
- host integrations are still shallow
- this is the capability layer, not the whole end-user shell
