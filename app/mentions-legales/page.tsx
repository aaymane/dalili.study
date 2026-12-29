import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Mentions légales de dalili.study',
  // noindex volontaire, mais liens suivis (le footer global y est présent) ; canonical auto-référent
  // (il héritait auparavant du canonical de l'accueil).
  robots: { index: false, follow: true },
  alternates: { canonical: '/mentions-legales' },
};

const styles = {
  page: {
    background: 'var(--paper)',
    minHeight: '100vh',
    padding: '104px 24px 80px',
  } as React.CSSProperties,
  inner: {
    maxWidth: 800,
    margin: '0 auto',
  } as React.CSSProperties,
  h1: {
    fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15,
    fontSize: 'clamp(1.58rem,3.3vw,1.98rem)',
    color: 'var(--ink)',
    margin: '0 0 8px',
  } as React.CSSProperties,
  subtitle: {
    fontFamily: 'var(--font-dm-sans)',
    fontSize: '0.9375rem',
    color: 'var(--ink-soft)',
    marginBottom: 56,
    lineHeight: 1.6,
  } as React.CSSProperties,
  h2: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 700,
    fontSize: '0.9375rem',
    color: 'var(--accent)',
    marginTop: 48,
    marginBottom: 16,
  } as React.CSSProperties,
  p: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 400,
    fontSize: '0.95rem',
    color: 'var(--ink-soft)',
    lineHeight: 1.8,
    margin: '0 0 12px',
  } as React.CSSProperties,
  divider: {
    height: 1,
    background: 'var(--panel)',
    margin: '48px 0 0',
  } as React.CSSProperties,
  a: {
    color: 'var(--accent)',
    textDecoration: 'none',
  } as React.CSSProperties,
};

export default function MentionsLegalesPage() {
  return (
    <main className="page">
        <PageTop
          crumbs={[{ label: 'Mentions légales' }]}
          title={<>Mentions légales</>}
          lead={<>{"Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique."}</>}
        />
        <div className="day">
        <div className="day-inner">


        <h2 style={styles.h2}>Éditeur du site</h2>
        <p style={styles.p}>
          <strong style={{ color: 'var(--ink)' }}>Nom :</strong> Aymane Amri<br />
          <strong style={{ color: 'var(--ink)' }}>Email :</strong>{' '}
          <a href="mailto:bonjour@dalili.study" style={styles.a}>bonjour@dalili.study</a><br />
          <strong style={{ color: 'var(--ink)' }}>Site :</strong>{' '}
          <a href="https://dalili.study" style={styles.a}>dalili.study</a>
        </p>

        <h2 style={styles.h2}>Hébergeur</h2>
        <p style={styles.p}>
          Vercel Inc.<br />
          340 Pine Street, Suite 1220<br />
          San Francisco, CA 94104, États-Unis<br />
          <a href="https://vercel.com" style={styles.a} target="_blank" rel="noopener noreferrer">vercel.com</a>
        </p>

        <h2 style={styles.h2}>Propriété intellectuelle</h2>
        <p style={styles.p}>
          Le contenu de dalili.study (textes, guides, outils, logos) est la propriété exclusive de DALILI.
          Toute reproduction sans autorisation écrite est interdite.
        </p>

        <h2 style={styles.h2}>Liens affiliés</h2>
        <p style={styles.p}>
          Certains liens sur ce site sont des liens partenaires. DALILI peut percevoir une commission
          si vous utilisez ces services, sans coût supplémentaire pour vous. Chaque lien affilié est
          signalé clairement.
        </p>

        <div style={styles.divider} />
      </div>
        </div>
      </main>
  );
}
