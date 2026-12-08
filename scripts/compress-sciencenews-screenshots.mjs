import { readdir, readFile, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const screenshotRoot = path.resolve("docs/design-references/sciencenews");

async function findScreenshots(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory()
      ? findScreenshots(entryPath)
      : [entryPath];
  }));
  return files.flat();
}

async function compressScreenshot(file) {
  const buffer = await readFile(file);
  const metadata = await sharp(buffer).metadata();
  if (metadata.format === "webp") return false;
  let pipeline = sharp(buffer);
  if ((metadata.height ?? 0) > 16_383) {
    const scale = 16_380 / metadata.height;
    pipeline = pipeline.resize({
      width: Math.max(1, Math.round((metadata.width ?? 1) * scale)),
      height: 16_380,
      fit: "fill",
    });
  }
  const compressed = await pipeline
    .webp({ quality: 86, effort: 6, smartSubsample: true })
    .toBuffer();
  const temporaryPath = `${file}.webp.tmp`;
  await sharp(compressed).toFile(temporaryPath);
  await rm(file);
  await rename(temporaryPath, file);
  return true;
}

const files = (await findScreenshots(screenshotRoot))
  .filter((file) => /\.(png|jpe?g)$/i.test(file));
const beforeBytes = (await Promise.all(files.map(async (file) => (await stat(file)).size)))
  .reduce((total, size) => total + size, 0);

let compressedFiles = 0;
for (const file of files) {
  if (await compressScreenshot(file)) compressedFiles += 1;
}

const afterBytes = (await Promise.all(files.map(async (file) => (await stat(file)).size)))
  .reduce((total, size) => total + size, 0);
console.log(JSON.stringify({
  files: files.length,
  compressedFiles,
  currentMB: Number((afterBytes / 1_048_576).toFixed(2)),
  savedMB: Number(((beforeBytes - afterBytes) / 1_048_576).toFixed(2)),
}, null, 2));
