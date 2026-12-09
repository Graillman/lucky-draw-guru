// Links that open the home wheel already filled with a list from a guide.
// The list travels after the "#" of the address (#entries=…&title=…), a part
// browsers never send to a server: nothing is stored anywhere. The home page
// reads it (src/hooks/useShareableURL.ts, readShareURLConfig). The leading
// underscore keeps Astro from building this file as a route.

/** "/#entries=A,B,C&title=…": the home wheel with these entries. */
export function wheelLink(entries: string[], title?: string): string {
  for (const e of entries) {
    // Entries are separated by commas in the link: one inside an entry would split it.
    if (e.includes(',')) throw new Error(`wheelLink: no comma inside an entry ("${e}")`);
  }
  const params = new URLSearchParams();
  params.set('entries', entries.map((e) => e.trim()).filter(Boolean).join(','));
  if (title) params.set('title', title);
  return `/#${params.toString()}`;
}
