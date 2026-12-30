import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import OpenAssistantButton from '@/components/OpenAssistantButton';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const SITE_URL = 'https://dalili.study';

export const metadata: Metadata = {
  title: 'Assistant IA études France : visa, CAF, compte bloqué, TCF',
  description:
    "Assistant IA gratuit, sans inscription, en français, arabe et darija. Il répond à tes questions sur le visa étudiant, le compte bloqué, la CAF, le TCF et le logement à partir de nos guides vérifiés.",
  alternates: { canonical: `${SITE_URL}/assistant` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Assistant IA études France — gratuit, sans inscription',
    description:
      'Pose tes questions sur le visa, le compte bloqué, la CAF, le TCF ou le logement en français, arabe ou darija. Réponses basées uniquement sur nos guides vérifiés.',
    url: `${SITE_URL}/assistant`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Assistant IA', item: `${SITE_URL}/assistant` },
  ],
};

const TOPICS = [
  'Compte bloqué / AVI : montant, prestataires, transition 2026',
  'Visa étudiant et Campus France, pays par pays',
  'CAF et aide au logement (APL) pour étudiants étrangers',
  'TCF / DELF : scores requis, préparation',
  'Logement CROUS, garant, colocation',
  'Ouvrir un compte bancaire sans justificatif de domicile',
  'Carte de séjour, validation OFII, sécurité sociale',
  'Budget mensuel réel selon la ville',
];

const FAQ_ITEMS = [
  {
    q: "L'assistant IA Dalili est-il vraiment gratuit ?",
    a: "Oui. Il est gratuit et ne demande aucune inscription ni email — tu poses ta question directement depuis n'importe quelle page du site.",
  },
  {
    q: 'Dans quelles langues puis-je lui parler ?',
    a: "En français, en arabe standard, en darija (arabe dialectal maghrébin) ou en anglais. L'assistant détecte la langue de ta question et répond dans cette même langue.",
  },
  {
    q: 'Sur quoi se base-t-il pour répondre ?',
    a: "Uniquement sur les guides vérifiés publiés sur Dalili — visa, compte bloqué, CAF, logement, TCF, banque, etc. Il ne va pas chercher d'information ailleurs et ne complète pas avec des connaissances générales.",
  },
  {
    q: "Que se passe-t-il s'il ne connaît pas la réponse ?",
    a: "Il te le dit clairement plutôt que d'inventer un chiffre ou une procédure. C'est une règle stricte : si l'information n'est pas dans nos guides, il ne répond pas au hasard.",
  },
  {
    q: 'Remplace-t-il un avocat, un consulat ou un conseiller Campus France ?',
    a: "Non. Ce n'est pas un conseil juridique ou médical. Pour les situations complexes ou atypiques (refus de visa, contentieux, cas particulier), consulte un professionnel qualifié ou le service concerné — l'assistant t'oriente vers nos guides, il ne remplace pas une décision officielle.",
  },
  {
    q: 'Comment vérifier une information donnée par l’assistant ?',
    a: "Chaque réponse s'accompagne des articles Dalili utilisés pour la construire, avec un lien direct. Pour les montants et délais critiques, vérifie toujours la source officielle citée dans l'article avant de décider.",
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};


export default function AssistantPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <main className="page">
        <PageTop
          crumbs={[{ label: 'Assistant' }]}
          title={<>L&apos;assistant IA Dalili pour tes démarches en France</>}
          lead={<>{"Pose ta question sur le visa, le compte bloqué, la CAF, le TCF ou le logement — en français, en arabe ou en darija. L'assistant cherche dans nos guides vérifiés et te répond à partir de ce qu'il y trouve, avec les sources citées. Gratuit, sans inscription, disponible sur chaque page du site."}</>}
          note={<>Gratuit, sans inscription, en français, en arabe ou en darija</>}
        />
        <div className="day">
        <div className="day-inner">


          <OpenAssistantButton className="day-button" ctaLocation="assistant_hero">
            Ouvrir l&apos;assistant
          </OpenAssistantButton>

          {/* Ce qu'il peut t'aider à comprendre */}
          <div style={{ marginTop: 'clamp(56px,8vw,80px)', paddingTop: 40, borderTop: '1px solid var(--line)' }}>
            <h2 style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 800, fontSize: 'clamp(20px,3vw,28px)', color: 'var(--ink)', margin: '0 0 20px' }}>
              Ce qu&apos;il peut t&apos;aider à comprendre
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px 32px' }}>
              {TOPICS.map(topic => (
                <div key={topic} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0' }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>→</span>
                  <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.6 }}>{topic}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comment ça marche — honnêteté sur le fonctionnement réel */}
          <div style={{ marginTop: 'clamp(56px,8vw,80px)', paddingTop: 40, borderTop: '1px solid var(--line)' }}>
            <h2 style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 800, fontSize: 'clamp(20px,3vw,28px)', color: 'var(--ink)', margin: '0 0 20px' }}>
              Comment ça marche, honnêtement
            </h2>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '15px', color: 'var(--ink-soft)', lineHeight: 1.8, margin: '0 0 16px', maxWidth: 680 }}>
              {"L'assistant ne répond pas au hasard et n'invente pas d'information. Il cherche uniquement dans les guides déjà publiés et vérifiés sur Dalili, et construit sa réponse à partir de ce qu'il y trouve. Chaque réponse indique les articles utilisés, avec un lien direct pour vérifier."}
            </p>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '15px', color: 'var(--ink-soft)', lineHeight: 1.8, margin: 0, maxWidth: 680 }}>
              {"Si l'information demandée n'est pas dans nos guides, il te le dit clairement plutôt que d'improviser. Et ce n'est pas un conseil juridique : pour un cas complexe ou atypique, un avocat, un consulat ou un conseiller Campus France reste la bonne adresse."}
            </p>
          </div>

          {/* FAQ */}
          <div style={{ marginTop: 'clamp(56px,8vw,80px)', paddingTop: 40, borderTop: '1px solid var(--line)' }}>
            <h2 style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 800, fontSize: 'clamp(20px,3vw,28px)', color: 'var(--ink)', margin: '0 0 32px' }}>
              Questions fréquentes
            </h2>
            {FAQ_ITEMS.map((item, i) => (
              <div key={item.q} style={{ marginBottom: 32, paddingBottom: 32, borderBottom: i < FAQ_ITEMS.length - 1 ? '1px solid var(--line)' : 'none' }}>
                <h3 style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: '16px', color: 'var(--ink)', margin: '0 0 10px', lineHeight: 1.4 }}>
                  {item.q}
                </h3>
                <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: '15px', color: 'var(--ink-soft)', lineHeight: 1.8, margin: 0 }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          {/* CTA final */}
          <div style={{ marginTop: 'clamp(56px,8vw,80px)', padding: 'clamp(24px,4vw,44px)', background: 'var(--tint)', border: '1px solid var(--line)', borderRadius: 20, textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: 'clamp(16px,1.5vw,18px)', color: 'var(--ink)', margin: '0 0 8px' }}>
              Une question sur tes démarches ?
            </p>
            <p style={{ fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.7, margin: '0 0 24px' }}>
              Gratuit, sans inscription, en français, arabe ou darija.
            </p>
            <OpenAssistantButton className="day-button" ctaLocation="assistant_bottom">
              Ouvrir l&apos;assistant
            </OpenAssistantButton>
          </div>

        </div>
        </div>
      </main>
    </>
  );
}
