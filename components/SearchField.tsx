'use client';

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase();

/** Vrai si chaque mot cherché apparaît quelque part, sans tenir compte des accents. */
export const matches = (query: string, fields: (string | undefined)[]) => {
  const text = normalize(fields.filter(Boolean).join(' '));
  return normalize(query).split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

interface Props { value: string; onChange: (value: string) => void; label: string; placeholder: string; count: number }

export default function SearchField({ value, onChange, label, placeholder, count }: Props) {
  return (
    <div className="search" role="search">
      <label>
        <span className="pass-sr">{label}</span>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m21 21-4.6-4.6M18.5 11a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} enterKeyHint="search" />
      </label>
      <p aria-live="polite">{value.trim() && (count > 0 ? `${count} résultat${count > 1 ? 's' : ''}` : 'Aucun résultat. Essaie un mot plus court, ou demande à l’assistant.')}</p>
    </div>
  );
}
