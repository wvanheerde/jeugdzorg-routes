/**
 * "Wat helpt vaak" in Mijn overzicht (persona-test 07-11): de vetgedrukte begins van de punten onder `## Wat helpt vaak` op de
 * situatiepagina, als korte lijst. Zo staat de inhoud op één plek (de situatie) en verwijst het overzicht ernaar.
 */
export const watHelptVaak = (body: string | undefined) => {
  const deel = body?.match(/^## Wat helpt vaak\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? '';
  return Array.from(deel.matchAll(/^- \*\*(.+?)\*\*/gm), (m) =>
    m[1]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[.,:;]$/, '')
      .trim(),
  );
};

/** Titel midden in een zin: "Slaapproblemen" → "slaapproblemen"; een afkorting ("ADHD en ADD") blijft zoals hij is. */
export const inZin = (t: string) => (/^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
