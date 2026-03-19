import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { inspectRegistry, syncRegistry } from "./registry.js";
import type { NemoHermesPluginConfig } from "./types.js";

const tempDirs: string[] = [];

async function makeConfig(): Promise<NemoHermesPluginConfig> {
  const dir = await mkdtemp(join(tmpdir(), "nemohermes-"));
  tempDirs.push(dir);
  return {
    profile: "dgx-spark",
    preferLocal: true,
    allowCloudFallback: true,
    registryPath: join(dir, "registry.json"),
    registryMaxAgeMs: 60_000,
  };
}

afterEach(async () => {
  for (const dir of tempDirs.splice(0)) {
    await rm(dir, { recursive: true, force: true });
  }
});

describe("registry cache", () => {
  it("writes a registry cache and reuses it while fresh", async () => {
    const config = await makeConfig();

    const first = await syncRegistry(config, { forceRefresh: true });
    const second = await syncRegistry(config);

    expect(first.source).toBe("refreshed");
    expect(first.state.services.length).toBeGreaterThan(0);
    expect(second.source).toBe("cache");
    expect(second.state.updatedAt).toBe(first.state.updatedAt);
  });

  it("marks a cache entry stale when it exceeds the configured age", async () => {
    const config = await makeConfig();
    await writeFile(
      config.registryPath,
      `${JSON.stringify(
        {
          version: 1,
          profile: config.profile,
          updatedAt: new Date(0).toISOString(),
          services: [],
        },
        null,
        2,
      )}\n`,
      "utf8",
    );

    const inspection = await inspectRegistry({
      registryPath: config.registryPath,
      registryMaxAgeMs: 1,
    });

    expect(inspection.state).not.toBeNull();
    expect(inspection.isFresh).toBe(false);
    expect(inspection.ageMs).not.toBeNull();
  });
});
