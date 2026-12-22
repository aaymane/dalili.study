// Tableau des dates limites Campus France par pays (rentrée 2027), généré depuis la source unique
// lib/data/campus-france-calendar.ts. Composant serveur, utilisable dans les articles MDX.
// Styles : ceux des tableaux et liens MDX (components/blog/MdxComponents.jsx).

import Link from 'next/link';
import mdx from '@/components/blog/MdxComponents';
import DeadlineStatus from '@/components/blog/DeadlineStatus';
import { CAMPAIGN_2027, formatDateFr, getCountryCampaign, type CountryCampaign } from '@/lib/data/campus-france-calendar';

/* eslint-disable @typescript-eslint/no-explicit-any */
const M = mdx as any;
const Table = M.table, Th = M.th, Td = M.td, A = M.a;

const muted = { color: 'rgba(255,255,255,0.72)', fontSize: '0.8rem', display: 'block', marginTop: 2 } as const;

function SourceLinks({ c }: { c: CountryCampaign }) {
  return (
    <>
      {c.sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ' · '}
          <A href={s.url} target="_blank" rel="noopener">{s.label.replace(/^Campus France [^—]+— /, '')}</A>
        </span>
      ))}
    </>
  );
}

/** Tableau complet, tous pays. */
export default function CampusFranceCalendar() {
  const n = CAMPAIGN_2027.national;
  const earlierChoice = CAMPAIGN_2027.countries.filter(c => c.studentChoice && c.studentChoice < n.studentChoice);
  return (
    <>
      <Table>
        <thead>
          <tr>
            <Th>Pays</Th>
            <Th>Licence 1 (DAP)</Th>
            <Th>Autres niveaux (L2, L3, Master, écoles)</Th>
            <Th>Entretien Campus France</Th>
            <Th>Source officielle</Th>
          </tr>
        </thead>
        <tbody>
          {CAMPAIGN_2027.countries.map((c: CountryCampaign) => (
            <tr key={c.key}>
              <Td><strong>{c.label}</strong>{c.fee && <span style={muted}>Frais : {c.fee}</span>}</Td>
              {c.published ? (
                <>
                  <Td>{c.dapDeadline ? <><strong>{formatDateFr(c.dapDeadline)}</strong><DeadlineStatus date={c.dapDeadline} /></> : '—'}{c.dapNote && <span style={muted}>{c.dapNote}</span>}</Td>
                  <Td>{c.otherDeadline ? <><strong>{formatDateFr(c.otherDeadline)}</strong><DeadlineStatus date={c.otherDeadline} /></> : '—'}{c.otherNote && <span style={muted}>{c.otherNote}</span>}</Td>
                  <Td>{c.interview ? `jusqu’au ${formatDateFr(c.interview)}` : (c.notes?.find(x => x.startsWith('Entretien')) ?? 'selon la convocation')}</Td>
                </>
              ) : (
                <Td colSpan={3}>Calendrier 2027 non publié au {formatDateFr(CAMPAIGN_2027.verifiedAt)}</Td>
              )}
              <Td><SourceLinks c={c} /></Td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, margin: '0 0 1.5em' }}>
        Dans tous les pays de la procédure, la plateforme Études en France a ouvert le {formatDateFr(CAMPAIGN_2027.opening)}.
        Pour la Licence 1, le ministère a porté la date nationale au {formatDateFr(n.dapDeadline)} : les universités répondent au plus tard
        le {formatDateFr(n.institutionsAnswer)} et tu confirmes ton choix au plus tard le {formatDateFr(n.studentChoice)}. Sans réponse, la place
        est considérée comme refusée (<A href={n.source.url} target="_blank" rel="noopener">ministère de l’Enseignement supérieur</A>).
        {earlierChoice.length > 0 && <> Au {earlierChoice.map(c => c.label).join(' et au ')}, le bureau Campus France affiche toujours un choix définitif au {formatDateFr(earlierChoice[0].studentChoice!)} : retiens cette date-là.</>}{' '}
        Dates relevées sur les sites officiels le {formatDateFr(CAMPAIGN_2027.verifiedAt)}.
      </p>
    </>
  );
}

/** Encadré pour un guide pays : dates limites 2027 du pays + lien vers le calendrier complet. */
export function CampusFranceDeadlines({ country }: { country: string }) {
  const c = getCountryCampaign(country);
  if (!c) return null;
  const n = CAMPAIGN_2027.national;
  const items: { label: string; value: string; note?: string; date?: string }[] = c.published
    ? [
        ...(c.dapDeadline ? [{ label: 'Licence 1 (DAP)', value: formatDateFr(c.dapDeadline), note: c.dapNote, date: c.dapDeadline }] : []),
        ...(c.otherDeadline ? [{ label: 'Autres niveaux', value: formatDateFr(c.otherDeadline), note: c.otherNote, date: c.otherDeadline }] : []),
        ...(c.interview ? [{ label: 'Entretien', value: `jusqu’au ${formatDateFr(c.interview)}` }] : []),
        { label: 'Ton choix définitif', value: formatDateFr(c.studentChoice ?? n.studentChoice), note: 'sans réponse, la place est considérée comme refusée' },
        ...(c.fee ? [{ label: 'Frais de dossier', value: c.fee }] : []),
      ]
    : [{ label: 'Calendrier 2027', value: `non publié au ${formatDateFr(CAMPAIGN_2027.verifiedAt)}` }];

  return (
    <aside
      aria-label={`Dates limites Campus France ${c.label} pour la ${CAMPAIGN_2027.rentreeLabel}`}
      style={{ background: 'rgba(239,179,112,0.06)', borderLeft: '3px solid #EFB370', borderRadius: '0 12px 12px 0', padding: '20px 24px', margin: '24px 0' }}
    >
      <p style={{ fontFamily: 'var(--font-montserrat)', fontSize: '12px', fontWeight: 700, color: '#EFB370', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 12px' }}>
        Dates limites — {CAMPAIGN_2027.rentreeLabel}
      </p>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((it) => (
          <li key={it.label} style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>
            <strong style={{ color: '#fff' }}>{it.label} : {it.value}</strong>
            {it.note && <span style={{ color: 'rgba(255,255,255,0.72)' }}> — {it.note}</span>}
            {it.date && <DeadlineStatus date={it.date} />}
          </li>
        ))}
      </ul>
      {c.notes && c.notes.length > 0 && c.published && (
        <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', margin: '12px 0 0', lineHeight: 1.6 }}>{c.notes.join(' ')}</p>
      )}
      <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.72)', margin: '12px 0 0', lineHeight: 1.6 }}>
        Source : <SourceLinks c={c} /> — relevé le {formatDateFr(CAMPAIGN_2027.verifiedAt)}.{' '}
        <Link href="/blog/campus-france-calendrier-2026-2027" style={{ color: '#4d8fff' }}>Calendrier de tous les pays →</Link>
      </p>
    </aside>
  );
}
