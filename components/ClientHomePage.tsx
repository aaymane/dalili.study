'use client';

import dynamic from 'next/dynamic';
import CrossingScene from './CrossingScene';
import BoardingPass from './BoardingPass';
import JourneyRoute from './JourneyRoute';
import BudgetScene from './BudgetScene';
import MentorScene from './MentorScene';
import { saveTrip, useTrip } from '@/lib/trip';
import type { HomeDeadline } from '@/lib/home-deadlines';
import type { HomeStep } from '@/lib/home-journey';

// Rendues côté serveur (textes lisibles par Google), avec un JavaScript chargé à part.
const FaqScene     = dynamic(() => import('./FaqScene'));

interface HomePageProps {
  guidesCount: number;
  /** Dernier relevé du calendrier Campus France (AAAA-MM-JJ). */
  calendarVerifiedAt: string;
  /** Dates limites par pays, pour le billet du premier écran. */
  deadlines: HomeDeadline[];
  rentreeLabel: string;
  steps: HomeStep[];
  requiredMonthly: number;
}

/** L'accueil en cinq temps : ton billet, ton trajet, ton budget, tes réponses, la suite. */
export default function ClientHomePage({ guidesCount, calendarVerifiedAt, deadlines, rentreeLabel, steps, requiredMonthly }: HomePageProps) {
  // Un seul pays pour tout le site : le billet et « Ton trajet » se suivent, et les autres pages le retiennent.
  const { country: saved } = useTrip();
  const country = deadlines.some((item) => item.key === saved) ? saved! : null;
  const setCountry = (key: string) => saveTrip({ country: key });

  return (
    <main>
      <CrossingScene country={country} deadline={deadlines.find((item) => item.key === (country ?? 'maroc')) ?? deadlines[0]}>
        <BoardingPass deadlines={deadlines} rentreeLabel={rentreeLabel} verifiedAt={calendarVerifiedAt} selected={country} onSelect={setCountry} />
      </CrossingScene>
      <div className="day">
        <JourneyRoute steps={steps} countries={deadlines} selected={country} guidesCount={guidesCount} />
        <BudgetScene required={requiredMonthly} />
        <MentorScene />
        <FaqScene />
      </div>
    </main>
  );
}
