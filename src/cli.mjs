#!/usr/bin/env node
// freebuff-clean: wrapper for the Freebuff CLI.
// Non-interactive runs (--version, --help) are captured and cleaned, so a terminal
// color query cannot reach the terminal and its reply cannot leak into the next prompt.

import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { stripTerminalControl } from "./strip.mjs";

const NON_INTERACTIVE = new Set(["--version", "-v", "--help", "-h", "help"]);

export function isNonInteractive(args) {
  return args.length > 0 && args.every((a) => NON_INTERACTIVE.has(a));
}

function findBinary(name) {
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";").map((e) => e.toLowerCase())
      : [""];
  const sep = process.platform === "win32" ? ";" : ":";
  for (const dir of (process.env.PATH || "").split(sep)) {
    if (!dir) continue;
    for (const ext of exts) {
      const candidate = path.join(dir, name + ext);
      try {
        if (!fs.statSync(candidate).isFile()) continue;
        if (process.platform !== "win32") fs.accessSync(candidate, fs.constants.X_OK);
        return candidate;
      } catch {
        // Try the next candidate.
      }
    }
  }
  return null;
}

function main() {
  const args = process.argv.slice(2);
  const binary = process.env.FREEBUFF_CLEAN_BIN || findBinary("freebuff");
  if (!binary) {
    console.error("freebuff was not found on PATH. Install it with: npm i -g freebuff");
    process.exit(127);
  }

  if (isNonInteractive(args)) {
    // Piped stdout: Freebuff writes its terminal query into the pipe, not the terminal.
    const res = spawnSync(binary, args, {
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
      shell: process.platform === "win32",
      windowsHide: true,
    });
    if (res.error) {
      console.error(`Could not start freebuff: ${res.error.message}`);
      process.exit(1);
    }
    const out = stripTerminalControl(res.stdout || "");
    const err = stripTerminalControl(res.stderr || "");
    if (out) process.stdout.write(out);
    if (err) process.stderr.write(err);
    process.exit(res.status ?? 1);
  }

  // Interactive runs (TUI, login, ...) need the real terminal untouched.
  const res = spawnSync(binary, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.error) {
    console.error(`Could not start freebuff: ${res.error.message}`);
    process.exit(1);
  }
  process.exit(res.status ?? 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
