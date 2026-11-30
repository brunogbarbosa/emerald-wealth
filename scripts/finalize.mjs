import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { render } from "../dist-ssr/entry-server.js";

await mkdir("dist/media", { recursive: true });

const hero = "public/leticia-2.png";
const about = "public/leticia-1.png";

await Promise.all([
  ...[480, 760, 1066].flatMap((width) => [
    sharp(hero)
      .resize(width)
      .avif({ quality: 54 })
      .toFile("dist/media/leticia-hero-" + width + ".avif"),
    sharp(hero)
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
    .extract({ left: 340, top: 146, width: 440, height: 440 })
    .resize(96)
    .png()
    .toFile("dist/media/icon.png"),
  sharp(hero)
    .extract({ left: 340, top: 146, width: 440, height: 440 })
    .resize(180)
    .png()
    .toFile("dist/media/apple-touch-icon.png"),
]);

async function textLayer(value, font, color, left, top) {
  const input = await sharp({
    text: {
      text: '<span foreground="' + color + '">' + value + "</span>",
      font,
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer();
  return { input, left, top };
}

const sharePortrait = await sharp(hero)
  .resize(470, 550, { fit: "cover", position: sharp.strategy.attention })
  .jpeg({ quality: 85 })
  .toBuffer();
const shareLayers = await Promise.all([
  textLayer("LETÍCIA CRISTINA", "sans bold 20", "#f7f5ed", 48, 48),
  textLayer("InvestSmart · XP Investimentos", "sans bold 20", "#f7f5ed", 48, 82),
  textLayer("ASSESSORIA DE INVESTIMENTOS", "sans bold 17", "#d9eeab", 48, 208),
  textLayer("Seus investimentos", "serif 60", "#f7f5ed", 46, 252),
  textLayer("precisam de um plano.", "serif italic 51", "#d9eeab", 46, 325),
  textLayer("Conversa inicial sem compromisso", "sans 25", "#c1cfc3", 49, 477),
]);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0e1c16" } })
  .composite([...shareLayers, { input: sharePortrait, left: 690, top: 40 }])
  .jpeg({ quality: 86 })
  .toFile("dist/media/og.jpg");

const template = await readFile("dist/index.html", "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker))
  throw new Error("Não foi encontrado o elemento raiz para pré-renderização.");
await writeFile(
  "dist/index.html",
  template.replace(marker, () => '<div id="root">' + render() + "</div>"),
);
