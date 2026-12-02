'use client';

// Formulaire « Reçois ce calendrier en PDF » (CRO-003, 02/12/2026).
// Deux emplacements partagent le même état (CalendrierOutil) : un encart compact au-dessus des étapes,
// et le bloc complet après les étapes. Le calendrier reste consultable sans email.
// Distinction explicite : l'email sert à envoyer le PDF ; l'inscription à la liste d'attente de l'app
// n'a lieu que si la case est cochée (non cochée par défaut). Aucune promesse de rappels automatiques.

import { useEffect, useRef, type FormEvent } from 'react';

export type PdfFormStatus = 'idle' | 'sending' | 'sent' | 'error';

interface Props {
  variant: 'inline' | 'full';
  paysLabel: string;
  rentreeLabel: string;
  stepCount: number;
  email: string;
  onEmailChange: (value: string) => void;
  joinWaitlist: boolean;
  onJoinWaitlistChange: (value: boolean) => void;
  status: PdfFormStatus;
  error: string | null;
  /** Résultat de la liste d'attente renvoyé par le serveur après l'envoi. */
  waitlistResult: string | null;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  /** Appelé une fois quand le formulaire devient visible (événement email_form_view). */
  onVisible: () => void;
}

const BLUE = '#014DF8';
const ERROR = '#ef4444';
const SUCCESS = '#22C55E';

