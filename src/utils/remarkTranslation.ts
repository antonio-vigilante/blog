/**
 * Divide il corpo di un post in due parti al segnaposto
 *   <!-- translation -->        (Markdown)
 *   {/* translation *\/}         (MDX)
 * La parte sopra è la lingua principale, quella sotto la traduzione.
 * Ciascuna viene avvolta in <div data-pane="primary|translation" lang="..">
 * e nel frontmatter viene impostato `hasTranslation: true`.
 */
import type { Root, RootContent } from "mdast";

const HTML_MARKER = /^<!--\s*translation\s*-->$/i;
const MDX_MARKER = /^\/\*\s*translation\s*\*\/$/i;

function isMarker(node: RootContent): boolean {
  if (node.type === "html") return HTML_MARKER.test(node.value.trim());
  const n = node as { type: string; value?: string };
  if (n.type === "mdxFlowExpression" && typeof n.value === "string") {
    return MDX_MARKER.test(n.value.trim());
  }
  return false;
}

function pane(name: "primary" | "translation", lang: string, children: RootContent[]) {
  return {
    type: "langPane",
    data: { hName: "div", hProperties: { dataPane: name, lang } },
    children,
  } as unknown as RootContent;
}

export default function remarkTranslation() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (tree: Root, file: any) => {
    const index = tree.children.findIndex(isMarker);
    if (index === -1) return;

    const frontmatter = file?.data?.astro?.frontmatter ?? {};
    const primaryLang = frontmatter.lang === "en" ? "en" : "it";
    const translationLang = primaryLang === "it" ? "en" : "it";

    tree.children = [
      pane("primary", primaryLang, tree.children.slice(0, index)),
      pane("translation", translationLang, tree.children.slice(index + 1)),
    ];

    if (file?.data?.astro?.frontmatter) {
      file.data.astro.frontmatter.hasTranslation = true;
    }
  };
}
