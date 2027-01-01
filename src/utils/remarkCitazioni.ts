/**
 * Trasforma le citazioni dei post in rimandi alle «Opere citate»:
 *   [@dewey1971, p. 12]   →  (Dewey 1971, p. 12)
 *   @dewey1971 [p. 12]    →  Dewey 1971, p. 12
 *   [-@dewey1971]         →  (1971)
 * Una chiave che non è in bibliografia lascia il testo com'è.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { Link, PhrasingContent, Root, Text } from "mdast";
import {
  citazioni,
  componiBibliografia,
  RIFERIMENTO,
  type Bibliografia,
} from "./opere";

const CARTELLA = "src/data/opere";

/** Per astro.config.ts, dove le collezioni non sono ancora disponibili */
export function leggiBibliografia(): Bibliografia {
  if (!existsSync(CARTELLA)) return {};
  return componiBibliografia(
    readdirSync(CARTELLA)
      .filter(f => f.endsWith(".json"))
      .map(f => ({
        nome: f.replace(/\.json$/, ""),
        dati: JSON.parse(readFileSync(`${CARTELLA}/${f}`, "utf8")),
      }))
  );
}

const testo = (value: string): Text => ({ type: "text", value });

// La bibliografia è un'opzione, e non un import, perché Astro conserva i post già
// composti: se cambia la configurazione li ricompone con i dati nuovi.
export default function remarkCitazioni({
  bibliografia,
}: {
  bibliografia: Bibliografia;
}) {
  const rimando = (chiave: string, value: string): Link => ({
    type: "link",
    url: `#rif-${chiave}`,
    children: [testo(value)],
  });

  function gruppo(contenuto: string): PhrasingContent[] | null {
    const voci = contenuto.split(";").map(x => RIFERIMENTO.exec(x.trim()));
    if (voci.some(v => !v || !Object.hasOwn(bibliografia, v[3]))) return null;
    return [
      testo("("),
      ...voci.flatMap((v, i) => {
        const [, prima, meno, chiave, dove] = v!;
        const o = bibliografia[chiave];
        return [
          testo((i ? "; " : "") + prima),
          rimando(chiave, meno ? o.anno : `${o.breve} ${o.anno}`),
          testo(dove ? `, ${dove}` : ""),
        ];
      }),
      testo(")"),
    ];
  }

  function componi(value: string, file: string): PhrasingContent[] | null {
    const pezzi: PhrasingContent[] = [];
    let da = 0;
    for (const m of value.matchAll(citazioni())) {
      const [tutto, fra, chiave, dove] = m;
      let nuovi: PhrasingContent[] | null = null;
      if (fra) {
        nuovi = gruppo(fra);
        if (!nuovi)
          // eslint-disable-next-line no-console
          console.warn(
            `[bibliografia] ${file}: ${tutto} non è in bibliografia`
          );
      } else if (Object.hasOwn(bibliografia, chiave)) {
        const o = bibliografia[chiave];
        nuovi = [
          rimando(chiave, `${o.breve} ${o.anno}`),
          testo(dove ? `, ${dove}` : ""),
        ];
      }
      if (!nuovi) continue;
      pezzi.push(testo(value.slice(da, m.index)), ...nuovi);
      da = m.index + tutto.length;
    }
    if (!da) return null;
    pezzi.push(testo(value.slice(da)));
    return pezzi.filter(p => p.type !== "text" || p.value);
  }

  return (tree: Root, file: { path?: string }) => {
    const nome = file.path?.split(/[\\/]/).pop() ?? "";
    const visita = (nodo: { type: string; children?: unknown[] }) => {
      // dentro un collegamento non può stare un altro collegamento
      if (!nodo.children || /^link/.test(nodo.type)) return;
      nodo.children = nodo.children.flatMap(figlio => {
        const f = figlio as Text;
        if (f.type === "text" && f.value.includes("@"))
          return componi(f.value, nome) ?? [f];
        visita(f as unknown as Parameters<typeof visita>[0]);
        return [f];
      });
    };
    visita(tree);
  };
}
