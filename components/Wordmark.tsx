import { WORDMARK } from '@/lib/wordmark';

/** Le mot « DALILI » du logo, dans la couleur du texte. `label` : à donner seulement si rien d'autre ne nomme le logo. */
export default function Wordmark({ height = 15, label }: { height?: number; label?: string }) {
  return (
    <svg className="wordmark" width={Math.round((height * WORDMARK.width) / WORDMARK.height)} height={height} viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} fill="currentColor" fillRule="evenodd" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <path d={WORDMARK.path} />
    </svg>
  );
}
