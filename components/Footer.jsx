import Link from 'next/link';
import LogoMark from './LogoMark';
import Wordmark from './Wordmark';
import CookieSettingsButton from '@/components/CookieSettingsButton';

// `children` : navigation rendue côté serveur (components/SiteFooter.tsx).
export default function Footer({ children }) {
  return (
    <footer className="foot">
      {children}
      <div className="foot-end">
        <p className="foot-brand"><LogoMark size={26} /> <Wordmark label="Dalili" /></p>
        <p>Gratuit pour les étudiants. Certains liens sont affiliés, et on te le dit toujours.</p>
        <ul>
          <li>© {new Date().getFullYear()} Dalili</li>
          <li><Link href="/mentions-legales" prefetch={false}>Mentions légales</Link></li>
          <li><Link href="/confidentialite" prefetch={false}>Confidentialité</Link></li>
          <li><CookieSettingsButton className="foot-cookies" /></li>
        </ul>
      </div>
    </footer>
  );
}
