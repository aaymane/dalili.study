// FAQ visible des pages outils (/calendrier, /comparer…), composant serveur sans JavaScript :
// <details>/<summary> natifs, accessibles au clavier. Les mêmes `items` alimentent le JSON-LD
// FAQPage (faqPageJsonLd dans lib/seo.ts) : Google exige que le balisage reflète un texte visible.

import type { FaqItem } from '@/lib/seo';

interface Props {
  id: string;
  title: string;
  items: readonly FaqItem[];
}

export default function ToolFaq({ id, title, items }: Props) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 72 }}>
      <h2
        id={id}
        style={{ fontFamily: 'var(--font-bebas)', fontWeight: 400, fontSize: 'clamp(1.6rem,3vw,2.2rem)', letterSpacing: '0.04em', color: '#fff', margin: '0 0 20px' }}
      >
        {title}
      </h2>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        {items.map(item => (
          <details key={item.question} className="tool-faq__item" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <summary
              style={{ cursor: 'pointer', padding: '18px 0', fontFamily: 'var(--font-montserrat)', fontWeight: 600, fontSize: '0.92rem', lineHeight: 1.45, color: '#fff' }}
            >
              {item.question}
            </summary>
            <p style={{ margin: '0 0 20px', fontFamily: 'var(--font-dm-sans)', fontSize: '0.92rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.75)' }}>
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
