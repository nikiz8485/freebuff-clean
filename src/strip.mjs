// Removes terminal control sequences from captured output.

// OSC: ESC ] ... BEL  or  ESC ] ... ESC \
// CSI: ESC [ ... final byte
// Other two-byte ESC sequences and single control chars are dropped too.
const SEQUENCE = new RegExp(
  [
    "\\x1b\\][^\\x07\\x1b]*(?:\\x07|\\x1b\\\\)", // OSC
    "\\x1b\\[[0-9;?<=>]*[ -/]*[@-~]", // CSI
    "\\x1b[@-Z\\\\-_]", // two-byte ESC
    "\\x1b[()][0-9A-Za-z]", // charset selection
  ].join("|"),
  "g"
);

export function stripTerminalControl(input) {
  return String(input)
    .replace(SEQUENCE, "")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "");
}
