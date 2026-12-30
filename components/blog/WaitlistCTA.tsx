/** Inscription à la sortie de l'application, en fin de guide : le lien ouvre la fenêtre du site (components/AppSignup). */
export default function WaitlistCTA() {
  return (
    <aside className="tool-cta" aria-label="L’application Dalili">
      <p className="tool-cta-title">Bientôt, Dalili dans ta poche</p>
      <p>Visa, logement, banque, CAF&nbsp;: tes démarches au même endroit, une par une.</p>
      {/* Lien simple : la fenêtre intercepte le clic, et sans JavaScript on arrive sur le bloc de l'accueil. */}
      <a href="/#waitlist" className="tool-cta-button">Me prévenir à la sortie</a>
    </aside>
  );
}
