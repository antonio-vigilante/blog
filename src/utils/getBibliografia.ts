import { getCollection, type CollectionEntry } from "astro:content";
import { chiaviCitate, componiBibliografia } from "./opere";

const componi = async () =>
  componiBibliografia(
    (await getCollection("opere")).map(({ id, data }) => ({
      nome: id,
      dati: data,
    }))
  );

// Alla costruzione del sito basta comporla una volta per tutti i post
let pronta: ReturnType<typeof componi> | undefined;
export const getBibliografia = () =>
  import.meta.env.PROD ? (pronta ??= componi()) : componi();

/** Le opere di un post: quelle citate nel testo e quelle scelte nel campo «Opere citate» */
export function opereDelPost(
  post: CollectionEntry<"blog">,
  bibliografia: Awaited<ReturnType<typeof getBibliografia>>
) {
  const chiavi = chiaviCitate(post.body ?? "", bibliografia);
  for (const k of post.data.opere ?? []) chiavi.add(k);
  return Object.values(bibliografia).filter(o => chiavi.has(o.chiave));
}
