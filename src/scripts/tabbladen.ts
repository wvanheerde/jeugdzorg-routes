/**
 * Tabbladen (components/Tabbladen.astro op de gemeente- en situatiepagina; tabbladenVoor() in Mijn overzicht): per rij staat steeds
 * één blok in beeld, eerst het eerste; een ander tabblad wisselt, uitzetten kan niet. Zonder script en op papier staan alle blokken
 * onder elkaar (styles/stappen.css, styles/afdrukken.css). Een link naar een blok (#ingang-spoed) of naar iets daarin opent dat
 * tabblad en scrolt ernaartoe.
 */

/** Klik en pijltjestoetsen op een rij tabbladen; kies() zet één tabblad aan en verbergt de andere blokken. */
const werkRij = (tabs: HTMLButtonElement[], opKies?: (t: HTMLButtonElement) => void) => {
  const kies = (gekozen: HTMLButtonElement) => {
    tabs.forEach((t) => {
      const aan = t === gekozen;
      t.setAttribute('aria-selected', String(aan));
      t.tabIndex = aan ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)?.classList.toggle('tab-uit', !aan);
    });
    opKies?.(gekozen);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => kies(t));
    // Pijltjestoetsen (en Home/End) gaan naar het vorige of volgende tabblad, zoals bij tabbladen gebruikelijk.
    t.addEventListener('keydown', (e) => {
      const naar = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 } as Record<string, number>)[e.key];
      if (naar === undefined) return;
      e.preventDefault();
      const doel = tabs[(naar + tabs.length) % tabs.length];
      kies(doel);
      doel.focus();
    });
  });
  return kies;
};

const rijen = Array.from(document.querySelectorAll<HTMLElement>('[data-tabbladen]')).map((rij) => {
  const tabs = Array.from(rij.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const kies = werkRij(tabs);
  kies(tabs[0]);
  rij.hidden = false;
  return { rij, tabs, kies };
});

let teller = 0;
/**
 * Tabbladen voor blokken die een script toont of verbergt (Mijn overzicht): na elke keer tekenen opnieuw aanroepen. Alleen
 * zichtbare blokken krijgen een tabblad; bij minder dan twee geen tabbladen. De naam staat in data-tab-naam (bij een dubbele naam
 * data-tab-naam-lang). Het gekozen tabblad blijft gekozen zolang het blok zichtbaar blijft.
 */
export const tabbladenVoor = (houder: HTMLElement, blokken: HTMLElement[], naam: string) => {
  let rij = houder.querySelector<HTMLElement>(':scope > [data-tabbladen-script]');
  const zichtbaar = blokken.filter((b) => !b.hidden);
  blokken.forEach((b) => {
    b.classList.remove('tab-uit');
    b.removeAttribute('data-tabpaneel');
    b.removeAttribute('role');
    b.removeAttribute('aria-labelledby');
  });
  if (zichtbaar.length < 2) {
    rij?.remove();
    return;
  }
  if (!rij) {
    rij = document.createElement('div');
    rij.className = 'tabbladen';
    rij.setAttribute('role', 'tablist');
    rij.setAttribute('aria-label', naam);
    rij.dataset.tabbladenScript = '';
  }
  houder.insertBefore(rij, blokken.find((b) => b.parentElement === houder) ?? zichtbaar[0]);
  const namen = zichtbaar.map((b) => b.dataset.tabNaam ?? '');
  const tabs = zichtbaar.map((b, i) => {
    b.id ||= `tabblok-${++teller}`;
    b.dataset.tabpaneel = '';
    b.setAttribute('role', 'tabpanel');
    b.setAttribute('aria-labelledby', `tab-${b.id}`);
    const t = document.createElement('button');
    t.type = 'button';
    t.setAttribute('role', 'tab');
    t.id = `tab-${b.id}`;
    t.setAttribute('aria-controls', b.id);
    t.textContent = namen.indexOf(namen[i]) !== i || namen.lastIndexOf(namen[i]) !== i ? (b.dataset.tabNaamLang ?? namen[i]) : namen[i];
    return t;
  });
  rij.replaceChildren(...tabs);
  const kies = werkRij(tabs, (t) => (rij!.dataset.gekozen = t.getAttribute('aria-controls')!));
  kies(tabs.find((t) => t.getAttribute('aria-controls') === rij!.dataset.gekozen) ?? tabs[0]);
};

/** Ligt het doel van een link in een blok achter een tabblad, open dan dat tabblad en scrol ernaartoe. */
const naarDoel = (hash: string) => {
  const doel = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  const paneel = doel?.closest<HTMLElement>('[data-tabpaneel]');
  if (!doel || !paneel) return false;
  for (const { rij, tabs, kies } of rijen) {
    const tab = tabs.find((t) => t.getAttribute('aria-controls') === paneel.id);
    if (!tab) continue;
    kies(tab);
    (doel === paneel ? rij : doel).scrollIntoView({ behavior: 'instant' });
    return true;
  }
  return false;
};
// Bij een klik zelf afhandelen: staat dezelfde hash al in de url, dan komt er geen hashchange.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const href = a?.getAttribute('href');
  if (href && naarDoel(href)) {
    e.preventDefault();
    history.replaceState(null, '', href);
  }
});
naarDoel(location.hash);
