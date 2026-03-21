import { describe, expect, it } from "vitest";
import { loadEnvConfig, normalizeNemoHermesConfig } from "./index.js";

describe("normalizeNemoHermesConfig", () => {
  it("coerces booleans and numbers from string input", () => {
    const config = normalizeNemoHermesConfig({
      profile: "mac-plus-spark",
      preferLocal: "false",
      allowCloudFallback: "true",
      registryPath: "/tmp/nemohermes.json",
      registryMaxAgeMs: "12345",
    });

    expect(config).toEqual({
      profile: "mac-plus-spark",
      preferLocal: false,
      allowCloudFallback: true,
      registryPath: "/tmp/nemohermes.json",
      registryMaxAgeMs: 12345,
    });
  });

  it("falls back to defaults when values are invalid", () => {
    const config = normalizeNemoHermesConfig({
      preferLocal: "not-a-bool",
      allowCloudFallback: null,
      registryMaxAgeMs: "not-a-number",
    });

    expect(config.profile).toBe("dgx-spark");
    expect(config.preferLocal).toBe(true);
    expect(config.allowCloudFallback).toBe(true);
    expect(config.registryPath).toBe("~/.nemohermes/registry.json");
    expect(config.registryMaxAgeMs).toBe(5 * 60 * 1000);
  });
});

describe("loadEnvConfig", () => {
  it("maps environment variables into the plugin config shape", () => {
    const envConfig = loadEnvConfig({
      NEMOHERMES_PROFILE: "mac-plus-spark",
      NEMOHERMES_PREFER_LOCAL: "false",
      NEMOHERMES_ALLOW_CLOUD_FALLBACK: "true",
      NEMOHERMES_REGISTRY_PATH: "/tmp/registry.json",
      NEMOHERMES_REGISTRY_MAX_AGE_MS: "9000",
    });

    expect(envConfig).toEqual({
      profile: "mac-plus-spark",
      preferLocal: "false",
      allowCloudFallback: "true",
      registryPath: "/tmp/registry.json",
      registryMaxAgeMs: "9000",
    });
  });
});
