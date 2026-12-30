import SourceStub from '@/components/SourceStub';
import { COST, COST_SOURCE, PHONE_WIFI, officialMonth, rangeLabel } from '@/lib/data/cost-of-living';
import { OFFICIAL_RENTS, RENT_SOURCE } from '@/lib/official-rent';
import PageTop from '@/components/PageTop';
import type { Metadata } from 'next';
import { REGULATORY_FIGURES, getTierAt, formatTierValue, describeAdjacentTier } from '@/lib/data/regulatory-figures';
import { DEFAULT_OG_IMAGE, organizationRef } from '@/lib/seo';
import ScrollRegion from '@/components/ScrollRegion';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dalili.study';

const compteBloqueNow      = getTierAt(REGULATORY_FIGURES.compteBloqueMensuel);
const compteBloqueAdjacent = describeAdjacentTier(REGULATORY_FIGURES.compteBloqueMensuel);
const cvecNow      = getTierAt(REGULATORY_FIGURES.cvec);
const licenceNow   = getTierAt(REGULATORY_FIGURES.fraisScolariteLicence);
const masterNow    = getTierAt(REGULATORY_FIGURES.fraisScolariteMaster);
const doctoratNow  = getTierAt(REGULATORY_FIGURES.fraisScolariteDoctorat);
const smicNow      = getTierAt(REGULATORY_FIGURES.smicHoraire);

