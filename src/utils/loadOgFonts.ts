import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const FILES = resolve("node_modules/@fontsource/inter/files");

type OgFont = {
  name: string;
  data: Buffer;
  weight: 400 | 700;
  style: "normal";
};

async function readFonts(): Promise<OgFont[]> {
  const variants = [
    { name: "Inter", subset: "latin" },
    // Usato da satori per i caratteri che mancano nel primo (ž, ă...)
    { name: "Inter Ext", subset: "latin-ext" },
  ].flatMap(font => ([400, 700] as const).map(weight => ({ ...font, weight })));

  return Promise.all(
    variants.map(async ({ name, subset, weight }) => ({
      name,
      data: await readFile(`${FILES}/inter-${subset}-${weight}-normal.woff`),
      weight,
      style: "normal" as const,
    }))
  );
}

let fonts: Promise<OgFont[]> | undefined;

/** Inter, il font dei titoli del sito, per le OG image. Letto una volta sola. */
export default function loadOgFonts() {
  return (fonts ??= readFonts());
}
