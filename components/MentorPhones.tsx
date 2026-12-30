/** Deux vrais écrans du mentorat dans l'application (compte et mentor de démonstration), sur un téléphone en 3D. */
export default function MentorPhones() {
  return (
    <figure className="mentor-phones">
      <div className="mentor-fade">
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP déjà à la bonne taille */}
        <img className="mentor-b" src="/images/app/reserver-b.webp" alt="" width={565} height={1147} loading="lazy" decoding="async" />
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP déjà à la bonne taille */}
        <img className="mentor-a" src="/images/app/mentor-a.webp" alt="Dans l’application : trois mentors proposés, avec leurs prochains créneaux libres et le bouton Réserver, gratuit" width={550} height={1139} loading="lazy" decoding="async" />
      </div>
      <figcaption>Écrans de l’application, avec des mentors de démonstration</figcaption>
    </figure>
  );
}
