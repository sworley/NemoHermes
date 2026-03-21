#!/usr/bin/env node

import { Command } from "commander";
import { registerStandaloneCommands } from "./cli.js";
import { loadEnvConfig, normalizeNemoHermesConfig } from "./index.js";

const logger = {
  info(message: string) {
    console.log(message);
  },
  warn(message: string) {
    console.warn(message);
  },
  error(message: string) {
    console.error(message);
  },
  debug(message: string) {
    console.debug(message);
  },
};

const program = new Command();
program
  .name("nemohermes")
  .description(
    "NemoHermes: NVIDIA/Spark capability registry for Hermes Agent and NemoClaw",
  )
  .showHelpAfterError();

const config = normalizeNemoHermesConfig(loadEnvConfig());
registerStandaloneCommands(program, logger, config);

void program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
