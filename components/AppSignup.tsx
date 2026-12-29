'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppPhones from './AppPhones';
import { trackSignupIfNew } from '@/lib/analytics';
import { signupContext } from '@/lib/signup-context';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Pages sans bloc en bas : elles ont leur propre formulaire, ou un tout autre but. */
const QUIET = ['/a-propos', '/assistant', '/contact', '/partenaires', '/mentorat', '/mentions-legales', '/confidentialite'];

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
    const source = window.location.pathname === '/' ? 'home' : 'web';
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
 * ouverte par n'importe quel lien vers #waitlist, sans quitter la page en cours.
 */
export default function AppSignup() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const band = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  // Les articles portent déjà leur propre inscription (components/blog/WaitlistCTA).
  const quiet = QUIET.includes(pathname) || pathname.startsWith('/blog/');

  useEffect(() => { dialog.current?.close(); }, [pathname]);
  useEffect(() => {
    const onClick = (event: globalThis.MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const box = dialog.current;
      if (!box?.showModal || !(event.target as Element).closest?.('a[href$="#waitlist"]')) return;
      event.preventDefault();
      if (box.open) return;
      setOpened(true);
      box.showModal();
      // Clavier et souris : le champ est prêt. Au doigt : on lit d'abord, le clavier ne saute pas à l'écran.
      box.querySelector<HTMLElement>(window.matchMedia('(pointer: fine)').matches ? 'input' : 'h2')?.focus();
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
