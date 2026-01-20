#!/usr/bin/env node
import { runHook } from "./hook.js";
import { runInit } from "./init.js";

const args = process.argv.slice(2);
const cmd = args[0];

async function main() {
  if (cmd === "init") {
    await runInit({ force: args.includes("--force") });
    return;
  }
  if (cmd === "hook") {
    const event = args[1] ?? "unknown";
    const debug = args.includes("--debug");
    await runHook({ event, debug });
    return;
  }

  console.error(`Usage:
  copilot-cli-wakatime init [--force]
  copilot-cli-wakatime hook <event> [--debug]`);
  process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
