// Tests for the freebuff-clean wrapper: non-interactive cleanup, pass-through and exit codes.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isNonInteractive } from "../src/cli.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, "..", "src", "cli.mjs");

function fakeBinary() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fb-clean-"));
  const bin = path.join(dir, "freebuff");
  fs.writeFileSync(
    bin,
    [
      `#!${process.execPath}`,
      'process.stdout.write("\\x1b]11;?\\x07\\x1b[32m0.2.39\\x1b[0m\\n");',
      'process.stderr.write("\\x1b[31mwarning\\x1b[0m\\n");',
      'if (process.argv.includes("--fail")) process.exit(3);',
      'if (process.argv.includes("--echo")) process.stdout.write(process.argv.slice(2).join(" ") + "\\n");',
    ].join("\n"),
    { mode: 0o755 }
  );
  return { dir, bin };
}

test("isNonInteractive accepts only known info flags", () => {
  assert.equal(isNonInteractive(["--version"]), true);
  assert.equal(isNonInteractive(["--help", "-v"]), true);
  assert.equal(isNonInteractive([]), false);
  assert.equal(isNonInteractive(["--version", "--continue", "abc"]), false);
  assert.equal(isNonInteractive(["--model", "x"]), false);
});

test("wrapper strips control sequences for non-interactive runs", () => {
  const { dir, bin } = fakeBinary();
  try {
    const res = spawnSync(process.execPath, [CLI, "--version"], {
      env: { ...process.env, FREEBUFF_CLEAN_BIN: bin },
      encoding: "utf8",
    });
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "0.2.39\n");
    assert.equal(res.stderr, "warning\n");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("wrapper passes exit code through and keeps interactive runs untouched", () => {
  const { dir, bin } = fakeBinary();
  try {
    const failed = spawnSync(process.execPath, [CLI, "--fail"], {
      env: { ...process.env, FREEBUFF_CLEAN_BIN: bin },
      encoding: "utf8",
    });
    assert.equal(failed.status, 3);

    const interactive = spawnSync(process.execPath, [CLI, "--echo", "a", "b"], {
      env: { ...process.env, FREEBUFF_CLEAN_BIN: bin },
      encoding: "utf8",
    });
    assert.equal(interactive.status, 0);
    assert.match(interactive.stdout, /--echo a b/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
