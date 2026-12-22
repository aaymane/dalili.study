import type { Metadata } from 'next';
import CookieSettingsButton from '@/components/CookieSettingsButton';

export const metadata: Metadata = {
  title: 'Confidentialité',
  description: 'Politique de confidentialité de dalili.study — RGPD',
  // noindex volontaire, mais liens suivis (le footer global y est présent) ; canonical auto-référent
  // (il héritait auparavant du canonical de l'accueil).
  robots: { index: false, follow: true },
  alternates: { canonical: '/confidentialite' },
};

const styles = {
  page: {
    background: '#010510',
    minHeight: '100vh',
    padding: '104px 24px 80px',
  } as React.CSSProperties,
  inner: {
    maxWidth: 800,
    margin: '0 auto',
  } as React.CSSProperties,
  h1: {
    fontFamily: 'var(--font-bebas)',
    fontWeight: 400,
    fontSize: 'clamp(2.4rem,5vw,3rem)',
    letterSpacing: '0.04em',
    color: '#ffffff',
    margin: '0 0 8px',
  } as React.CSSProperties,
  subtitle: {
    fontFamily: 'var(--font-dm-sans)',
    fontSize: '0.82rem',
    color: 'rgba(255,255,255,0.72)',
    marginBottom: 56,
    lineHeight: 1.6,
  } as React.CSSProperties,
  h2: {
    fontFamily: 'var(--font-montserrat)',
    fontWeight: 700,
    fontSize: '0.72rem',
    letterSpacing: '0.2em',
    textTransform: 'uppercase' as const,
    color: '#4d8fff',
    marginTop: 48,
    marginBottom: 16,
  } as React.CSSProperties,
  p: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 400,
    fontSize: '0.95rem',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.8,
    margin: '0 0 12px',
  } as React.CSSProperties,
  ul: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 400,
    fontSize: '0.95rem',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.8,
    margin: '0 0 12px',
    paddingLeft: 24,
  } as React.CSSProperties,
  divider: {
    height: 1,
    background: 'rgba(255,255,255,0.07)',
    margin: '48px 0 0',
  } as React.CSSProperties,
  a: {
    color: '#4d8fff',
    textDecoration: 'underline',
    textUnderlineOffset: 3,
  } as React.CSSProperties,
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 12px',
    background: 'rgba(1,77,248,0.1)',
    border: '1px solid rgba(1,77,248,0.25)',
    borderRadius: 100,
    fontFamily: 'var(--font-montserrat)',
    fontSize: '0.6875rem',
    fontWeight: 700,
    letterSpacing: '0.12em',
    color: '#4d8fff',
    marginBottom: 48,
  } as React.CSSProperties,
};

