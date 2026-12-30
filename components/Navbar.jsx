'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import LogoMark from './LogoMark';
import Wordmark from './Wordmark';

const NAV_LINKS = [
  { label: 'Guides',      href: '/blog' },
  { label: 'Calendrier',  href: '/calendrier' },
  { label: 'Budget',      href: '/simulateur' },
  { label: 'Villes',      href: '/villes' },
  { label: 'Universités', href: '/universites' },
];
const MENU_LINKS = [
  ...NAV_LINKS,
  { label: 'Checklist', href: '/checklist' },
  { label: 'Ton pays', href: '/pays' },
  { label: 'Mentorat', href: '/mentorat' },
  { label: 'Poser une question', href: '/assistant' },
  { label: 'À propos', href: '/a-propos' },
];

export default function Navbar() {
  const navRef   = useRef(null);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => { setIsOpen(false); }, [pathname]);

  // Menu ouvert : la page ne défile plus ; Échap le referme.
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  // La barre prend la couleur de ce qui passe dessous : transparente en haut, claire le jour, sombre la nuit.
  useEffect(() => {
    let queued = false;
    const read = () => {
      queued = false;
      const nav = navRef.current;
      if (!nav) return;
      const day = Array.from(document.querySelectorAll('.day')).some((el) => {
        const box = el.getBoundingClientRect();
        return box.top <= 32 && box.bottom >= 32;
      });
      // Accueil : il fait jour à partir du passage des nuages (components/CrossingScene).
      // Le bas des hauts de page fond déjà vers le blanc : la barre passe au clair avec lui.
      const top = document.querySelector('.top')?.getBoundingClientRect();
      const faded = Boolean(top && top.bottom < 170 && !document.querySelector('.top + .board'));
      const scene = document.querySelector('.crossing')?.getBoundingClientRect();
      const dawn = scene && scene.bottom >= 32 && -scene.top / (scene.height - window.innerHeight) > 0.29;
      const light = day || dawn || faded;
      nav.dataset.tone = light ? 'day' : window.scrollY > 24 ? 'night' : 'clear';
      // Les bandes de Safari autour de la page suivent la barre du site.
      const theme = document.querySelector('meta[name="theme-color"]');
      const color = light ? '#ffffff' : '#071534';
      if (theme && theme.content !== color) theme.content = color;
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav ref={navRef} className="nav" data-tone="clear" data-open={isOpen} aria-label="Navigation principale">
        <Link href="/" className="nav-logo" onClick={() => setIsOpen(false)} aria-label="Dalili, retour à l’accueil">
          <LogoMark size={30} />
          <Wordmark height={16} />
        </Link>

        <div className="nav-links">
          {[...NAV_LINKS, MENU_LINKS[NAV_LINKS.length]].map((link) => (
            <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}>{link.label}</Link>
          ))}
        </div>

        <div className="nav-side">
          <a href="/#waitlist" className="nav-cta" data-cta="waitlist" data-cta-location="nav">L’appli arrive</a>
          <button
            type="button"
            className="nav-burger"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isOpen}
            aria-controls="nav-menu"
          >
            <i /><i />
          </button>
        </div>
      </nav>

      <div id="nav-menu" className="nav-menu" data-open={isOpen} {...(!isOpen && { inert: '' })}>
        {MENU_LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)} aria-current={isActive(link.href) ? 'page' : undefined}>{link.label}</Link>
        ))}
        <a href="/#waitlist" className="nav-menu-join" data-cta="waitlist" data-cta-location="nav_mobile" onClick={() => setIsOpen(false)}>
          Me prévenir pour l’application
        </a>
      </div>
    </>
  );
}
