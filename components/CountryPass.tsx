import { Pass } from './BoardingPass';
import { getHomeDeadlines } from '@/lib/home-deadlines';
import { CAMPAIGN_2027 } from '@/lib/data/campus-france-calendar';

/** Billet d'un pays, rempli avec ses dates officielles (lib/data/campus-france-calendar.json). */
export default function CountryPass({ country }: { country: string }) {
  const deadline = getHomeDeadlines().find((item) => item.key === country);
  if (!deadline) return null;
  return <Pass country={deadline} rentreeLabel={CAMPAIGN_2027.rentreeLabel} verifiedAt={CAMPAIGN_2027.verifiedAt} onGuide />;
}
