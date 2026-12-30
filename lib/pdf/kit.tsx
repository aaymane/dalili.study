import path from 'path';
import React from 'react';
import { WORDMARK } from '@/lib/wordmark';
import { Circle, Document, Defs, Font, Image, Link, Page, Path, RadialGradient, Stop, StyleSheet, Svg, Text, View, renderToBuffer } from '@react-pdf/renderer';

/**
 * La base des PDF : le billet du site, sur papier blanc pour s'imprimer sans vider l'encre.
 * Les textes passent à la ligne et à la page tout seuls : rien n'est coupé.
 */
Font.register({
  family: 'DM Sans',
  fonts: [
    { src: path.join(process.cwd(), 'lib/pdf/fonts/DMSans-400.ttf'), fontWeight: 400 },
    { src: path.join(process.cwd(), 'lib/pdf/fonts/DMSans-600.ttf'), fontWeight: 600 },
    { src: path.join(process.cwd(), 'lib/pdf/fonts/DMSans-700.ttf'), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

/** L'avion Dalili, comme sur l'accueil et le calendrier du site. */
const PLANE = path.join(process.cwd(), 'lib/pdf/avion.png');

const NIGHT = '#071534';
const BLUE = '#014DF8';
const SUN = '#ffc44d';
const SOFT = '#4a5878';
const LINE = '#dfe6f5';
const M = 40;

/** La police n'a ni espace fine, ni flèche, ni signe moins : sans ce remplacement, ils disparaissent. */
export const t = (text: string) => text.replace(/\u202f/g, '\u00a0').replace(/\s*[→➜]\s*/g, ', ').replace(/\u2212/g, '–').replace(/ — /g, ', ').replace(/"([^"]+)"/g, '« $1 »').replace(/'/g, '’').replace(/ ([?!:;€%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
export const eur = (amount: number) => t(`${amount.toLocaleString('fr-FR')} €`);

// L'interligne se calcule sur la taille du même style : toujours donner les deux ensemble.
const S = StyleSheet.create({
  page: { paddingTop: M, paddingBottom: 58, paddingHorizontal: M, fontFamily: 'DM Sans', fontSize: 10.5, color: NIGHT, backgroundColor: '#fff' },
  cover: { marginTop: -M, marginHorizontal: -M, paddingTop: 22, paddingBottom: 18, paddingHorizontal: M, backgroundColor: NIGHT, color: '#fff' },
  brand: { flexDirection: 'row', alignItems: 'center' },
  title: { marginTop: 18, maxWidth: 330, fontWeight: 700, fontSize: 30, lineHeight: 1.08, letterSpacing: -1 },
  lead: { marginTop: 8, maxWidth: 310, fontSize: 11.5, lineHeight: 1.4, color: '#dbe4fa' },
  ticket: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1.5, borderBottomColor: '#cdd8ee', borderBottomStyle: 'dashed' },
  stop: { flex: 1 },
  small: { fontSize: 9.5, lineHeight: 1.45, color: SOFT },
  place: { fontWeight: 700, fontSize: 14, lineHeight: 1.25, letterSpacing: -0.3 },
  answer: { marginLeft: 20, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 9, backgroundColor: SUN },
  answerValue: { fontWeight: 700, fontSize: 19, lineHeight: 1.2, letterSpacing: -0.6 },
  h2: { marginTop: 15, marginBottom: 7, fontWeight: 700, fontSize: 15, lineHeight: 1.2, letterSpacing: -0.4 },
  row: { flexDirection: 'row', paddingVertical: 6.5, borderTopWidth: 1, borderTopColor: LINE },
  cell: { fontSize: 10.5, lineHeight: 1.45 },
  total: { borderTopWidth: 1.5, borderTopColor: NIGHT, fontWeight: 700, fontSize: 12 },
  footer: { position: 'absolute', left: M, right: M, bottom: 24, flexDirection: 'row', justifyContent: 'space-between', fontSize: 9, color: SOFT },
  link: { color: BLUE, fontWeight: 600, textDecoration: 'none' },
  badge: { alignSelf: 'flex-start', paddingVertical: 1.5, paddingHorizontal: 6, borderRadius: 4, backgroundColor: SUN, fontWeight: 700, fontSize: 8.5, lineHeight: 1.4 },
});

const MARK = [
  'M45.83,124.17h-13.08s-12.61,12.62-12.61,12.62l6.87,6.9,10.2-10.03c.93-.48,3.49-.48,4.16.29l11.98,13.73-12.33,12.45c-1.41,1.43-2.43,2.99-4.05,4.34h-16.74c-1.73-1.43-2.84-2.99-4.25-4.58-5.09-5.75-10.17-11.5-15.26-17.25-.21-.22-.38-.39-.5-.5-.05-.04-.11-.1-.21-.14,0,0,0,0-.01,0,.1.12.08.58.08.84v14.73s14.37,16.39,14.37,16.39l26.56.04,2.49-2.55,23.38-23.49-21.05-23.8Z',
  'M66.99,125.02l-14.38-16.39-26.56-.04-2.49,2.55L.19,134.62l21.05,23.8h13.08s12.61-12.62,12.61-12.62l-6.87-6.9-10.2,10.03c-.93.48-3.49.48-4.16-.29l-11.98-13.73,12.33-12.45c1.41-1.43,2.43-2.99,4.05-4.34h16.74c1.73,1.43,2.84,2.99,4.25,4.58l15.26,17.25c.28.32.46.55.73.65-.03-5.2-.05-10.39-.08-15.59Z',
];

export function Doc({ title, children }: { title: string; children: React.ReactNode }) {
  return <Document title={title} author="Dalili (dalili.study)" creator="dalili.study" producer="Dalili" language="fr">{children}</Document>;
}

/** `foot` : la phrase de bas de page (source, date de vérification). */
export function Sheet({ foot, children }: { foot: string; children: React.ReactNode }) {
  return (
    <Page size="A4" style={S.page}>
      {children}
      <View style={S.footer} fixed>
        <Text>{t(foot)}</Text>
        <Text render={({ pageNumber, totalPages }) => `dalili.study · ${pageNumber} / ${totalPages}`} />
      </View>
    </Page>
  );
}

export function Cover({ title, lead }: { title: string; lead: string }) {
  return (
    <View style={S.cover}>
      <Svg viewBox="0 0 260 134" style={{ position: 'absolute', right: 0, top: 0, width: 260, height: 134 }}>
        <Defs><RadialGradient id="glow" cx="50%" cy="50%" r="50%"><Stop offset="0%" stopColor="#3f7ef2" stopOpacity={0.95} /><Stop offset="55%" stopColor="#1f4fb8" stopOpacity={0.6} /><Stop offset="100%" stopColor={NIGHT} stopOpacity={0} /></RadialGradient></Defs>
        <Circle cx={150} cy={52} r={82} fill="url('#glow')" />
        <Path d="M36 118C66 70 112 46 162 56" fill="none" stroke={SUN} strokeWidth={2.4} strokeLinecap="round" />
        <Path d="M162 56C204 64 230 84 246 112" fill="none" stroke="#fff" strokeWidth={1.6} strokeDasharray="0.5 6" strokeLinecap="round" />
        <Circle cx={36} cy={118} r={3.6} fill="#fff" />
        <Circle cx={246} cy={112} r={3.6} fill="#fff" />
      </Svg>
      {/* eslint-disable-next-line jsx-a11y/alt-text -- image de @react-pdf, sans attribut alt */}
      <Image src={PLANE} style={{ position: 'absolute', right: 46, top: 26, width: 118 }} />
      <View style={S.brand}>
        <Svg viewBox="0 108 67.5 61" width={22} height={20}>{MARK.map((d) => <Path key={d} d={d} fill="#2f7bff" />)}</Svg>
        <Svg viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} width={(11 * WORDMARK.width) / WORDMARK.height} height={11} style={{ marginLeft: 8 }}><Path d={WORDMARK.path} fill="#fff" fillRule="evenodd" /></Svg>
      </View>
      <Text style={S.title}>{t(title)}</Text>
      <Text style={S.lead}>{t(lead)}</Text>
    </View>
  );
}

/** Le petit avion du billet, vu de dessus. */
const TOP_VIEW = 'M12 0C12 1 10.6 1.6 9 1.6L3.6 1.6 -1.6 10 -4 10 -1.4 1.6 -6.2 1.6 -8.2 4.4 -10 4.4 -8.8 0 -10 -4.4 -8.2 -4.4 -6.2 -1.6 -1.4 -1.6 -4 -10 -1.6 -10 3.6 -1.6 9 -1.6C10.6 -1.6 12 -1 12 0Z';

export function Ticket({ from, to, answer }: { from: [string, string]; to: [string, string]; answer: [string, string] }) {
  return (
    <View style={S.ticket} wrap={false}>
      <View style={S.stop}><Text style={S.small}>{from[0]}</Text><Text style={S.place}>{t(from[1])}</Text></View>
      <Svg viewBox="0 0 74 16" style={{ width: 74, height: 16, marginHorizontal: 12 }}>
        <Path d="M2 8H40" stroke={BLUE} strokeWidth={2} strokeLinecap="round" />
        <Path d="M58 8H72" stroke="#9db0d8" strokeWidth={1.8} strokeDasharray="0.5 5" strokeLinecap="round" />
        <Path d={TOP_VIEW} transform="translate(47 8) scale(0.62)" fill={BLUE} />
      </Svg>
      <View style={S.stop}><Text style={S.small}>{to[0]}</Text><Text style={S.place}>{t(to[1])}</Text></View>
      <View style={S.answer}><Text style={{ fontSize: 9.5, lineHeight: 1.45, fontWeight: 600 }}>{t(answer[0])}</Text><Text style={S.answerValue}>{t(answer[1])}</Text></View>
    </View>
  );
}

export const H2 = ({ children }: { children: string }) => <Text style={S.h2} minPresenceAhead={70}>{t(children)}</Text>;
export const P = ({ children, soft = false }: { children: string; soft?: boolean }) => <Text style={{ marginBottom: 5, fontSize: 10.5, lineHeight: 1.45, color: soft ? SOFT : NIGHT }}>{t(children)}</Text>;
export const Badge = ({ children }: { children: string }) => <Text style={S.badge}>{t(children)}</Text>;

/** Une ligne de tableau : un libellé, puis une valeur par colonne. */
export function Row({ label, values, total = false, head = false }: { label: string; values: string[]; total?: boolean; head?: boolean }) {
  const many = values.length > 1;
  return (
    <View style={[S.row, total ? S.total : {}, head ? { borderTopWidth: 0, fontWeight: 700 } : {}]} wrap={false}>
      <Text style={[S.cell, total ? { fontSize: 12 } : {}, { flex: many ? 1 : 3, paddingRight: 10 }]}>{t(label)}</Text>
      {values.map((value, index) => <Text key={index} style={[S.cell, total ? { fontSize: 12 } : {}, { flex: 1, textAlign: many ? 'left' : 'right', fontWeight: head || !many ? 700 : 400 }]}>{t(value)}</Text>)}
    </View>
  );
}

/** Un tableau tient sur une seule page. */
export const Table = ({ children }: { children: React.ReactNode }) => <View wrap={false}>{children}</View>;

export function Links({ items }: { items: { href: string; label: string }[] }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap' }} wrap={false}>{items.map((item) => <Text key={item.href + item.label} style={{ width: '50%', marginBottom: 5, fontSize: 10.5, lineHeight: 1.45 }}><Link src={item.href} style={S.link}>{t(item.label)}</Link></Text>)}</View>;
}

/** Une étape ou une case à cocher : elle ne se coupe jamais entre deux pages. */
export function Step({ when, title, text, badge, link, check = false }: { when?: string; title: string; text?: string; badge?: string; link?: { url: string; label: string }; check?: boolean }) {
  return (
    <View style={[S.row, check ? { paddingVertical: 5 } : { paddingVertical: 5.5 }]} wrap={false}>
      {check && <View style={{ width: 13, height: 13, marginTop: 1.5, marginRight: 10, borderWidth: 1.5, borderColor: BLUE, borderRadius: 3 }} />}
      {when && <Text style={{ width: 104, paddingRight: 12, fontSize: 10.5, lineHeight: 1.45, fontWeight: 600, color: BLUE }}>{t(when)}</Text>}
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: check ? 600 : 700, fontSize: check ? 10.5 : 11.5, lineHeight: 1.35 }}>{t(title)}</Text>
        {text && <Text style={{ marginTop: 1, fontSize: check ? 9.5 : 10, lineHeight: 1.4, color: SOFT }}>{t(text)}</Text>}
        {link && <Link src={link.url} style={[S.link, { marginTop: 2, fontSize: 10, lineHeight: 1.4 }]}>{t(link.label)}</Link>}
      </View>
      {badge && <View style={{ marginLeft: 10 }}><Badge>{badge}</Badge></View>}
    </View>
  );
}

export const Tip = ({ lead, text }: { lead: string; text: string }) => (
  <View style={{ marginTop: 16, padding: 12, borderRadius: 9, backgroundColor: '#eaf1ff' }} wrap={false}><Text style={{ fontSize: 10.5, lineHeight: 1.45 }}><Text style={{ fontWeight: 700 }}>{t(lead)} </Text>{t(text)}</Text></View>
);

export const toBuffer = (doc: React.ReactElement) => renderToBuffer(doc as Parameters<typeof renderToBuffer>[0]);
