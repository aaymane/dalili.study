'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppPhones from './AppPhones';
import { trackSignupIfNew } from '@/lib/analytics';
import { signupContext } from '@/lib/signup-context';
import { rememberInvite, wasInvited } from '@/lib/app-invite';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Pages sans bloc en bas : elles ont leur propre formulaire, ou un tout autre but. */
const QUIET = ['/a-propos', '/assistant', '/contact', '/partenaires', '/mentorat', '/mentions-legales', '/confidentialite'];

/** Temps laissé à la personne pour voir la page avant l'invitation. */
const INVITE_DELAY = 3500;
/** Le choix des cookies passe d'abord ; ignoré plus longtemps, il n'empêche plus l'invitation. */
const CONSENT_WAIT = 15000;
/** Rien ne doit être en cours : autre fenêtre, assistant, menu, champ en saisie. */
const BUSY = 'dialog[open], .assistant-panel[data-state="open"], .nav-burger[aria-expanded="true"], input:focus, textarea:focus, select:focus';

type Status = 'idle' | 'loading' | 'success';
interface FormProps { status: Status; onStatus: (status: Status) => void }

function SignupForm({ status, onStatus }: FormProps) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) { setError('Entre une adresse email valide.'); return; }
    setError('');
    onStatus('loading');
    const { pathname } = window.location;
    const source = pathname === '/' ? 'home' : pathname.startsWith('/blog/') ? 'blog_cta' : 'web';
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, source, ...signupContext() }),
      });
      if (!response.ok) throw new Error();
      trackSignupIfNew(source, await response.json().catch(() => null));
      onStatus('success');
    } catch {
      onStatus('idle');
      setError('Une erreur est survenue. Réessaie dans un instant.');
    }
  }

  if (status === 'success') return (
    <div className="join-done" role="status">
      <span aria-hidden="true">Inscrit</span>
      <p>C’est noté. On t’écrit dès que l’application est prête.</p>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id}>Ton email</label>
      <div className="join-row">
        <input
          id={id} type="email" autoComplete="email" inputMode="email" placeholder="ton@email.com"
          value={email} onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        />
        <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Envoi…' : 'Me prévenir'}</button>
      </div>
      {error && <p id={`${id}-error`} className="join-error" role="alert">{error}</p>}
      <p className="join-legal">Ton email sert à te parler de Dalili. <Link href="/confidentialite" prefetch={false}>Confidentialité</Link></p>
    </form>
  );
}

const Pitch = ({ id, done }: { id: string; done: boolean }) => (
  <div className="join-pitch">
    <h2 id={id} tabIndex={-1} className="scene-title">Bientôt, Dalili dans ta poche.</h2>
    <p>Tes étapes, ton budget, tes papiers et tes questions, au même endroit.{!done && ' Laisse ton email, on te prévient à la sortie.'}</p>
  </div>
);

/**
 * Inscription à la sortie de l'application : un bloc avant le pied de page et une fenêtre
 * ouverte par n'importe quel lien vers #waitlist, sans quitter la page en cours, et une seule fois d'elle-même.
 */
export default function AppSignup() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const band = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  // Les articles ont déjà leur encadré (components/blog/WaitlistCTA), qui ouvre la même fenêtre.
  const quiet = QUIET.includes(pathname) || pathname.startsWith('/blog/');

  const active = useRef(false);

  const open = (focus: 'input' | 'h2') => {
    const box = dialog.current;
    if (!box?.showModal || box.open) return;
    rememberInvite();
    setOpened(true);
    box.showModal();
    box.querySelector<HTMLElement>(focus)?.focus();
  };

  useEffect(() => { dialog.current?.close(); }, [pathname]);
  /**
   * Nouveau visiteur : la fenêtre s'ouvre seule, une fois. Jamais avant un premier geste, pour ne pas
   * masquer la page à l'arrivée depuis Google ; dans un guide, seulement après la moitié de la lecture.
   */
  useEffect(() => {
    if (QUIET.includes(pathname) || wasInvited()) return;
    const guide = pathname.startsWith('/blog/');
    const gestures = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    let since = 0;
    let asked = 0;
    const onGesture = () => { active.current = true; };
    gestures.forEach((name) => window.addEventListener(name, onGesture, { passive: true }));
    const timer = window.setInterval(() => {
      if (wasInvited()) { window.clearInterval(timer); return; }
      const read = !guide || window.scrollY + window.innerHeight > document.documentElement.scrollHeight / 2;
      if (!active.current || !read || document.hidden || document.querySelector(BUSY)) { since = 0; return; }
      if (document.querySelector('.consent-banner') && (asked += 500) < CONSENT_WAIT) { since = 0; return; }
      since += 500;
      if (since >= INVITE_DELAY) { window.clearInterval(timer); open('h2'); }
    }, 500);
    return () => {
      window.clearInterval(timer);
      gestures.forEach((name) => window.removeEventListener(name, onGesture));
    };
  }, [pathname]);
  useEffect(() => {
    const onClick = (event: globalThis.MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      if (!dialog.current?.showModal || !(event.target as Element).closest?.('a[href$="#waitlist"]')) return;
      event.preventDefault();
      // Clavier et souris : le champ est prêt. Au doigt : on lit d'abord, le clavier ne saute pas à l'écran.
      open(window.matchMedia('(pointer: fine)').matches ? 'input' : 'h2');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  // Les téléphones montent quand on arrive sur le bloc ; tant qu'il est là, la bulle de l'assistant laisse la place (téléphone).
  useEffect(() => {
    const el = band.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) el.dataset.in = 'true'; el.dataset.near = String(entry.isIntersecting); }, { rootMargin: '-25% 0px' });
    watch.observe(el);
    return () => watch.disconnect();
  }, [quiet]);

  const closeOutside = (event: MouseEvent<HTMLDialogElement>) => { if (event.target === event.currentTarget) event.currentTarget.close(); };
  const text = (titleId: string) => (
    <div className="join-text">
      <Pitch id={titleId} done={status === 'success'} />
      <SignupForm status={status} onStatus={setStatus} />
    </div>
  );
  const close = (
    <button type="button" className="join-close" aria-label="Fermer" onClick={() => dialog.current?.close()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  );

  return (
    <>
      {!quiet && (
        <section ref={band} id="waitlist" className="join" aria-labelledby="join-title">
          {/* eslint-disable-next-line @next/next/no-img-element -- déjà en WebP, à deux tailles */}
          <img className="join-earth" src="/images/app/terre.webp" srcSet="/images/app/terre-m.webp 1300w, /images/app/terre.webp 2600w" sizes="(max-width: 899px) 1000px, 100vw" width={2600} height={1100} alt="" loading="lazy" decoding="async" />
          <div className="join-in">
            {text('join-title')}
            <div className="join-show">
              <AppPhones tabs />
              <p className="join-note">Vrais écrans de l’application, avec un compte de démonstration.</p>
            </div>
          </div>
        </section>
      )}
      <dialog ref={dialog} className="join-sheet" aria-labelledby="sheet-title" onClick={closeOutside}>
        <div className="join-in">
          {/* eslint-disable-next-line @next/next/no-img-element -- idem */}
          {opened && <img className="join-earth" src="/images/app/terre-m.webp" width={1300} height={550} alt="" decoding="async" />}
          {text('sheet-title')}
          <div className="join-show">{opened && <AppPhones />}</div>
          {close}
        </div>
      </dialog>
    </>
  );
}
