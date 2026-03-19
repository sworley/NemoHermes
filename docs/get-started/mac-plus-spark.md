---
title:
  page: "Mac + DGX Spark Ergonomics"
  nav: "Mac + Spark"
description: "Operator ergonomics for the common setup where a Mac is the control surface and DGX Spark is the local inference host."
keywords: ["mac dgx spark", "nemohermes ergonomics", "spark remote workflow"]
topics: ["generative_ai", "ai_agents"]
tags: ["nemohermes", "dgx spark", "mac", "nvidia", "workflow"]
content:
  type: guide
  difficulty: beginner
  audience: ["developer", "engineer"]
status: draft
---

# Mac + DGX Spark Ergonomics

NemoHermes is not only about which endpoint is running.
It is also about making the common two-machine workflow tolerable: a Mac laptop for editing and operator control, and a Spark box for the actual NVIDIA-heavy runtime surface.

## What this layer should make easier

- knowing which services are alive on Spark without SSHing around for every answer
- preserving a recent registry snapshot locally so route inspection still works between refreshes
- making local-first vs cloud-fallback choices visible instead of implicit
- keeping the same capability vocabulary whether the caller is Hermes Agent or NemoClaw

## Practical usage pattern

1. Build NemoHermes once on the machine where you invoke commands.
2. Run `node dist/standalone.js discover` when the Spark-side service lineup changes.
3. Use `models`, `route`, and `doctor` as cheap inspection tools between refreshes.
4. Keep the registry path somewhere stable if you move between shells or launchers.

## Why this belongs in NemoHermes

The Mac + Spark split is a capability-routing problem more than a shell problem.
The user needs a stable answer to questions like:
- which local service should handle vision right now?
- is there still a healthy low-latency speech path?
- am I resolving against fresh discovery or the last known cache?

Those are exactly the questions NemoHermes is supposed to answer.