export default function CalendrierPdfForm(props: Props) {
  const { variant, status, error } = props;
  const ref = useRef<HTMLDivElement>(null);
  const onVisible = useRef(props.onVisible);
  onVisible.current = props.onVisible;

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        onVisible.current();
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const inline = variant === 'inline';
  const id = `cal-pdf-${variant}`;
  const sending = status === 'sending';

  if (status === 'sent') {
    const waitlistFailed = props.joinWaitlist && props.waitlistResult === 'failed';
    const onWaitlist = props.waitlistResult === 'new' || props.waitlistResult === 'existing';
    return (
      <div ref={ref} className={`cal-pdf cal-pdf--${variant} cal-pdf--sent`} role="status">
        <svg width={inline ? 22 : 36} height={inline ? 22 : 36} viewBox="0 0 24 24" fill="none" stroke={SUCCESS} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <div>
          <p className="cal-pdf__title">PDF envoyé sur ta boîte</p>
          <p className="cal-pdf__text">
            Vérifie aussi tes spams.
            {onWaitlist && ' Tu es aussi inscrit à la liste d’attente : un email au lancement de l’app, rien d’autre.'}
            {waitlistFailed && ' L’inscription à la liste d’attente n’a pas pu être enregistrée : réessaie plus tard depuis la page d’accueil.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={`cal-pdf cal-pdf--${variant}`}>
      <div className="cal-pdf__intro">
        <p className="cal-pdf__title">
          {inline ? 'Garde ce calendrier en PDF' : 'Reçois ce calendrier en PDF'}
        </p>
        <p className="cal-pdf__text">
          Tes {props.stepCount} étapes {props.paysLabel} → {props.rentreeLabel}, avec les liens officiels cliquables.
          Un seul email : ton PDF, sans abonnement.
        </p>
      </div>

      <form onSubmit={props.onSubmit} data-variant={variant} className="cal-pdf__form" noValidate aria-describedby={error ? `${id}-error` : undefined}>
        <div className="cal-pdf__row">
          <label htmlFor={`${id}-email`} className="cal-sr-only">Ton adresse email</label>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={props.email}
            onChange={e => props.onEmailChange(e.target.value)}
            placeholder="ton@email.com"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="cal-pdf__input"
          />
          <button type="submit" disabled={sending} className="cal-pdf__button" aria-busy={sending}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>{sending ? 'Envoi…' : 'Recevoir le PDF'}</span>
          </button>
        </div>

        <label htmlFor={`${id}-waitlist`} className="cal-pdf__consent">
          <input
            id={`${id}-waitlist`}
            type="checkbox"
            checked={props.joinWaitlist}
            onChange={e => props.onJoinWaitlistChange(e.target.checked)}
          />
          <span>
            M’inscrire aussi à la liste d’attente de l’app Dalili (facultatif : un email au lancement, désinscription en un clic).
          </span>
        </label>

        <p id={`${id}-error`} className="cal-pdf__error" role="alert" aria-live="assertive">
          {error ?? ''}
        </p>

        {!inline && (
          <p className="cal-pdf__legal">
            Sans la case cochée, ton email sert uniquement à t’envoyer ce PDF et n’est pas conservé.{' '}
            <a href="/confidentialite">Confidentialité</a>
          </p>
        )}
      </form>
    </div>
  );
}

/** Styles du formulaire, injectés une fois par CalendrierOutil (charte : fond sombre, bleu #014DF8, Bebas / Montserrat / DM Sans). */
export const PDF_FORM_CSS = `
  .cal-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  .cal-pdf { border-radius: 16px; border: 1px solid rgba(1,77,248,0.22); background: rgba(1,77,248,0.07); animation: fadeIn 0.4s ease; }
  .cal-pdf--inline { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 20px 28px; align-items: center; padding: 20px 24px; margin-bottom: 28px; }
  .cal-pdf--full { margin-top: 40px; padding: clamp(24px,4vw,40px); text-align: center; }
  .cal-pdf--full .cal-pdf__form { max-width: 460px; margin: 0 auto; }
  .cal-pdf--sent { display: flex; align-items: center; gap: 14px; text-align: left; }
  .cal-pdf--full.cal-pdf--sent { justify-content: center; }
  .cal-pdf__title { margin: 0 0 6px; font-family: var(--font-bebas); font-weight: 400; letter-spacing: 0.04em; color: #fff; font-size: clamp(1.15rem,2.2vw,1.5rem); line-height: 1.1; }
  .cal-pdf--full .cal-pdf__title { font-size: clamp(1.2rem,2.5vw,1.7rem); }
  .cal-pdf__text { margin: 0; font-family: var(--font-dm-sans); font-size: 0.85rem; line-height: 1.55; color: rgba(255,255,255,0.6); }
  .cal-pdf--full .cal-pdf__intro { margin-bottom: 22px; }
  .cal-pdf__row { display: flex; gap: 10px; }
  .cal-pdf__input { flex: 1; min-width: 0; padding: 13px 16px; min-height: 46px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; color: #fff; font-family: var(--font-dm-sans); font-size: 16px; }
  .cal-pdf__input::placeholder { color: rgba(255,255,255,0.35); }
  .cal-pdf__input:focus-visible { outline: 2px solid #4d8fff; outline-offset: 2px; border-color: transparent; }
  .cal-pdf__input[aria-invalid=true] { border-color: ${ERROR}; }
  .cal-pdf__button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 0 20px; background: ${BLUE}; border: none; border-radius: 8px; cursor: pointer; font-family: var(--font-montserrat); font-weight: 700; font-size: 0.78rem; color: #fff; white-space: nowrap; transition: background 0.2s ease, transform 0.15s ease; }
  .cal-pdf__button:hover:not(:disabled) { background: #1a5dff; }
  .cal-pdf__button:active:not(:disabled) { transform: scale(0.98); }
  .cal-pdf__button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  .cal-pdf__button:disabled { opacity: 0.7; cursor: not-allowed; }
  .cal-pdf__consent { display: flex; align-items: flex-start; gap: 10px; margin-top: 12px; padding: 4px 0; cursor: pointer; text-align: left; font-family: var(--font-dm-sans); font-size: 0.78rem; line-height: 1.5; color: rgba(255,255,255,0.6); }
  .cal-pdf__consent input { width: 18px; height: 18px; margin: 1px 0 0; flex-shrink: 0; accent-color: ${BLUE}; cursor: pointer; }
  .cal-pdf__error { margin: 8px 0 0; min-height: 0; font-family: var(--font-dm-sans); font-size: 0.82rem; line-height: 1.45; color: ${ERROR}; text-align: left; }
  .cal-pdf__error:empty { display: none; }
  .cal-pdf__legal { margin: 12px 0 0; font-family: var(--font-dm-sans); font-size: 0.72rem; line-height: 1.5; color: rgba(255,255,255,0.4); }
  .cal-pdf__legal a { color: rgba(255,255,255,0.6); text-decoration: underline; }
  @media (max-width: 720px) {
    .cal-pdf--inline { grid-template-columns: 1fr; padding: 18px; gap: 14px; }
  }
  @media (max-width: 480px) {
    .cal-pdf__row { flex-direction: column; }
    .cal-pdf__button { width: 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cal-pdf { animation: none; }
    .cal-pdf__button { transition: none; }
  }
`;
