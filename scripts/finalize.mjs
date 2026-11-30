import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { render } from "../dist-ssr/entry-server.js";

await mkdir("dist/media", { recursive: true });

const hero = "public/leticia-1.png";
const profile = "public/leticia-2.png";
const rgb = await sharp("src/assets/leticia-hero-original.png").removeAlpha().png().toBuffer();
const { data: alpha, info: mask } = await sharp("src/assets/leticia-hero-alpha.png")
  .extractChannel(0)
  .raw()
  .toBuffer({ resolveWithObject: true });
const portrait = await sharp(rgb)
  .joinChannel(alpha, { raw: { width: mask.width, height: mask.height, channels: 1 } })
  .png()
  .toBuffer();

if ((await sharp(portrait).stats()).isOpaque) {
  throw new Error("A máscara do retrato precisa produzir transparência.");
}
const variants = [
  { name: "leticia-hero", height: 1096, widths: [480, 760, 1024] },
  { name: "leticia-hero-mobile", height: 674, widths: [480, 760] },
];

await Promise.all([
  ...variants.flatMap(({ name, height, widths }) =>
    widths.flatMap((width) => {
      const crop = { left: 0, top: 110, width: 1024, height };
      const image = sharp(portrait).extract(crop).resize(width);
      const path = "dist/media/" + name + "-" + width;
      return [
        image
          .clone()
          .avif({ quality: 54 })
          .toFile(path + ".avif"),
        image
          .clone()
          .webp({ quality: 81 })
          .toFile(path + ".webp"),
      ];
    }),
  ),
  ...[480, 800].map((width) =>
    sharp(profile)
      .resize(width)
      .webp({ quality: 80 })
      .toFile("dist/media/leticia-perfil-" + width + ".webp"),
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

for (const image of ["leticia-hero-mobile-480.avif", "leticia-hero-760.webp"]) {
  if (!(await sharp("dist/media/" + image).metadata()).hasAlpha) {
    throw new Error("O formato de saída precisa preservar a transparência do retrato.");
  }
}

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
