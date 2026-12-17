// Checks for the output cleaner. No test framework needed: node test/strip.test.mjs
import assert from "node:assert/strict";
import { stripTerminalControl } from "../src/strip.mjs";

assert.equal(stripTerminalControl("\x1b]11;?\x07"), "");
assert.equal(stripTerminalControl("\x1b]11;rgb:2c2c/3737/4646\x1b\\"), "");
assert.equal(stripTerminalControl("\x1b]10;?\x07\x1b[?2031h"), "");
assert.equal(stripTerminalControl("\x1b[6n"), "");
assert.equal(stripTerminalControl("\x1b[?25l\x1b[1;1H"), "");
assert.equal(stripTerminalControl("0.2.38\n"), "0.2.38\n");
assert.equal(stripTerminalControl("\x1b]11;?\x070.2.38\n"), "0.2.38\n");
assert.equal(stripTerminalControl("a\tb\n"), "a\tb\n");

console.log("strip tests passed");
