import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Svg,
  Path,
  Rect,
  G,
} from '@react-pdf/renderer';
import React from 'react';
import { CHECKLIST_PHASES, CHECKLIST_VERIFIED_AT } from '@/lib/data/arrival-checklist';
import { formatDateFr } from '@/lib/data/campus-france-calendar';

/** Helvetica (PDF) n'a pas l'espace fine insécable utilisée par `toLocaleString('fr-FR')`. */
const pdfText = (text: string) => text.replace(/\u202f/g, '\u00a0');

// ── Brand tokens ─────────────────────────────────────────────────────
const NAVY   = '#0a0f1e';
const BLUE   = '#014DF8';
const LIGHT  = '#4d8fff';
const WHITE  = '#ffffff';
const DIM    = '#99a8cc';
const RED    = '#ef4444';

// ── Styles ────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    backgroundColor: NAVY,
    paddingTop: 32,
    paddingBottom: 52,
    paddingLeft: 40,
    paddingRight: 40,
    fontFamily: 'Helvetica',
  },

  // ── Header (fixed on every page) ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1d2b4a',
  },
  logoWrap: { flexDirection: 'row', alignItems: 'center' },
  logoText: { color: WHITE, fontSize: 15, fontFamily: 'Helvetica-Bold', letterSpacing: 2 },
  logoUrl:  { color: LIGHT, fontSize: 7.5, marginLeft: 1, marginTop: 2 },
  pageNum:  { color: DIM, fontSize: 8, fontFamily: 'Helvetica-Bold', marginRight: 2 },

  // ── Page title block ──
  pageTitle: {
    color: WHITE,
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 0.3,
    marginBottom: 6,
    lineHeight: 1.15,
  },
  pageSubtitle: {
    color: DIM,
    fontSize: 8.5,
    lineHeight: 1.5,
    marginBottom: 18,
  },

  // ── Section ──
  sectionWrap: { marginBottom: 11 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  sectionDot:  { width: 5, height: 5, borderRadius: 3, backgroundColor: BLUE, marginRight: 7 },
  sectionTitle: {
    color: WHITE,
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginRight: 10,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: '#1d2b4a' },

  // ── Checklist item ──
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginBottom: 3,
    borderRadius: 5,
    backgroundColor: '#0d1527',
    borderWidth: 1,
    borderColor: '#1a2540',
  },
  itemUrgent: {
    borderColor: '#3b1d1d',
    backgroundColor: '#120b0b',
  },
  checkbox: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: '#0a1535',
    marginTop: 1,
    marginRight: 9,
    flexShrink: 0,
  },
  checkboxUrgent: { borderColor: RED },
  itemContent: { flex: 1 },
  itemText:  { color: WHITE, fontSize: 9, lineHeight: 1.4, fontFamily: 'Helvetica' },
  itemNote:  { color: DIM,   fontSize: 7.5, marginTop: 1, lineHeight: 1.35,   fontFamily: 'Helvetica' },
  itemBadge: {
    backgroundColor: '#2b0e0e',
    borderWidth: 1,
    borderColor: '#5a1d1d',
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 6,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  itemBadgeText: { color: RED, fontSize: 5.5, fontFamily: 'Helvetica-Bold', letterSpacing: 0.8 },

  // ── Tip callout ──
  tip: {
    backgroundColor: '#09183a',
    borderWidth: 1,
    borderColor: '#1a3a7a',
    borderRadius: 7,
    padding: 11,
    marginBottom: 14,
  },
  tipText: { color: WHITE, fontSize: 8.5, lineHeight: 1.65, fontFamily: 'Helvetica' },
  tipBold: { color: WHITE, fontFamily: 'Helvetica-Bold' },

  // ── CTA box (page 3) ──
  ctaBox: {
    marginTop: 2,
    padding: 13,
    backgroundColor: '#08142e',
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 9,
  },
  ctaTitle: { color: WHITE, fontSize: 10, fontFamily: 'Helvetica-Bold', marginBottom: 5, lineHeight: 1.4 },
  ctaText:  { color: WHITE, fontSize: 8.5, lineHeight: 1.65, fontFamily: 'Helvetica', marginBottom: 8 },
  ctaUrl:   { color: LIGHT, fontSize: 8, fontFamily: 'Helvetica-Bold', letterSpacing: 0.5 },

  // ── Footer (fixed) ──
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 40,
    right: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#1d2b4a',
    paddingTop: 8,
  },
  footerText: { color: DIM, fontSize: 7, fontFamily: 'Helvetica' },
  footerUrl:  { color: LIGHT, fontSize: 7, fontFamily: 'Helvetica-Bold' },

  // ── Accent bar (top of each page) ──
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: BLUE,
  },
});

// ── Sub-components ────────────────────────────────────────────────────

