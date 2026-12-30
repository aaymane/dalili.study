import Link from 'next/link';
import MentorPhones from './MentorPhones';

/** Accueil : le mentorat en une phrase, un vrai écran de l'application, et la page qui explique tout. */
export default function MentorScene() {
  return (
    <section className="mentor" aria-labelledby="mentor-title">
      <div className="mentor-card">
        <div className="mentor-text">
          <h2 id="mentor-title" className="scene-title">Parle à quelqu’un qui a déjà fait ta&nbsp;route</h2>
          <p>Un étudiant déjà en France répond à tes questions en visio. 30&nbsp;minutes, gratuitement. Bientôt dans l’application.</p>
          <p className="mentor-links">
            <Link href="/mentorat" className="mentor-button" data-cta="mentorat" data-cta-location="accueil">Découvrir le mentorat</Link>
          </p>
        </div>
        <MentorPhones />
      </div>
    </section>
  );
}
