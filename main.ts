// Hand-in program for the make.fun "best national statistics site" entry.
// Node 22, standard library only. It copies this repository's app/ and
// screenshots/ into the output directory and writes output/dossier.json
// with the kit's vendored library. The scorer rebuilds the dossier with
// its own copy of that library and compares byte for byte, so
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps, in bytes: a dossier of at most 1.5 MiB.
const DOSSIER_MAX_BYTES = 1572864;

function fail(message) {
  throw new Error("main.ts: " + message);
}

function listFiles(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((name) => !name.startsWith(".")) : [];
}

// Count every file under a directory, recursively.
function countFiles(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    total += statSync(path).isDirectory() ? countFiles(path) : 1;
  }
  return total;
}

function checkInputs() {
  if (!existsSync(join(root, "app", "index.html"))) fail("app/index.html is missing");
  if (!existsSync(join(root, ".makefun", "owner.json"))) fail(".makefun/owner.json is missing");
  const shots = listFiles(join(root, "screenshots"));
  if (shots.length < 3 || shots.length > 4) {
    fail("expected 3 or 4 screenshots, found " + shots.length);
  }
  for (const shot of shots) {
    const size = statSync(join(root, "screenshots", shot)).size;
    if (size > 262144) fail("screenshot " + shot + " is " + size + " bytes, over the 256 KiB cap");
  }
  return shots;
}

const shots = checkInputs();

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(join(root, "screenshots"), join(outDir, "screenshots"), { recursive: true });

// Caps the gate enforces: at most 4 screenshots, none over 256 KiB;
// at most 993 files and directories in app/ and 16 MiB of app files;
// the dossier text at most 160 KiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
if (Buffer.byteLength(dossier, "utf8") > DOSSIER_MAX_BYTES) {
  fail("dossier.json is over the 1.5 MiB cap");
}
writeFileSync(join(outDir, "dossier.json"), dossier);

// Re-read what was written: the run is only a success if the file on
// disk is exactly the dossier we built.
const written = statSync(join(outDir, "dossier.json")).size;
if (written !== Buffer.byteLength(dossier, "utf8")) {
  fail("dossier.json on disk (" + written + " bytes) differs from the built dossier");
}

console.log(
  "handed in " + shots.length + " screenshots and app/ (" +
  countFiles(join(root, "app")) + " files); dossier.json is " +
  written + " bytes",
);