export const metadata: Metadata = {
  title: 'Statistiques — Études en France pour étudiants étrangers 2026',
  description: 'Chiffres vérifiés et sourcés : visa étudiant France délais, budget 891,80 €/mois depuis décembre 2026, frais de scolarité, logement CROUS, CAF — données officielles 2025-2026.',
  alternates: { canonical: `${SITE_URL}/stats` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Statistiques études en France — étudiants étrangers 2026',
    description: 'Toutes les données officielles : 358 000 étudiants étrangers, 891,80 €/mois exigés depuis décembre 2026, frais de scolarité, loyers par ville.',
    url: `${SITE_URL}/stats`,
    siteName: 'Dalili',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const datasetSchema = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: 'Statistiques études en France pour étudiants étrangers 2026',
  description: 'Données vérifiées sur le visa étudiant, le budget, le logement et les frais de scolarité pour les étudiants étrangers en France',
  url: `${SITE_URL}/stats`,
  creator: organizationRef,
  // Points at the site's own IP notice ("propriété exclusive de DALILI, toute
  // reproduction sans autorisation écrite est interdite") rather than a
  // Creative Commons grant — CC-BY would contradict that all-rights-reserved
  // notice by explicitly permitting redistribution/reuse.
  license: `${SITE_URL}/mentions-legales`,
  dateModified: '2026-06-24',
  keywords: [
    'visa étudiant France statistiques',
    'budget étudiant étranger France',
    'frais scolarité université France',
    'logement étudiant France prix',
  ],
};

const s = {
  page:        { background: 'var(--paper)', minHeight: '100vh', padding: 'clamp(100px,9vw,128px) clamp(16px,5vw,64px) clamp(60px,8vw,100px)' } as React.CSSProperties,
  inner:       { maxWidth: 900, margin: '0 auto' } as React.CSSProperties,
  eyebrow:     { fontFamily: 'var(--font-dm-sans)', fontSize: '0.9375rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 14 } as React.CSSProperties,
  h1:          { fontFamily: 'var(--font-dm-sans)', fontWeight: 900, fontSize: 'clamp(24px,4vw,44px)', color: 'var(--ink)', margin: '0 0 14px', lineHeight: 1.1, letterSpacing: '-0.01em' } as React.CSSProperties,
  lead:        { fontFamily: 'var(--font-dm-sans)', fontSize: '15px', color: 'var(--ink-soft)', lineHeight: 1.75, margin: '0 0 64px', maxWidth: 600 } as React.CSSProperties,
  sectionTitle:{ fontFamily: 'var(--font-dm-sans)', fontWeight: 800, fontSize: 15, color: 'var(--accent)', margin: '56px 0 20px' } as React.CSSProperties,
  statGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px,100%),1fr))', gap: 14, marginBottom: 8 } as React.CSSProperties,
  statCard:    { background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 14, padding: '20px 22px' } as React.CSSProperties,
  statVal:     { fontFamily: 'var(--font-dm-sans)', fontWeight: 800, fontSize: 28, color: 'var(--ink)', lineHeight: 1, marginBottom: 6 } as React.CSSProperties,
  statLabel:   { fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 } as React.CSSProperties,
  statSource:  { fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', marginTop: 8 } as React.CSSProperties,
  table:       { width: '100%', borderCollapse: 'collapse' as const, marginTop: 4 } as React.CSSProperties,
  th:          { fontFamily: 'var(--font-dm-sans)', fontWeight: 700, fontSize: 15, color: 'var(--ink-soft)', padding: '10px 14px', textAlign: 'left' as const, borderBottom: '1px solid var(--line)' } as React.CSSProperties,
  td:          { fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', padding: '12px 14px', borderBottom: '1px solid var(--line)' } as React.CSSProperties,
  note:        { fontFamily: 'var(--font-dm-sans)', fontSize: 15, color: 'var(--ink-soft)', marginTop: 12 } as React.CSSProperties,
};

export default function StatsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }} />
      <main className="page">
        <PageTop
          crumbs={[{ label: 'Chiffres clés' }]}
          title={<>Étudier en France en chiffres</>}
          lead={<>Visa, budget, logement et frais de scolarité&nbsp;: les chiffres à connaître avant de partir, avec leur source.</>}
          note={<>La source est indiquée sous chaque chiffre.</>}
        />
        <div className="day">
        <div className="day-inner">


          {/* ── Campus France & Visa */}
          <h2 className="page-h2 page-h2--next">Campus France & Visa</h2>
          <dl className="figures figures--source">
            {[
              { val: '358 000', label: "Étudiants étrangers en France (2023-2024)", source: 'MESR' },
              { val: '1er', label: "Pays d'accueil francophone mondial", source: 'Campus France' },
              { val: 'Top 5', label: "Mondial pour l'accueil d'étudiants étrangers", source: 'UNESCO' },
              { val: '30', label: "Pays soumis à la procédure CEF obligatoire", source: 'campusfrance.org' },
              { val: '8-14 sem.', label: "Délai visa depuis le Maroc (été)", source: 'Consulat France Maroc 2025-2026' },
              { val: '6-10 sem.', label: "Délai visa depuis l'Algérie", source: 'Consulat France Algérie 2025-2026' },
              { val: '3-6 sem.', label: "Délai visa depuis le Sénégal", source: 'Consulat France Dakar 2025-2026' },
              { val: '7', label: "Vœux au maximum par dossier Études en France (Maroc)", source: 'Campus France Maroc, 27/12/2026' },
            ].map((stat, i) => (
              <div key={i}><dt>{stat.label}<small>Source&nbsp;: {stat.source}</small></dt><dd>{stat.val}</dd></div>
            ))}
          </dl>

          {/* ── Budget & Logement */}
          <h2 className="page-h2 page-h2--next">Budget & Logement</h2>
          <dl className="figures figures--source">
            {[
              { val: formatTierValue(compteBloqueNow), label: `Ressources minimales exigées par le consulat${compteBloqueAdjacent ? ` (${compteBloqueAdjacent})` : ''}`, source: compteBloqueNow.sourceLabel },
              { val: `≈ ${Math.round(compteBloqueNow.value * 12).toLocaleString('fr-FR')} €`, label: 'Minimum pour 12 mois de séjour', source: 'Service-public.fr' },
              { val: '250-650 €', label: 'Loyer mensuel d’une chambre Crous, selon la région', source: 'Campus France, mars 2026' },
              { val: 'Cas par cas', label: 'CAF/APL : pas de montant fixe, à simuler sur caf.fr si tu es éligible (hors UE : boursier crit. sociaux, apprenti, pro. ou salarié depuis juillet 2026)', source: 'CAF.fr, Légifrance' },
              { val: '10 421 €/an', label: 'Plafond de revenus pour CSS gratuite', source: 'Service-public.fr, décembre 2026' },
              { val: formatTierValue(cvecNow), label: 'CVEC 2026-2027 (paiement unique annuel)', source: cvecNow.sourceLabel },
            ].map((stat, i) => (
              <div key={i}><dt>{stat.label}<small>Source&nbsp;: {stat.source}</small></dt><dd>{stat.val}</dd></div>
            ))}
          </dl>

          {/* ── Frais de scolarité */}
          <h2 className="page-h2 page-h2--next">Frais de scolarité (hors UE)</h2>
          <dl className="figures figures--source">
            {[
              { val: formatTierValue(licenceNow), label: 'Licence (droits différenciés hors UE)', source: licenceNow.sourceLabel },
              { val: formatTierValue(masterNow), label: 'Master (droits différenciés hors UE)', source: masterNow.sourceLabel },
              { val: formatTierValue(doctoratNow), label: 'Doctorat (tarif unique)', source: doctoratNow.sourceLabel },
              { val: '> 50 %', label: "Universités accordant des exonérations hors UE", source: 'Campus France 2025' },
            ].map((stat, i) => (
              <div key={i}><dt>{stat.label}<small>Source&nbsp;: {stat.source}</small></dt><dd>{stat.val}</dd></div>
            ))}
          </dl>

          {/* ── Travail étudiant */}
          <h2 className="page-h2 page-h2--next">Travail étudiant</h2>
          <dl className="figures figures--source">
            {[
              { val: '964 h/an', label: 'Maximum travail autorisé (hors UE)', source: 'Service-public.fr' },
              { val: '≈ 803 h/an', label: "Algérie : 50 % de la durée annuelle, après autorisation de travail", source: 'Service-public.fr (F2713)' },
              { val: formatTierValue(smicNow), label: 'SMIC horaire brut 2026', source: smicNow.sourceLabel },
              { val: '~4,35 €/h', label: 'Gratification stage obligatoire (> 2 mois)', source: 'Service-public.fr 2026' },
            ].map((stat, i) => (
              <div key={i}><dt>{stat.label}<small>Source&nbsp;: {stat.source}</small></dt><dd>{stat.val}</dd></div>
            ))}
          </dl>

          {/* ── Un mois, poste par poste : Campus France */}
          <h2 className="page-h2 page-h2--next">Un mois d’études, poste par poste</h2>
          <ScrollRegion label="Dépenses d’un mois selon Campus France">
            <table style={s.table}>
              <thead>
                <tr>
                  <th scope="col" style={s.th}>Dépense par mois</th>
                  <th scope="col" style={s.th}>Paris et Île-de-France</th>
                  <th scope="col" style={s.th}>Autres régions</th>
                </tr>
              </thead>
              <tbody>
                {([
                  ['Chambre Crous', 'crous'], ['Résidence étudiante privée', 'residence'], ['Studio chez un propriétaire', 'studio'],
                  ['Courses', 'food'], ['Transport, carte mensuelle', 'transport'],
                ] as const).map(([label, key]) => (
                  <tr key={key}>
                    <th scope="row" style={{ ...s.td, textAlign: 'left', color: 'var(--ink)', fontWeight: 600 }}>{label}</th>
                    <td style={s.td}>{key === 'transport' ? '90,80 €' : rangeLabel(COST.paris[key])}</td>
                    <td style={s.td}>{rangeLabel(COST.regions[key])}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" style={{ ...s.td, textAlign: 'left', color: 'var(--ink)', fontWeight: 600 }}>Entretien et hygiène</th>
                  <td style={s.td}>100 €</td><td style={s.td}>100 €</td>
                </tr>
                <tr>
                  <th scope="row" style={{ ...s.td, textAlign: 'left', color: 'var(--ink)', fontWeight: 600 }}>Mutuelle et responsabilité civile</th>
                  <td style={s.td}>dès 20 €</td><td style={s.td}>dès 20 €</td>
                </tr>
                <tr>
                  <th scope="row" style={{ ...s.td, textAlign: 'left', color: 'var(--ink)', fontWeight: 600 }}>Téléphone et wifi, repère Dalili</th>
                  <td style={s.td}>{PHONE_WIFI} €</td><td style={s.td}>{PHONE_WIFI} €</td>
                </tr>
              </tbody>
            </table>
          </ScrollRegion>
          <SourceStub url={COST_SOURCE.url} site="Le coût de la vie étudiante, Campus France" date={`Mise à jour ${COST_SOURCE.updated}, relevé le 29 décembre 2026. Dans les grandes métropoles, les prix sont souvent proches de ceux de Paris.`} />

          {/* ── Par ville */}
          <h2 className="page-h2 page-h2--next">Combien prévoir dans ta ville</h2>
          <p style={{ ...s.note, marginTop: 0, marginBottom: 16, color: 'var(--ink)' }}>
            Un mois complet et par personne&nbsp;: loyer, courses, transport, hygiène, mutuelle, téléphone et wifi. Aucune aide n’est déduite&nbsp;: depuis le 1er juillet 2026, la plupart des étudiants hors UE n’ont plus droit à l’APL (<a href="/blog/reforme-apl-etudiant-etranger-2026" style={{ color: 'inherit', textDecoration: 'underline' }}>détail</a>).
          </p>
          <ScrollRegion label="Budget mensuel par ville">
            <table style={s.table}>
              <thead>
                <tr>
                  <th scope="col" style={s.th}>Ville</th>
                  <th scope="col" style={s.th}>En chambre Crous</th>
                  <th scope="col" style={s.th}>Seul en appartement</th>
                  <th scope="col" style={s.th}>À deux en appartement</th>
                </tr>
              </thead>
              <tbody>
                {OFFICIAL_RENTS.map(({ name }) => (
                  <tr key={name}>
                    <th scope="row" style={{ ...s.td, textAlign: 'left', color: 'var(--ink)', fontWeight: 600 }}>{name}</th>
                    {(['crous', 'seul', 'deux'] as const).map(lodging => <td key={lodging} style={s.td}>{rangeLabel(officialMonth(name, lodging).total)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
          <SourceStub url={RENT_SOURCE.url} site="Loyers des appartements : Carte des loyers 2025, ANIL" date={`Appartement vide de ${RENT_SOURCE.surface} m², charges comprises. Autres dépenses : Campus France.`} />
          <p style={s.note}>
            Le consulat exige {formatTierValue(compteBloqueNow)} de ressources prouvables{compteBloqueAdjacent ? ` (${compteBloqueAdjacent})` : ''}, quelle que soit la ville. Pour beaucoup de logements, ce minimum ne suffit pas.
          </p>

          <div style={{ height: 1, background: 'var(--panel)', margin: '64px 0 0' }} />
        </div>
        </div>
      </main>
    </>
  );
}
