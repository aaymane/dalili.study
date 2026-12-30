import { FAQ_ITEMS } from '@/lib/faq-data';
import SourceStub from './SourceStub';
import OpenAssistantButton from './OpenAssistantButton';

const typo = (text: string) => text.replace(/'/g, '’').replace(/ ([?!:;€])/g, '\u00a0$1');

/** La réponse courte, le détail, puis le talon de source. Natif, sans JavaScript. */
export default function FaqScene() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="faq-head">
        <h2 id="faq-title" className="scene-title">Des réponses, avec&nbsp;la&nbsp;source</h2>
        <p>On lit les sites officiels et on te donne le lien. Quand une information n’est pas publiée, on l’écrit au lieu de deviner.</p>
        <OpenAssistantButton className="day-button" ctaLocation="accueil">Poser ma question</OpenAssistantButton>
        <p className="faq-more">Gratuit, en français, en arabe ou en darija. Une erreur&nbsp;? Écris à <a href="mailto:bonjour@dalili.study">bonjour@dalili.study</a>.</p>
      </div>
      <div>
        {FAQ_ITEMS.map((item, i) => (
          <details key={item.q} name="faq" open={i === 0}>
            <summary><h3>{typo(item.q)}</h3></summary>
            <div className="faq-answer">
              <p className="faq-short">{typo(item.short)}</p>
              <p>{typo(item.a)}</p>
              <SourceStub url={item.source.url} site={typo(item.source.site)} date={typo(item.source.date)} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
