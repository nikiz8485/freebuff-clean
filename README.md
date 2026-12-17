# freebuff-clean

A small wrapper for the Freebuff CLI. It keeps terminal escape sequences from
non-interactive runs (`freebuff --version`, `--help`) out of your shell prompt.
Zero dependencies, Node.js ≥ 18.

## Why / researched problem

| Problem | Source |
| --- | --- |
| Since Freebuff CLI v0.2.38, `freebuff --version` (and other non-interactive flags) asks the terminal for its background color (OSC 11) before it reads the flags, then exits before reading the reply. The reply, for example `11;rgb:2c2c/3737/4646`, lands in the next shell prompt. `NO_COLOR=1` does not help. | [Issue #1743](https://github.com/CodebuffAI/freebuff/issues/1743) |

## How it works

- If all arguments are non-interactive (`--version`, `-v`, `--help`, `-h`, `help`), the
  wrapper starts Freebuff with piped output. The OSC 11 query goes into the pipe, not to your
  terminal, so the terminal never answers. The wrapper removes terminal control sequences
  from the captured text and prints the clean result.
- Every other call (TUI, `login`, …) is passed through with the real terminal untouched.
- The exit code is passed through.

## Usage

```bash
# Use the wrapper directly
node src/cli.mjs --version
node src/cli.mjs --help

# Or replace the freebuff command in your shell profile
alias freebuff='node /full/path/to/freebuff-clean/src/cli.mjs'
```

The real program is `freebuff` on `PATH`. Set `FREEBUFF_CLEAN_BIN` to use another binary
path (useful for tests).

## What is removed

OSC sequences (`ESC ] ... BEL` / `ESC ] ... ESC \`), CSI sequences (`ESC [ ...`), other
two-byte escape sequences and remaining control characters except tab and newline.
See `test/strip.test.mjs`.

## Limits

- Only the non-interactive flags listed above are captured. Other commands run normally;
  if your Freebuff version leaks a query in another non-interactive command, add that flag
  in `NON_INTERACTIVE` in `src/cli.mjs`.
- Text output of non-interactive runs loses all colors and cursor codes (intended).
- Windows support is basic; Linux and macOS are the main targets.

## Test

```bash
npm test
```

Tested on Linux with Node 22 using a fake `freebuff` binary.

## Related projects

| Repository | Topic |
| --- | --- |
| [freebuff-ai-bridge](https://github.com/nikiz8485/freebuff-ai-bridge) | MCP bridge from Freebuff to other AIs |
| [freebuff-doctor](https://github.com/nikiz8485/freebuff-doctor) | Check and repair Freebuff MCP configs |
| [freebuff-skills](https://github.com/nikiz8485/freebuff-skills) | List, check and flatten Freebuff skills |
| [freebuff-auto-mode](https://github.com/nikiz8485/freebuff-auto-mode) | Rule engine plus AI reviewer for risky actions |
| **freebuff-clean** (this one) | Keeps terminal queries out of the shell prompt |
| [freebuff-acp](https://github.com/nikiz8485/freebuff-acp) | Agent Client Protocol (ACP) server for Freebuff |
| [freebuff-herdr](https://github.com/nikiz8485/freebuff-herdr) | Herdr state and session reporting for Freebuff |
| [freebuff-sandbox](https://github.com/nikiz8485/freebuff-sandbox) | Isolated project copy for risky Freebuff experiments |

## License

MIT – see [LICENSE](LICENSE).
