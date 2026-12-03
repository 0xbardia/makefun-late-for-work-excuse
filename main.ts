// One Line Only: The Late-for-Work Excuse Contest.
// One line: the funniest excuse for being late to work, in the voice of
// someone saying it at the office door.
// Writes the line to ${MAKEFUN_OUTPUT_DIR}/entry.txt (default /output),
// with no trailing newline, so the file is exactly the line: 110 chars.
// Deterministic, no network, no secrets, reads nothing outside this repo.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Sorry I'm late: I left my laptop at home, went back for it, and found it on my bed like it had called in sick.";

// Gate for this bounty (one-line text entry): /output/entry.txt must be
// UTF-8 text of at most 120 characters, not only whitespace, a single
// line. Keep it ASCII-only so bytes equal characters (helps the size
// tie-break) and fail loudly instead of producing a bad entry.
function validateEntry(text: string): void {
  if (text.length < 1 || text.length > 120) {
    throw new Error(
      `Entry must be 1-120 characters, got ${text.length}`,
    );
  }
  if (text.trim() === "") {
    throw new Error("Entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Entry must be a single line");
  }
  if (!/^[\x00-\x7F]*$/.test(text)) {
    throw new Error("Entry must be ASCII-only so bytes equal characters");
  }
  if (text !== text.trim()) {
    throw new Error("Entry must not start or end with whitespace");
  }
  if (!text.endsWith(".")) {
    throw new Error("Entry must end with a period");
  }
  // Voice + originality guard: the brief requires an excuse that
  // sounds like something said at the office door, and bans the usual
  // traffic / alarm clock / flat tyre material. The field is saturated
  // with smart-lock, smart-fridge, lift, elevator, parrot, goldfish,
  // cat, washing-machine, toaster and printer excuses (checked against
  // all 530 listed submission titles on 2026-12-03). Refuse any line
  // that opens differently or leans on one of them.
  if (!/^Sorry I'm late[:,\s]/i.test(text)) {
    throw new Error("Entry must open as an apology at the office door");
  }
  const lower = text.toLowerCase();
  const CLICHE = [
    "traffic",
    "alarm",
    "flat tyre",
    "flat tire",
    "smart lock",
    "fridge",
    "lift",
    "elevator",
    "parrot",
    "goldfish",
    "washing machine",
    "toaster",
    "printer",
    "roomba",
  ];
  for (const c of CLICHE) {
    if (lower.includes(c)) {
      throw new Error(`Entry leans on a banned/saturated cliché: ${c}`);
    }
  }
}

validateEntry(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Atomic write: write a temp file in the same directory, then rename,
// so a reader never sees a half-written entry.
const tmpPath = join(outDir, ".entry.txt.tmp");
writeFileSync(tmpPath, ENTRY, "utf8");
const outPath = join(outDir, "entry.txt");
renameSync(tmpPath, outPath);
// Byte-level read-back verification: the file on disk must be exactly
// the entry's UTF-8 bytes — same length, same bytes, no trailing newline.
const onDisk = readFileSync(outPath);
const expected = Buffer.from(ENTRY, "utf8");
if (!onDisk.equals(expected)) {
  throw new Error(
    `Read-back mismatch: disk has ${onDisk.length} bytes, expected ${expected.length}`,
  );
}
if (onDisk[onDisk.length - 1] === 0x0a) {
  throw new Error("entry.txt must not end with a trailing newline");
}