function DaliliIcon() {
  return (
    <Svg viewBox="-1 105 70 71" width={22} height={22} style={{ marginRight: 8 }}>
      <Rect x="-1" y="105" width="70" height="71" rx="14" fill="#010410" />
      <G>
        <Path
          fill="#006cfd"
          d="M45.83,124.17h-13.08s-12.61,12.62-12.61,12.62l6.87,6.9,10.2-10.03c.93-.48,3.49-.48,4.16.29l11.98,13.73-12.33,12.45c-1.41,1.43-2.43,2.99-4.05,4.34h-16.74c-1.73-1.43-2.84-2.99-4.25-4.58-5.09-5.75-10.17-11.5-15.26-17.25-.21-.22-.38-.39-.5-.5-.05-.04-.11-.1-.21-.14,0,0,0,0-.01,0,.1.12.08.58.08.84v14.73s14.37,16.39,14.37,16.39l26.56.04,2.49-2.55,23.38-23.49-21.05-23.8Z"
        />
        <Path
          fill="#0078fe"
          d="M66.99,125.02l-14.38-16.39-26.56-.04-2.49,2.55L.19,134.62l21.05,23.8h13.08s12.61-12.62,12.61-12.62l-6.87-6.9-10.2,10.03c-.93.48-3.49.48-4.16-.29l-11.98-13.73,12.33-12.45c1.41-1.43,2.43-2.99,4.05-4.34h16.74c1.73,1.43,2.84,2.99,4.25,4.58l15.26,17.25c.28.32.46.55.73.65-.03-5.2-.05-10.39-.08-15.59Z"
        />
      </G>
    </Svg>
  );
}

function Header({ page }: { page: string }) {
  return (
    <View style={S.header} fixed>
      <View style={S.logoWrap}>
        <DaliliIcon />
        <View>
          <Text style={S.logoText}>DALILI</Text>
          <Text style={S.logoUrl}>dalili.study</Text>
        </View>
      </View>
      <Text style={S.pageNum}>{page}</Text>
    </View>
  );
}

function Footer() {
  return (
    <View style={S.footer} fixed>
      <Text style={S.footerText}>Partage ce PDF librement · Vérifié le {formatDateFr(CHECKLIST_VERIFIED_AT)}</Text>
      <Text style={S.footerUrl}>dalili.study/checklist</Text>
    </View>
  );
}

function Section({ label }: { label: string }) {
  return (
    <View style={S.sectionRow}>
      <View style={S.sectionDot} />
      <Text style={S.sectionTitle}>{label}</Text>
      <View style={S.sectionLine} />
    </View>
  );
}

function Item({
  text,
  note,
  urgent,
}: {
  text: string;
  note?: string;
  urgent?: boolean;
}) {
  return (
    <View style={[S.item, urgent ? S.itemUrgent : {}]}>
      <View style={[S.checkbox, urgent ? S.checkboxUrgent : {}]} />
      <View style={S.itemContent}>
        <Text style={S.itemText}>{text}</Text>
        {note && <Text style={S.itemNote}>{note}</Text>}
      </View>
      {urgent && (
        <View style={S.itemBadge}>
          <Text style={S.itemBadgeText}>URGENT</Text>
        </View>
      )}
    </View>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <View style={S.tip}>{children}</View>
  );
}

// ── Document ──────────────────────────────────────────────────────────
export function ChecklistPDF() {
  const total = CHECKLIST_PHASES.length;
  return (
    <Document
      title="Checklist d'arrivée en France — Dalili"
      author="Dalili Study"
      subject="Checklist d'arrivée pour les étudiants internationaux en France"
      creator="dalili.study"
      producer="Dalili"
      language="fr"
    >
      {CHECKLIST_PHASES.map((phase, index) => (
        <Page key={phase.title} size="A4" style={S.page}>
          <View style={S.accentBar} fixed />
          <Header page={`${index + 1} / ${total}`} />

          <Text style={S.pageTitle}>{phase.title}</Text>
          <Text style={S.pageSubtitle}>{phase.subtitle}</Text>

          <Tip>
            <Text style={S.tipText}>
              <Text style={S.tipBold}>{phase.tip.lead} </Text>
              {pdfText(phase.tip.text)}
            </Text>
          </Tip>

          {phase.sections.map((section) => (
            <View key={section.label} style={S.sectionWrap}>
              <Section label={section.label} />
              {section.items.map((item) => (
                <Item
                  key={item.text}
                  text={pdfText(item.text)}
                  note={item.note && pdfText(item.note)}
                  urgent={item.urgent}
                />
              ))}
            </View>
          ))}

          {index === total - 1 && (
            <View style={S.ctaBox} wrap={false}>
              <Text style={S.ctaTitle}>Tu as une question sur ces démarches ?</Text>
              <Text style={S.ctaText}>
                Pose-la à l&apos;assistant Dalili : il répond gratuitement, à partir de nos guides, et cite ses sources.
              </Text>
              <Text style={S.ctaUrl}>dalili.study/assistant</Text>
            </View>
          )}

          <Footer />
        </Page>
      ))}
    </Document>
  );
}
