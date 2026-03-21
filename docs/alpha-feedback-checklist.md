# NemoHermes alpha feedback checklist

If someone is trying NemoHermes, ask them for specific observations and command output.

## Minimal feedback bundle

- machine type
  - DGX Spark
  - Mac + Spark
  - other NVIDIA box
- which services were running
- output of:
  - `nemohermes doctor`
  - `nemohermes discover`
  - `nemohermes models`
  - `nemohermes registry`
  - relevant `nemohermes route ...` commands
- expected route
- actual route
- what friction remained in the setup

## Strong feedback questions

1. What did NemoHermes discover correctly?
2. What did it fail to detect?
3. Which route should it have picked?
4. Which route did it actually pick?
5. Was the DGX Spark part easy?
6. If using a Mac + Spark desk setup, what still felt clumsy?
7. Which NVIDIA workflow should it understand better?
   - inference
   - STT/TTS/V2V
   - vision
   - training
   - fine-tuning
   - hosting

## Goal

The goal of alpha feedback is to collect actionable information about discovery, routing, and workflow fit on real NVIDIA systems.
