import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contactez l\'équipe Dalili pour toute question, suggestion ou demande de partenariat.',
  alternates: { canonical: `${SITE_URL}/contact` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Contact | Dalili',
    description: 'Contactez l\'équipe Dalili.',
    url: `${SITE_URL}/contact`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <main className="page">
        <PageTop
          crumbs={[{ label: 'Contact' }]}
          title={<>Contact</>}
          lead={<>Une question, une erreur à signaler&nbsp;? Écris-nous.</>}
        />
        <div className="day">
        <div className="day-inner">


        {/* Email CTA */}
        <a
          href="mailto:bonjour@dalili.study"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 28px',
            background: 'var(--tint)',
            border: '1px solid var(--line)',
            borderRadius: 14,
            fontFamily: 'var(--font-dm-sans)',
            fontSize: '0.9375rem',
            fontWeight: 700,
            color: 'var(--accent)',
            textDecoration: 'none',
            margin: '24px 0 40px',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect width="20" height="16" x="2" y="4" rx="2"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
          bonjour@dalili.study
        </a>

        <p style={{
          fontFamily: 'var(--font-dm-sans)',
          fontWeight: 400,
          fontSize: '0.9375rem',
          color: 'var(--ink)',
          lineHeight: 1.7,
          margin: 0,
        }}>
          Nous répondons en général sous 48h.
        </p>

        <p style={{
          fontFamily: 'var(--font-dm-sans)',
          fontWeight: 400,
          fontSize: '0.9375rem',
          color: 'var(--ink)',
          lineHeight: 1.7,
          margin: '16px 0 0',
        }}>
          Vous représentez une banque, une école, un assureur ou une association ?{' '}
          <Link href="/partenaires" style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: 3 }}>Proposer un partenariat</Link>
        </p>

        {/* Divider */}
        <div style={{
          height: 1,
          background: 'var(--panel)',
          margin: '64px 0 0',
        }} />
      </div>
        </div>
      </main>
  );
}
