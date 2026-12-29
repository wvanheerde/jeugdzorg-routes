/** Een tabblad: id van het blok dat het opent, de korte naam op het tabblad, eventueel een klasse (zoals spoed) en een aantal erachter. */
export type Tabblad = { id: string; naam: string; klasse?: string; aantal?: number };

/** Attributen voor het blok achter een tabblad (components/Tabbladen.astro). Zijn er geen tabbladen (maar één blok), dan alleen het id. */
export const tabpaneel = (id: string, metTabs: boolean) =>
  metTabs ? { id, role: 'tabpanel' as const, 'aria-labelledby': `tab-${id}`, 'data-tabpaneel': '' } : { id };

const ontsnap = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, e: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[e] ?? "'");
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Gerenderde markdown in blokken achter tabbladen (Landelijk: `tabbladen` in de frontmatter, kop → naam van het tabblad). Elk stuk
 * vanaf een `##`-kop wordt een blok; koppen na elkaar met dezelfde naam delen een blok ("Meer rechten"). Wat vóór de eerste `##`
 * staat, blijft erboven (voor). Een `##`-kop zonder naam laat het bouwen stoppen.
 */
export const blokkenPerKop = (html: string, namen: Record<string, string>, voorvoegsel: string) => {
  const begin = html.search(/<h2[\s>]/);
  const blokken: (Tabblad & { html: string })[] = [];
  if (begin < 0) return { voor: html, blokken };
  for (const stuk of html.slice(begin).split(/(?=<h2[\s>])/)) {
    const kop = ontsnap(stuk.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)![1]).trim();
    const naam = namen[kop];
    if (!naam) throw new Error(`${voorvoegsel}: de kop "${kop}" heeft geen tabblad in de frontmatter (tabbladen).`);
    const vorig = blokken.at(-1);
    if (vorig?.naam === naam) vorig.html += stuk;
    else blokken.push({ id: `${voorvoegsel}-${slug(naam)}`, naam, html: stuk });
  }
  return { voor: html.slice(0, begin), blokken };
};
