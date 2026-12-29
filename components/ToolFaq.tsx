// FAQ visible des pages outils (/calendrier, /comparer…), composant serveur sans JavaScript :
// <details>/<summary> natifs, accessibles au clavier. Les mêmes `items` alimentent le JSON-LD
// FAQPage (faqPageJsonLd dans lib/seo.ts) : Google exige que le balisage reflète un texte visible.

import type { FaqItem } from '@/lib/seo';
import QaList from './QaList';

interface Props {
  id: string;
  title: string;
  items: readonly FaqItem[];
}

export default function ToolFaq({ id, title, items }: Props) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 72 }}>
      <h2 id={id} className="page-h2">{title}</h2>
      <QaList items={items.map((item) => ({ q: item.question, a: item.answer }))} level="h3" />
    </section>
  );
}
