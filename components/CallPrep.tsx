'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CALL_MINUTES, CALL_TOPICS } from '@/lib/mentoring';

const typo = (text: string) => text.replace(/ ([?!:;])/g, '\u00a0$1');

/** Le billet d'appel : un sujet, trois questions à poser, à copier. Utile dès maintenant, avant la sortie de l'application. */
export default function CallPrep() {
  const [id, setId] = useState(CALL_TOPICS[0].id);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const topic = CALL_TOPICS.find((item) => item.id === id) ?? CALL_TOPICS[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(topic.questions.map((question) => `- ${question}`).join('\n'));
      setCopied('yes');
    } catch { setCopied('failed'); }
  }

  return (
    <div className="call">
      <fieldset className="call-topics">
        <legend>De quoi veux-tu parler&nbsp;?</legend>
        {CALL_TOPICS.map((item) => (
          <label key={item.id}>
            <input type="radio" name="call-topic" value={item.id} checked={item.id === id} onChange={() => { setId(item.id); setCopied('no'); }} />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="call-ticket">
        <div className="call-main">
          <p className="call-kicker">Ton appel</p>
          <h3 aria-live="polite">{topic.label}</h3>
          <ol key={id}>{topic.questions.map((question) => <li key={question}>{typo(question)}</li>)}</ol>
        </div>
        <div className="call-stub">
          <dl>
            <div><dt>Durée</dt><dd>{CALL_MINUTES}&nbsp;min</dd></div>
            <div><dt>Prix</dt><dd>Gratuit</dd></div>
          </dl>
          <button type="button" className="day-button" onClick={() => void copy()}>{copied === 'yes' ? 'Questions copiées' : 'Copier mes questions'}</button>
          <p role="status" className={copied === 'failed' ? 'call-note' : 'pass-sr'}>{copied === 'yes' ? 'Tes questions sont copiées.' : copied === 'failed' ? 'La copie n’a pas marché. Sélectionne le texte à la main.' : ''}</p>
          <Link href={topic.guide.href} className="scene-link">{topic.guide.label}</Link>
        </div>
      </div>
    </div>
  );
}