export default function ConfidentialitePage() {
  return (
    <main style={styles.page}>
      <div style={styles.inner}>
        <h1 style={styles.h1}>Politique de confidentialité</h1>
        <p style={styles.subtitle}>Conforme au Règlement Général sur la Protection des Données (RGPD — UE 2016/679).</p>
        <div style={styles.badge}>RGPD CONFORME</div>

        <h2 style={styles.h2}>Données collectées</h2>
        <p style={styles.p}>DALILI collecte uniquement :</p>
        <ul style={styles.ul}>
          <li>Votre adresse email (si vous vous inscrivez sur le site)</li>
          <li>Les données de navigation via Google Analytics, uniquement si vous l’acceptez (voir « Cookies »)</li>
          <li>Les questions posées à l’assistant IA (voir « Assistant IA »)</li>
          <li>Les coordonnées professionnelles envoyées depuis la page Partenaires (organisation, nom, fonction, email, téléphone, message)</li>
        </ul>

        <h2 style={styles.h2}>Utilisation des données</h2>
        <p style={styles.p}>Votre email est utilisé pour :</p>
        <ul style={styles.ul}>
          <li>Vous envoyer les ressources demandées (checklist PDF, simulateur budget)</li>
          <li>Vous informer des nouvelles fonctionnalités DALILI</li>
        </ul>
        <p style={styles.p}>
          Si vous demandez seulement un PDF (calendrier, budget, comparaison de villes) sans cocher la liste d’attente,
          votre adresse sert uniquement à l’envoyer et n’est pas enregistrée dans notre base de données. Elle n’y entre
          que si vous cochez la case, ou si vous cliquez ensuite sur « M’inscrire avec cette adresse ».
        </p>
        <p style={styles.p}>
          Une demande de partenariat sert uniquement à vous répondre et n’est lue que par l’équipe DALILI. L’adresse IP
          n’est pas conservée : seule une empreinte chiffrée est gardée, pour limiter les envois répétés.
        </p>
        <p style={styles.p}>
          Vos données ne sont jamais vendues. Elles ne sont transmises qu’aux prestataires techniques nommés sur cette page,
          pour faire fonctionner le service.
        </p>

        <h2 id="assistant" style={{ ...styles.h2, scrollMarginTop: 96 }}>Assistant IA</h2>
        <p style={styles.p}>
          Quand vous posez une question à l’assistant, son texte et les derniers messages de la conversation sont transmis à
          deux prestataires américains : <strong style={{ color: 'rgba(255,255,255,0.88)' }}>Voyage AI</strong>, pour retrouver
          les guides utiles, et <strong style={{ color: 'rgba(255,255,255,0.88)' }}>Anthropic</strong>, pour rédiger la réponse.
          Aucun compte n’est nécessaire, et votre nom ou votre email ne sont pas demandés.
        </p>
        <p style={styles.p}>
          Nous enregistrons la question, sans la réponse, pour repérer les sujets que nos guides ne couvrent pas encore. Les
          emails, numéros de téléphone, IBAN et numéros de document que vous auriez écrits sont masqués avant cet
          enregistrement, et la question n’est reliée ni à une adresse IP ni à une identité. L’adresse IP sert seulement à
          limiter les envois répétés, sous forme d’empreinte chiffrée.
        </p>
        <p style={styles.p}>
          Conseil : n’écrivez pas votre numéro de passeport, vos coordonnées bancaires ou des informations de santé dans une
          question. L’assistant n’en a pas besoin pour répondre.
        </p>

        <h2 style={styles.h2}>Vos droits (RGPD)</h2>
        <p style={styles.p}>
          {"Vous disposez d'un droit d'accès, de rectification et de suppression de vos données personnelles."}
        </p>
        <p style={styles.p}>
          Contact :{' '}
          <a href="mailto:bonjour@dalili.study" style={styles.a}>bonjour@dalili.study</a><br />
          Délai de réponse : 30 jours maximum.
        </p>

        <h2 id="cookies" style={{ ...styles.h2, scrollMarginTop: 96 }}>Cookies</h2>
        <p style={styles.p}>
          Google Analytics (Google) mesure l’audience du site : pages vues, durée des visites, utilisation des outils.
          Ses cookies (<code>_ga</code> et <code>_ga_…</code>) ne sont déposés qu’après votre accord, donné avec le bouton
          « Accepter » du bandeau « Mesure d’audience », et expirent au bout de 13 mois au plus. Les fonctions publicitaires
          de Google sont désactivées, et aucune donnée d’identité (email, nom, contenu de vos questions) n’est transmise à
          Google Analytics.
        </p>
        <p style={styles.p}>
          Refuser n’a aucune conséquence sur l’accès au site. Votre choix est conservé 6 mois dans votre navigateur, puis la
          question vous est reposée. Vous pouvez le modifier à tout moment ; en cas de retrait, les cookies Google Analytics
          sont supprimés.
        </p>
        <CookieSettingsButton
          style={{
            minHeight: 44,
            padding: '0 18px',
            marginBottom: 16,
            borderRadius: 8,
            border: '1px solid rgba(77,143,255,0.45)',
            background: 'transparent',
            color: '#4d8fff',
            fontFamily: 'var(--font-dm-sans)',
            fontSize: '0.88rem',
            cursor: 'pointer',
          }}
        />
        <p style={styles.p}>
          Sans votre accord, le site n’utilise que le stockage nécessaire à son fonctionnement, dans votre navigateur :
          la mémorisation de votre choix et celle de l’animation d’accueil déjà vue. La mesure de la vitesse des pages
          (Vercel Speed Insights) ne dépose pas de cookie.
        </p>

        <h2 style={styles.h2}>Hébergement des données</h2>
        <p style={styles.p}>Vos données sont hébergées chez :</p>
        <ul style={styles.ul}>
          <li><strong style={{ color: 'rgba(255,255,255,0.88)' }}>Supabase</strong> (base de données) — Union Européenne</li>
          <li><strong style={{ color: 'rgba(255,255,255,0.88)' }}>Vercel</strong> (hébergement) — États-Unis</li>
          <li><strong style={{ color: 'rgba(255,255,255,0.88)' }}>Resend</strong> (emails) — États-Unis</li>
          <li><strong style={{ color: 'rgba(255,255,255,0.88)' }}>Voyage AI</strong> et <strong style={{ color: 'rgba(255,255,255,0.88)' }}>Anthropic</strong> (assistant IA) — États-Unis</li>
        </ul>
        <p style={styles.p}>Ces prestataires respectent le RGPD.</p>

        <h2 style={styles.h2}>Contact DPO</h2>
        <p style={styles.p}>
          Pour toute question relative à vos données personnelles :{' '}
          <a href="mailto:bonjour@dalili.study" style={styles.a}>bonjour@dalili.study</a>
        </p>

        <h2 style={styles.h2}>Mise à jour</h2>
        <p style={styles.p}>Dernière mise à jour : 7 décembre 2026</p>

        <div style={styles.divider} />
      </div>
    </main>
  );
}
