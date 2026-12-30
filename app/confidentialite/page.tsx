import PageTop from '@/components/PageTop';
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
    background: 'var(--paper)',
    minHeight: '100vh',
    padding: '104px 24px 80px',
  } as React.CSSProperties,
  inner: {
    maxWidth: 800,
    margin: '0 auto',
  } as React.CSSProperties,
  h1: {
    fontFamily: 'var(--font-dm-sans)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.15,
    fontSize: 'clamp(1.58rem,3.3vw,1.98rem)',
    color: 'var(--ink)',
    margin: '0 0 8px',
  } as React.CSSProperties,
  subtitle: {
    fontFamily: 'var(--font-dm-sans)',
    fontSize: '0.9375rem',
    color: 'var(--ink-soft)',
    marginBottom: 56,
    lineHeight: 1.6,
  } as React.CSSProperties,
  h2: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 700,
    fontSize: '0.9375rem',
    color: 'var(--accent)',
    marginTop: 48,
    marginBottom: 16,
  } as React.CSSProperties,
  p: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 400,
    fontSize: '0.95rem',
    color: 'var(--ink-soft)',
    lineHeight: 1.8,
    margin: '0 0 12px',
  } as React.CSSProperties,
  ul: {
    fontFamily: 'var(--font-dm-sans)',
    fontWeight: 400,
    fontSize: '0.95rem',
    color: 'var(--ink-soft)',
    lineHeight: 1.8,
    margin: '0 0 12px',
    paddingLeft: 24,
  } as React.CSSProperties,
  divider: {
    height: 1,
    background: 'var(--panel)',
    margin: '48px 0 0',
  } as React.CSSProperties,
  a: {
    color: 'var(--accent)',
    textDecoration: 'underline',
    textUnderlineOffset: 3,
  } as React.CSSProperties,
  badge: {
    fontFamily: 'var(--font-dm-sans)',
    fontSize: '0.9375rem',
    fontWeight: 700,
    color: 'var(--accent)',
    marginBottom: 48,
  } as React.CSSProperties,
};

export default function ConfidentialitePage() {
  return (
    <main className="page">
        <PageTop
          crumbs={[{ label: 'Confidentialité' }]}
          title={<>Politique de confidentialité</>}
          lead={<>Conforme au Règlement Général sur la Protection des Données (RGPD — UE 2016/679).</>}
        />
        <div className="day">
        <div className="day-inner">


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
          Quand vous posez une question à l’assistant, son texte, les derniers messages de la conversation et le pays de
          départ affiché dans le chat (vous pouvez le retirer) sont transmis à
          deux prestataires américains : <strong style={{ color: 'var(--ink)' }}>Voyage AI</strong>, pour retrouver
          les guides utiles, et <strong style={{ color: 'var(--ink)' }}>Anthropic</strong>, pour rédiger la réponse.
          Aucun compte n’est nécessaire, et votre nom ou votre email ne sont pas demandés.
        </p>
        <p style={styles.p}>
          Nous enregistrons la question et ce pays, sans la réponse, pour repérer les sujets que nos guides ne couvrent pas encore. Les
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
            border: '1px solid var(--line)',
            background: 'transparent',
            color: 'var(--accent)',
            fontFamily: 'var(--font-dm-sans)',
            fontSize: '0.9375rem',
            cursor: 'pointer',
          }}
        />
        <p style={styles.p}>
          Sans votre accord, le site n’utilise que le stockage nécessaire à son fonctionnement, dans votre navigateur :
          la mémorisation de votre choix, celle de l’animation d’accueil déjà vue et celle de l’invitation à l’application déjà affichée. La mesure de la vitesse des pages
          (Vercel Speed Insights) ne dépose pas de cookie.
        </p>

        <h2 style={styles.h2}>Hébergement des données</h2>
        <p style={styles.p}>Vos données sont hébergées chez :</p>
        <ul style={styles.ul}>
          <li><strong style={{ color: 'var(--ink)' }}>Supabase</strong> (base de données) — Union Européenne</li>
          <li><strong style={{ color: 'var(--ink)' }}>Vercel</strong> (hébergement) — États-Unis</li>
          <li><strong style={{ color: 'var(--ink)' }}>Resend</strong> (emails) — États-Unis</li>
          <li><strong style={{ color: 'var(--ink)' }}>Voyage AI</strong> et <strong style={{ color: 'var(--ink)' }}>Anthropic</strong> (assistant IA) — États-Unis</li>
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
        </div>
      </main>
  );
}
