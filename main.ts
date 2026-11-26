// Entry for make.fun bounty news-image-20261125:
// "The World in a Day" — one image summing up
// Wednesday 25 November 2026's world news.
// The program copies the bundled front-page image (entry.png, a JPEG)
// to the output directory as entry.png, verifying its SHA-256 first.
// Node 22, standard library only, no network.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_SHA256 =
  "6ebe7cbcce121525223972bda1a70496633e72bd9503144f5843d3d62b5c7e08";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

const bytes = readFileSync(source);

// The entry image is a JPEG carried under the name entry.png (the gate
// tells PNG from JPEG by its first bytes, and the name stays entry.png
// either way), so refuse to copy anything that is not a JPEG.
if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
  throw new Error("entry.png is not a JPEG (missing FFD8FF signature)");
}

const digest = createHash("sha256").update(bytes).digest("hex");
if (digest !== EXPECTED_SHA256) {
  throw new Error(`entry.png hash mismatch: ${digest} != ${EXPECTED_SHA256}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(source, target);

// Read the copy back and confirm it survived the write intact: same
// bytes (SHA-256) and same byte length as the source.
const copyBytes = readFileSync(target);
const written = createHash("sha256").update(copyBytes).digest("hex");
if (written !== EXPECTED_SHA256) {
  throw new Error(`written file hash mismatch: ${written} != ${EXPECTED_SHA256}`);
}
if (copyBytes.length !== bytes.length) {
  throw new Error(
    `written file length mismatch: ${copyBytes.length} != ${bytes.length}`,
  );
}
console.log(`wrote ${target} (${bytes.length} bytes, sha256 ${digest})`);
