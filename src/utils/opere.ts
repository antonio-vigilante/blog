// Bibliografia: compone le voci secondo l'uso italiano (titolo in corsivo,
// editore, città anno) e riconosce le citazioni nei post.
// Lo usa anche astro.config.ts: niente import da "astro:content" né alias "@/".

/** Un file di src/data/opere, come lo scrive Pages CMS: i campi vuoti possono essere null */
export interface DatiOpera {
  chiave?: string | null;
  tipo?: string | null;
  autori?: (string | null | undefined)[] | null;
  curatori?: (string | null | undefined)[] | null;
  traduttori?: (string | null | undefined)[] | null;
  titolo?: string | null;
  contenitore?: string | null;
  numero?: string | number | null;
  editore?: string | null;
  citta?: string | null;
  anno?: string | number | null;
  originale?: string | number | null;
  pagine?: string | number | null;
  url?: string | null;
  nota?: string | null;
}

export interface Opera {
  chiave: string;
  /** Per le citazioni nel testo: «Dewey», «Aubert e Haroche», «Rossi et al.» */
  breve: string;
  /** Con la lettera, se lo stesso autore ha più opere nello stesso anno: 1971a */
  anno: string;
  /** Voce completa, in HTML */
  html: string;
}

export type Bibliografia = Record<string, Opera>;

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!
  );
const testo = (v: unknown) => (v == null ? "" : String(v).trim());

/** «Dewey, John» ha cognome e nome; senza virgola («Scuola di Barbiana») resta intero */
const persone = (v?: DatiOpera["autori"]) =>
  (v ?? [])
    .map(testo)
    .filter(Boolean)
    .map(p => {
      const [cognome, ...nome] = p.split(",");
      return { cognome: cognome.trim(), nome: nome.join(" ").trim() };
    });
type Persona = ReturnType<typeof persone>[number];

const iniziali = (nome: string) =>
  nome
    .split(/\s+/)
    .map(x =>
      x
        .split("-")
        .filter(Boolean)
        .map(y => (y.endsWith(".") ? y : `${y[0]}.`))
        .join("-")
    )
    .join(" ");
