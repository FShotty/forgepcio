import sharp from "sharp";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const sourcePng = resolve(root, "public/brand/app-icon-source.png");

const sizes = [
  { name: "icon-192x192.png", size: 192 },
  { name: "icon-512x512.png", size: 512 },
  { name: "apple-touch-icon.png", size: 180 },
];

if (existsSync(sourcePng)) {
  for (const { name, size } of sizes) {
    await sharp(sourcePng)
      .resize(size, size, { fit: "cover", position: "centre" })
      .png()
      .toFile(resolve(root, "public/icons", name));
    console.log(`Created ${name} (${size}x${size}) from app-icon-source.png`);
  }
} else {
  const svg = readFileSync(resolve(root, "public/brand/logo.svg"));
  for (const { name, size } of sizes) {
    const padding = Math.round(size * 0.1);
    const inner = size - padding * 2;

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 18, g: 21, b: 23, alpha: 1 },
      },
    })
      .composite([
        {
          input: await sharp(svg)
            .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer(),
          top: padding,
          left: padding,
        },
      ])
      .png()
      .toFile(resolve(root, "public/icons", name));

    console.log(`Created ${name} (${size}x${size}) from logo.svg`);
  }
}
