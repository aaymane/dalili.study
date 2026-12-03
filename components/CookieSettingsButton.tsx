'use client';

// Rouvre le bandeau de consentement (components/ConsentManager.tsx) : pied de page et /confidentialite.

import type { CSSProperties } from 'react';
import { OPEN_COOKIE_SETTINGS_EVENT } from '@/lib/consent';

export default function CookieSettingsButton({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
    >
      Gérer les cookies
    </button>
  );
}
