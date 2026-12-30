'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

interface Props {
  label?: string;
  /** Emplacement du bouton, transmis à l'événement GA4 checklist_download. */
  location?: string;
}

export default function DownloadBtn({ label = 'Télécharger — Gratuit', location = 'checklist' }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');

  function handleDownload() {
    if (status !== 'idle') return;
    setStatus('loading');
    // Le PDF est servi par /api/checklist (pas d'extension .pdf) : la mesure améliorée GA4
    // ne voit pas ce téléchargement, d'où l'événement explicite.
    track('checklist_download', { cta_location: location });
    const a = document.createElement('a');
    a.href = '/api/checklist';
    a.download = 'checklist-arrivee-france-dalili-2026.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      setStatus('done');
      setTimeout(() => setStatus('idle'), 3000);
    }, 800);
  }


  return (
    <button type="button" onClick={handleDownload} disabled={status !== 'idle'} className="download" data-status={status} aria-live="polite">
      {status === 'loading' ? 'Préparation…' : status === 'done' ? 'Téléchargé' : label}
    </button>
  );
}
