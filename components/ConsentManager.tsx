'use client';

// Bandeau de consentement et chargement conditionnel de GA4 (CONS-001, 03/12/2026).
// - Avant le choix ou après un refus : aucun script Google, aucun cookie `_ga`.
// - « Refuser » est aussi simple qu'« Accepter » : deux boutons identiques, côte à côte.
// - GA4 seulement si `gaId` est fourni (production Vercel, voir app/layout.tsx) et si le choix est « Accepter ».
//   Signaux publicitaires refusés (mode Consentement v2) et cookies limités à 13 mois.
// - Retrait du consentement (« Gérer les cookies ») : cookies supprimés, page rechargée pour décharger le script.
// Rendu côté client seulement (rien dans le HTML serveur) ; positionné en `fixed`, donc sans décalage de mise en page.

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { GoogleAnalytics } from '@next/third-parties/google';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  clearAnalyticsCookies,
  readConsent,
  saveConsent,
  type AnalyticsConsent,
} from '@/lib/consent';

const GA_COOKIE_MAX_AGE_S = 395 * 24 * 60 * 60; // 13 mois

let gtagPrepared = false;

/** Paramètres à placer dans la file de gtag.js avant sa configuration (injectée par <GoogleAnalytics>). */
function prepareGtag(): void {
  if (gtagPrepared) return;
  gtagPrepared = true;
  const w = window as unknown as { dataLayer?: unknown[] };
  const dataLayer = (w.dataLayer = w.dataLayer ?? []);
  // gtag.js ne traite que l'objet `arguments`, pas un tableau.
  const gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  } as (...args: unknown[]) => void;
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('set', { cookie_expires: GA_COOKIE_MAX_AGE_S, allow_google_signals: false, allow_ad_personalization_signals: false });
}

export default function ConsentManager({ gaId }: { gaId?: string }) {
  const [choice, setChoice] = useState<AnalyticsConsent | null>(null);
  const [open, setOpen] = useState(false);
  const [reopened, setReopened] = useState(false);
  const bannerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stored = readConsent();
    if (stored === 'granted') prepareGtag();
    setChoice(stored);
    setOpen(stored === null);
    const reopen = () => {
      setReopened(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  // Ouvert depuis « Gérer les cookies » : le focus clavier va au bandeau (jamais à la première visite).
  useEffect(() => {
    if (open && reopened) bannerRef.current?.focus();
  }, [open, reopened]);

  const decide = useCallback(
    (next: AnalyticsConsent) => {
      saveConsent(next);
      setOpen(false);
      setReopened(false);
      if (next === 'denied') {
        clearAnalyticsCookies();
        if (choice === 'granted' && gaId) {
          window.location.reload();
          return;
        }
      } else {
        prepareGtag();
      }
      setChoice(next);
    },
    [choice, gaId],
  );

  return (
    <>
      {open && (
        <section ref={bannerRef} tabIndex={-1} className="consent-banner" aria-labelledby="consent-title">
          <p id="consent-title" className="consent-banner__title">Mesure d’audience</p>
          <p className="consent-banner__text">
            Avec ton accord, Google Analytics dépose des cookies pour compter les visites et nous aider à améliorer
            Dalili. Aucune publicité. Refuser ne limite pas ton accès, et tu peux changer d’avis en bas de page.{' '}
            <Link href="/confidentialite#cookies" prefetch={false}>En savoir plus</Link>
          </p>
          {choice && (
            <p className="consent-banner__current">Choix actuel : {choice === 'granted' ? 'accepté' : 'refusé'}.</p>
          )}
          <div className="consent-banner__actions">
            <button type="button" onClick={() => decide('denied')}>Refuser</button>
            <button type="button" onClick={() => decide('granted')}>Accepter</button>
          </div>
        </section>
      )}
      {choice === 'granted' && gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    </>
  );
}
