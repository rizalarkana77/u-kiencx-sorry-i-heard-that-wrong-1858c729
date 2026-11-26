// Entry for the make.fun competition "Sorry, I Heard That Wrong".
// Writes the entry line to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback "out"),
// with no trailing newline, then verifies the written bytes by reading them
// back and printing their sha256.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LENGTH = 140;

function entryLine(): string {
  return "Sorry — I heard 'remind me to feed the fish' as 'remind me to free the fish.' Done. They have seen the ocean now. They refuse to discuss it.";
}

function validateLine(line: string): void {
  if (line.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (line.length > MAX_LENGTH) {
    throw new Error(`entry line is ${line.length} chars, limit is ${MAX_LENGTH}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  if (!line.startsWith("Sorry")) {
    throw new Error("entry line must open with the speaker's apology");
  }
}

function main(): void {
  const line = entryLine();
  validateLine(line);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");

  const bytes = Buffer.from(line, "utf8");
  writeFileSync(outPath, bytes);

  const written = readFileSync(outPath);
  if (!written.equals(bytes)) {
    throw new Error("read-back verification failed: written bytes differ");
  }

  const sha256 = createHash("sha256").update(written).digest("hex");
  console.log(`wrote ${outPath} (${written.length} bytes)`);
  console.log(`sha256: ${sha256}`);
}

main();
