import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { getCollection, type CollectionEntry } from "astro:content";

// Le chiavi coincidono con i percorsi salvati da Pages CMS (vedi .pages.yml)
const files = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/gallery/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}"
);

const THUMB_SIZE = 600;
const FULL_SIZE = 2000;

export type Photo = { src: string; thumb: string };

/** Foto di una scheda, ridimensionate e senza metadati (EXIF, posizione). */
export async function getPhotos(
  entry: CollectionEntry<"gallery">
): Promise<Photo[]> {
  const photos = await Promise.all(
    (entry.data.images ?? []).map(async path => {
      const load = files[path];
      if (!load) {
        // eslint-disable-next-line no-console
        console.warn(`[foto] ${entry.id}: file non trovato: ${path}`);
        return null;
      }
      const { default: image } = await load();
      // Non leggere proprietà di `image` (width, src...): Astro pubblicherebbe
      // anche l'originale, con i suoi metadati. fit "inside" evita ingrandimenti.
      const [full, thumb] = await Promise.all([
        getImage({
          src: image,
          width: FULL_SIZE,
          fit: "inside",
          format: "webp",
          layout: "none",
        }),
        getImage({
          src: image,
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          fit: "cover",
          format: "webp",
          layout: "none",
        }),
      ]);
      return { src: full.src, thumb: thumb.src };
    })
  );
  return photos.filter(photo => photo !== null);
}

/** Tutte le schede, dalla più recente. */
export async function getSortedGallery() {
  const entries = await getCollection("gallery");
  return entries.sort(
    (a, b) => b.data.pubDatetime.getTime() - a.data.pubDatetime.getTime()
  );
}
