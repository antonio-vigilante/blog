export type Lang = "it" | "en";

export const LANG_NAMES: Record<Lang, string> = {
  it: "Italiano",
  en: "English",
};

export const otherLang = (lang: Lang): Lang => (lang === "it" ? "en" : "it");

/** Etichette dell'interfaccia nelle pagine dei post. */
export const UI = {
  it: {
    updated: "Aggiornato:",
    prevPost: "Post precedente",
    nextPost: "Post seguente",
    relatedPosts: "Post correlati",
    backToTop: "Torna all'inizio.",
    share: "Diffondi il verbo! (Se sei su X, arrangiati.)",
    comment: "Hai un commento?",
    writeMe: "Scrivimi",
    chooseLang: "Lingua",
    worksCited: "Opere citate",
  },
  en: {
    updated: "Updated:",
    prevPost: "Previous post",
    nextPost: "Next post",
    relatedPosts: "Related posts",
    backToTop: "Back to top.",
    share: "Spread the word! (If you're on X, you're on your own.)",
    comment: "Any comments?",
    writeMe: "Write to me",
    chooseLang: "Language",
    worksCited: "Works cited",
  },
} as const;

export type UIKey = keyof (typeof UI)["it"];

/** Formato data per lingua (dayjs). */
export const DATE_FORMAT: Record<Lang, string> = {
  it: "D MMMM YYYY",
  en: "MMMM D, YYYY",
};
