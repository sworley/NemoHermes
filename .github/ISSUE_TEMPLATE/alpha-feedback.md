---
name: Feedback report
about: Report what NemoHermes discovered, routed, or missed on your NVIDIA setup
title: "[feedback] "
labels: [alpha-feedback]
assignees: []
---

## Setup

- Machine:
  - [ ] DGX Spark
  - [ ] Mac + Spark
  - [ ] Other NVIDIA workstation/server
- Host OS:
- NemoHermes commit/version:

## Services running

Check all that apply and add versions/details if useful.

- [ ] NIM
- [ ] vLLM
- [ ] SGLang
- [ ] faster-whisper / local STT
- [ ] Piper / local TTS
- [ ] Other

## Commands run

Paste the exact commands you ran.

```bash
nemohermes doctor
nemohermes discover
nemohermes models
nemohermes registry
nemohermes route --role ...
```

## What I expected

Describe the service or route you thought NemoHermes should choose.

## What actually happened

Describe what was discovered, missed, or routed incorrectly.

## Useful output

Paste any relevant output.

```text
```

## Friction report

What friction remained in the workflow?

- [ ] Discovery was wrong or incomplete
- [ ] Route selection was wrong
- [ ] Metadata was missing
- [ ] Spark-specific setup was unclear
- [ ] Mac + Spark ergonomics need improvement
- [ ] Docs were unclear
- [ ] Other

Details:
