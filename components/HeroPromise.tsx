import Link from 'next/link';
import OpenAssistantButton from './OpenAssistantButton';

/** Ce que fait Dalili et où commencer : le seul texte visible avant de défiler sur l'accueil. */
export default function HeroPromise() {
  return (
    <div>
      <p className="hero-promise__title">Étudier en France, étape par étape</p>
      <p className="hero-promise__text">
        Campus France, visa, logement, budget : des guides vérifiés sur les sources officielles, et un assistant qui répond à tes questions.
      </p>
      <div className="hero-promise__actions">
        <Link href="/calendrier" className="hero-promise__cta hero-promise__cta--main" data-cta="calendrier" data-cta-location="hero">
          Mes dates limites
        </Link>
        <OpenAssistantButton className="hero-promise__cta hero-promise__cta--soft" ctaLocation="hero">
          Poser ma question
        </OpenAssistantButton>
      </div>
    </div>
  );
}
