/**
 * Lokale steun op de gemeentepagina, tabblad "Bij een situatie": de keuzelijst toont één groep tegelijk. Koos de ouder eerder een
 * situatie (voorpagina, Mijn overzicht) waar hier steun bij is, dan staat die al gekozen en opent dit tabblad meteen. Zonder script
 * en op papier staan alle groepen onder elkaar (styles/gemeente.css, styles/afdrukken.css). Na scripts/tabbladen.ts laden.
 */
import { OPSLAG, leesLijst } from '../lib/opslag';

const label = document.querySelector<HTMLElement>('[data-lokaal-keuze]');
const lijst = label?.querySelector('select');
if (label && lijst) {
  const groepen = Array.from(document.querySelectorAll<HTMLElement>('[data-lokaal-groep]'));
  const toon = () => groepen.forEach((g) => g.classList.toggle('lokaal-uit', g.dataset.situatie !== lijst.value));
  lijst.addEventListener('change', toon);
  let eerder: string | undefined;
  try {
    eerder = leesLijst(OPSLAG.situaties).find((s) => groepen.some((g) => g.dataset.situatie === s));
  } catch {
    // Geen opslag (privévenster): dan de eerste situatie.
  }
  if (eerder) {
    lijst.value = eerder;
    document.getElementById('tab-lokaal-situaties')?.click();
  }
  toon();
  label.hidden = false;
}
