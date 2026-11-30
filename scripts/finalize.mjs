import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { render } from "../dist-ssr/entry-server.js";

await mkdir("dist/media", { recursive: true });

const hero = "public/leticia-1.png";
const about = "public/leticia-2.png";
const portrait = await sharp("src/assets/leticia-hero-original.png")
  .removeAlpha()
  .joinChannel("src/assets/leticia-hero-alpha.png")
  .png()
  .toBuffer();
const heroCrop = { left: 0, top: 110, width: 1024, height: 1096 };

await Promise.all([
  ...[480, 760, 1024].flatMap((width) => [
    sharp(portrait)
      .extract(heroCrop)
      .resize(width)
      .avif({ quality: 54 })
      .toFile("dist/media/leticia-hero-" + width + ".avif"),
    sharp(portrait)
      .extract(heroCrop)
      .resize(width)
      .webp({ quality: 81 })
      .toFile("dist/media/leticia-hero-" + width + ".webp"),
  ]),
  ...[480, 800].map((width) =>
    sharp(about)
      .resize(width)
      .webp({ quality: 80 })
      .toFile("dist/media/leticia-assessora-" + width + ".webp"),
  ),
  ...[1, 2, 3].map((index) =>
    sharp("src/assets/wa-" + index + ".png")
      .resize(644)
      .webp({ quality: 85 })
      .toFile("dist/media/wa-" + index + ".webp"),
  ),
  sharp(hero)
    .extract({ left: 246, top: 136, width: 440, height: 440 })
    .resize(96)
    .png()
    .toFile("dist/media/icon.png"),
  sharp(hero)
    .extract({ left: 246, top: 136, width: 440, height: 440 })
    .resize(180)
    .png()
    .toFile("dist/media/apple-touch-icon.png"),
]);

await sharp("public/og-image.png.png")
  .resize(1200, 630)
  .jpeg({ quality: 87 })
  .toFile("dist/media/og.jpg");

const fontFiles = await readdir("dist/assets");
const fontPreloads = fontFiles
  .filter((file) => /^(syne|inter)-latin-wght-normal-.*\.woff2$/.test(file))
  .map(
    (file) =>
      '<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' + file + '">',
  )
  .join("\n    ");

const template = await readFile("dist/index.html", "utf8");
const withFonts = template.replace("</title>", () => "</title>\n    " + fontPreloads);
const marker = '<div id="root"></div>';
if (!template.includes(marker))
  throw new Error("Não foi encontrado o elemento raiz para pré-renderização.");
await writeFile(
  "dist/index.html",
  withFonts.replace(marker, () => '<div id="root">' + render() + "</div>"),
);