const elenca = (a: string[]) =>
  a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} e ${a.at(-1)}`;
const cognomePrima = (p: Persona) =>
  esc(p.nome ? `${p.cognome} ${iniziali(p.nome)}` : p.cognome);
const nomePrima = (p: Persona) =>
  esc(p.nome ? `${iniziali(p.nome)} ${p.cognome}` : p.cognome);

function componi(d: DatiOpera, anno: string) {
  const t = (k: keyof DatiOpera) => esc(testo(d[k]));
  const corsivo = (s: string) => `<cite>${s}</cite>`;
  const autori = persone(d.autori);
  const curatori = persone(d.curatori);
  const traduttori = persone(d.traduttori);
  const pezzi: string[] = [];

  if (autori.length) pezzi.push(autori.map(cognomePrima).join(", "));
  else if (curatori.length && d.tipo !== "capitolo")
    pezzi.push(`${curatori.map(cognomePrima).join(", ")} (a cura di)`);
  pezzi.push(corsivo(t("titolo")));

  const curatela =
    autori.length && curatori.length
      ? `a cura di ${elenca(curatori.map(nomePrima))}`
      : "";
  const cittaAnno = [t("citta"), esc(anno)].filter(Boolean).join(" ");

  if (d.tipo === "articolo") {
    if (t("contenitore")) pezzi.push(`in «${t("contenitore")}»`);
    pezzi.push(t("numero"), esc(anno));
  } else {
    if (d.tipo === "capitolo" && t("contenitore"))
      pezzi.push(
        `in ${curatori.length ? `${elenca(curatori.map(nomePrima))} (a cura di), ` : ""}${corsivo(t("contenitore"))}`
      );
    else pezzi.push(curatela);
    if (traduttori.length)
      pezzi.push(`trad. di ${elenca(traduttori.map(nomePrima))}`);
    pezzi.push(t("numero"), t("editore"), cittaAnno);
  }
  const pagine = t("pagine");
  if (pagine)
    pezzi.push(
      `${/[–-]/.test(pagine) ? "pp." : "p."} ${pagine.replace(/-/g, "–")}`
    );

  let s = pezzi.filter(Boolean).join(", ");
  if (t("originale")) s += ` (ed. or. ${t("originale")})`;
  if (!s.endsWith(".")) s += ".";
  if (t("nota")) s += ` ${t("nota").replace(/\.$/, "")}.`;
  const url = testo(d.url);
  if (/^https?:\/\//.test(url)) {
    const nome = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    s += ` <a href="${esc(url)}">${esc(nome)}</a>`;
  }
  return s;
}

/** Dai file delle opere alla bibliografia, in ordine alfabetico */
export function componiBibliografia(
  file: { nome: string; dati: DatiOpera }[]
): Bibliografia {
  const voci = file.map(({ nome, dati }) => {
    const autori = persone(dati.autori);
    const curatori = dati.tipo === "capitolo" ? [] : persone(dati.curatori);
    const chi = (autori.length ? autori : curatori).map(p => p.cognome);
    const titolo = testo(dati.titolo);
    return {
      chiave: testo(dati.chiave) || nome,
      dati,
      breve: chi.length > 2 ? `${chi[0]} et al.` : elenca(chi) || titolo,
      anno: testo(dati.anno) || "s.d.",
      ordine: `${chi.join(" ") || titolo} ${testo(dati.anno)} ${titolo}`,
    };
  });
  voci.sort((a, b) =>
    a.ordine.localeCompare(b.ordine, "it", { sensitivity: "base" })
  );

  const gruppi = new Map<string, typeof voci>();
  for (const v of voci) {
    const k = `${v.breve} ${v.anno}`;
    gruppi.set(k, [...(gruppi.get(k) ?? []), v]);
  }
  for (const g of gruppi.values())
    if (g.length > 1 && g[0].anno !== "s.d.")
      g.forEach((v, i) => (v.anno += String.fromCharCode(97 + i)));

  return Object.fromEntries(
    voci.map(({ chiave, dati, breve, anno }) => [
      chiave,
      { chiave, breve, anno, html: componi(dati, anno) },
    ])
  );
}

const CHIAVE = "[a-z0-9]+(?:-[a-z0-9]+)*";
/**
 * Le due forme di citazione, come in Oto:
 *   [@dewey1971, p. 12]   →  (Dewey 1971, p. 12)
 *   @dewey1971 [p. 12]    →  Dewey 1971, p. 12
 */
export const citazioni = () =>
  new RegExp(
    `\\[([^\\[\\]]*@${CHIAVE}[^\\[\\]]*)\\]|(?<![\\p{L}\\d_/.@])@(${CHIAVE})(?![\\p{L}\\d_@])(?:\\s*\\[([^\\[\\]@]+)\\])?`,
    "gu"
  );
/** Un riferimento fra parentesi quadre: «vedi @dewey1971, p. 12», «-@dewey1971» */
export const RIFERIMENTO = new RegExp(
  `^(.*?)(-?)(?<![\\p{L}\\d_/.@])@(${CHIAVE})(?:\\s*,\\s*(.+))?$`,
  "u"
);

/** Le chiavi citate nel testo di un post che esistono in bibliografia */
export function chiaviCitate(corpo: string, bibliografia: Bibliografia) {
  const chiavi = new Set<string>();
  // le parentesi possono arrivare precedute da una barra dall'editor visuale
  for (const m of corpo.replace(/\\([[\]])/g, "$1").matchAll(citazioni())) {
    const trovate = m[1]
      ? m[1].split(";").map(x => RIFERIMENTO.exec(x.trim())?.[3])
      : [m[2]];
    for (const k of trovate)
      if (k && Object.hasOwn(bibliografia, k)) chiavi.add(k);
  }
  return chiavi;
}
