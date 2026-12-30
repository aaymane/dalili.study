/** Lettres qui basculent une à une, comme sur un tableau d'aéroport. */
export default function Flap({ text }: { text: string }) {
  return (
    <span className="pass-flap" aria-hidden="true">
      {Array.from(text).map((char, i) => (
        <span key={`${i}-${char}-${text}`} style={{ animationDelay: `${Math.min(i, 12) * 28}ms` }}>
          {char === ' ' ? '\u00a0' : char}
        </span>
      ))}
    </span>
  );
}
