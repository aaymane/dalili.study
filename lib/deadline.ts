import { formatDateFr } from '@/lib/data/format-date';
import type { HomeDeadline } from '@/lib/home-deadlines';

/** Jours entre aujourd'hui (heure du visiteur) et une date ISO ; négatif si elle est passée. */
function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

/** Prochaine date limite d'un pays : compte à rebours, phrase et dates par niveau. */
export function summary(country: HomeDeadline) {
  const levels = [
    { name: 'Licence 1', date: country.licence1 },
    { name: 'Master et autres niveaux', date: country.others },
  ].map((level) => ({ ...level, days: level.date ? daysUntil(level.date) : undefined }));
  const next = levels
    .filter((level) => level.days !== undefined && level.days >= 0)
    .sort((a, b) => a.days! - b.days!)[0];
  // Dates non publiées : l'avion est en vol, au milieu de la route vue de l’espace, sans trait « parcouru » (`dated` à false) puisque rien ne le mesure.
  const dated = Boolean(country.licence1 || country.others);
  // Part du temps déjà écoulé entre l'ouverture des dossiers et la date limite : c'est la place de l'avion.
  const left = next?.days ?? 0, total = left - daysUntil(country.opening);
  const flown = next ? Math.min(1, Math.max(0, 1 - left / Math.max(1, total))) : country.licence1 || country.others ? 1 : 0.3;
  const sameDate = country.licence1 !== undefined && country.licence1 === country.others;
  if (next) {
    return {
      levels, flown, dated,
      count: next.days === 0 ? 'Jour J' : `J-${next.days}`,
      caption: `Le ${formatDateFr(next.date!).replace(/ /g, '\u00a0')}, dernier jour ${sameDate ? 'pour déposer ton dossier' : `pour la ${next.name}`.replace('pour la Master et autres niveaux', 'en Master et autres niveaux')}`,
    };
  }
  return country.licence1 || country.others
    ? { levels, flown, dated, count: 'Clos', caption: 'Les dates de cette rentrée sont passées. Prépare la suivante dès maintenant.' }
    : { levels, flown, dated, count: 'Bientôt', caption: 'Campus France n’a pas encore publié ces dates.' };
}
