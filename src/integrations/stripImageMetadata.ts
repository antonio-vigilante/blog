import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import sharp from "sharp";

const BATCH = 4;

/**
 * Toglie EXIF (posizione GPS compresa), XMP e IPTC dalle immagini di
 * public/images. Lavora sulla copia in dist: gli originali restano intatti.
 */
export default function stripImageMetadata(): AstroIntegration {
  return {
    name: "strip-image-metadata",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(new URL("images/", dir));
        const files = (await readdir(root, { recursive: true })).filter(file =>
          /\.(jpe?g|png|webp)$/i.test(file)
        );
        let cleaned = 0;

        const clean = async (file: string) => {
          const input = await readFile(root + file);
          const { exif, xmp, iptc, format } = await sharp(input).metadata();
          if (!exif && !xmp && !iptc) return;

          // rotate() applica l'orientamento EXIF, che altrimenti andrebbe perso
          const image = sharp(input).rotate().keepIccProfile();
          if (format === "jpeg") image.jpeg({ quality: 90 });
          if (format === "webp") image.webp({ quality: 90 });
          await writeFile(root + file, await image.toBuffer());
          cleaned++;
        };

        for (let i = 0; i < files.length; i += BATCH) {
          await Promise.all(files.slice(i, i + BATCH).map(clean));
        }
        logger.info(`Metadati tolti da ${cleaned} immagini su ${files.length}`);
      },
    },
  };
}
