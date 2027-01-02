/**
 * The way out when no tool matches: a link to the search of the whole site.
 * Shared by the /tools/ catalog, the command palette and the Tools menu. Pure:
 * the callers write the label as text (`textContent`), never as HTML. The
 * words stay in the browser until the visitor follows the link.
 */

/** `/search/` (already localized) + the typed words → `/search/?q=…`. */
export function siteSearchHref(searchPath: string, query: string): string {
  return `${searchPath}?q=${encodeURIComponent(query.trim())}`;
}

/** Fill `{query}` in the translated label. A function as the replacement, so a typed "$&" stays as typed. */
export function siteSearchLabel(template: string, query: string): string {
  return template.replace('{query}', () => query.trim());
}
