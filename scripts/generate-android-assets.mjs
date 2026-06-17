import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sourceIcon = path.join(root, "public", "icons", "app-icon.svg");
const maskableSourceIcon = path.join(root, "public", "icons", "maskable-icon.svg");
const resRoot = path.join(root, "android", "app", "src", "main", "res");

const legacyIcons = [
  ["mipmap-mdpi", 48],
  ["mipmap-hdpi", 72],
  ["mipmap-xhdpi", 96],
  ["mipmap-xxhdpi", 144],
  ["mipmap-xxxhdpi", 192],
];

const foregroundIcons = [
  ["mipmap-mdpi", 108],
  ["mipmap-hdpi", 162],
  ["mipmap-xhdpi", 216],
  ["mipmap-xxhdpi", 324],
  ["mipmap-xxxhdpi", 432],
];

const splashTargets = [
  ["drawable", 480, 480],
  ["drawable-land-mdpi", 800, 480],
  ["drawable-land-hdpi", 1200, 720],
  ["drawable-land-xhdpi", 1600, 960],
  ["drawable-land-xxhdpi", 2400, 1440],
  ["drawable-land-xxxhdpi", 3200, 1920],
  ["drawable-port-mdpi", 480, 800],
  ["drawable-port-hdpi", 720, 1200],
  ["drawable-port-xhdpi", 960, 1600],
  ["drawable-port-xxhdpi", 1440, 2400],
  ["drawable-port-xxxhdpi", 1920, 3200],
];

const webIcons = [
  [sourceIcon, path.join(root, "public", "icons", "icon-192.png"), 192],
  [sourceIcon, path.join(root, "public", "icons", "icon-512.png"), 512],
  [maskableSourceIcon, path.join(root, "public", "icons", "maskable-512.png"), 512],
];

async function writePng(directory, fileName, size) {
  const outputDirectory = path.join(resRoot, directory);
  await mkdir(outputDirectory, { recursive: true });
  await sharp(sourceIcon).resize(size, size).png().toFile(path.join(outputDirectory, fileName));
}

async function writeWebIcon(source, outputPath, size) {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(source).resize(size, size).png().toFile(outputPath);
}

await Promise.all(
  legacyIcons.flatMap(([directory, size]) => [
    writePng(directory, "ic_launcher.png", size),
    writePng(directory, "ic_launcher_round.png", size),
  ]),
);

await Promise.all(
  foregroundIcons.map(([directory, size]) =>
    writePng(directory, "ic_launcher_foreground.png", size),
  ),
);

await Promise.all(
  splashTargets.map(async ([directory, width, height]) => {
    const outputDirectory = path.join(resRoot, directory);
    const logoSize = Math.round(Math.min(width, height) * 0.42);
    const logo = await sharp(sourceIcon).resize(logoSize, logoSize).png().toBuffer();

    await mkdir(outputDirectory, { recursive: true });
    await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: "#5b1020",
      },
    })
      .composite([{ input: logo, gravity: "center" }])
      .png()
      .toFile(path.join(outputDirectory, "splash.png"));
  }),
);

await Promise.all(
  webIcons.map(([source, outputPath, size]) => writeWebIcon(source, outputPath, size)),
);
