// Tests des briques déterministes du cerveau (sans réseau) :
//   NEXT_PUBLIC_SUPABASE_URL=http://localhost SUPABASE_SECRET_KEY=x npx tsx scripts/check-assistant.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectLanguage } from '../lib/assistant/language';
import { detectSmallTalk } from '../lib/assistant/small-talk';
import { countryOfSlug, expandWithGlossary, isCountryCode, rankForCountry } from '../lib/assistant/retrieval-hints';
import { detectDistress, parseModelFlags, stripFlagsLine } from '../lib/assistant/flags';
import { extractAndValidateSources } from '../lib/assistant/system-prompt';
import { usageOf } from '../lib/assistant/cost';
import { __test } from '../lib/assistant/answer';
import { actionsFromSources } from '../lib/assistant/actions';

// Pays
assert.equal(countryOfSlug('visa-etudiant-france-maroc-2026'), 'MA');
assert.equal(countryOfSlug('bourses-etudes-france-etudiants-tunisiens'), 'TN');
assert.equal(countryOfSlug('compte-bloque-visa-etudiant-france-guide'), null);
assert.equal(isCountryCode('MA'), true);
assert.equal(isCountryCode('toString'), false);
const ranked = rankForCountry(
  [
    { slug: 'visa-etudiant-france-tunisie-2026', similarity: 0.7 },
    { slug: 'compte-bloque-visa-etudiant-france-guide', similarity: 0.66 },
    { slug: 'visa-etudiant-france-maroc-2026', similarity: 0.65 },
  ],
  'MA'
);
assert.deepEqual(ranked.map(c => c.slug), ['visa-etudiant-france-maroc-2026', 'compte-bloque-visa-etudiant-france-guide']);
assert.equal(rankForCountry([{ slug: 'visa-etudiant-france-tunisie-2026', similarity: 0.7 }], null).length, 1);

// Lexique
assert.match(expandWithGlossary('c quoi CEF ?'), /Centre pour les études en France/);
assert.match(expandWithGlossary('ma carte vitale arrive quand'), /Carte Vitale/);
assert.equal(expandWithGlossary('bonjour'), 'bonjour');
// Terme sans nom complet : sa définition simple porte la recherche (« compte bloqué » était refusé).
assert.match(expandWithGlossary("C'est quoi compte bloqué"), /consulat/);

// Drapeaux
assert.deepEqual(parseModelFlags('Réponse\nFLAGS: [legal, inventé, stress]\nSOURCES_USED: [1]'), ['legal', 'stress']);
assert.equal(detectDistress("j'ai plus envie de vivre"), true);
assert.equal(detectDistress('mon visa est refusé'), false);
assert.equal(stripFlagsLine('Texte\nFLAGS: [legal]'), 'Texte');
const { answer, sources } = extractAndValidateSources('Texte.\nFLAGS: [complex]\nSOURCES_USED: [1, 9]', [{ title: 'A', url: '/a', category: null, content: '' }]);
assert.equal(answer, 'Texte.');
assert.equal(sources.length, 1);

// Le streaming ne laisse jamais passer les lignes techniques, quel que soit le découpage
const full = 'Il te faut **877,50 €** par mois.\nDeuxième ligne.\nFLAGS: [legal]\nSOURCES_USED: [1,2]';
for (const size of [1, 2, 3, 5, 7, 13, 100]) {
  const hold = __test.createTailHolder();
  let out = '';
  for (let i = 0; i < full.length; i += size) out += hold(full.slice(i, i + size));
  assert.equal(out, 'Il te faut **877,50 €** par mois.\nDeuxième ligne.', `découpage ${size}`);
}
const refusal = __test.createTailHolder();
assert.equal(refusal('SOURCES_USED: []'), '');

// Coûts (Haiku 4.5 : 1 $ / 5 $ par million)
assert.equal(usageOf('claude-haiku-4-5', { input_tokens: 1000, output_tokens: 200, cache_creation_input_tokens: 0, cache_read_input_tokens: 4000 } as never).costUsd, 0.0024);
assert.equal(usageOf('modele-inconnu', { input_tokens: 1, output_tokens: 1 } as never).costUsd, null);

// Actions déterministes : guides cités → étapes du parcours (jamais inventées par le modèle)
assert.deepEqual(actionsFromSources(['compte-bloque-visa-etudiant-france-guide'], null), [{ type: 'step', stepId: 'ressources', title: actionsFromSources(['compte-bloque-visa-etudiant-france-guide'])[0].title }]);
assert.equal(actionsFromSources(['tcf-maroc-2026-guide-complet'], 'MA')[0]?.stepId, 'tcf');
assert.deepEqual(actionsFromSources(['tcf-maroc-2026-guide-complet'], 'TN'), []);
assert.deepEqual(actionsFromSources(['guide-inconnu'], 'MA'), []);
assert.equal(
  actionsFromSources(['compte-bloque-visa-etudiant-france-guide', 'compte-bloque-visa-etudiant-france-guide', 'carte-vitale-etudiant-etranger-guide', 'medecin-traitant-france-etudiant-etranger'], null).length,
  2
);

// Accueil sans IA : salutations, mercis, « j'ai une question » (docs/GUIDES-A-ECRIRE.md §4)
const talk = (q: string) => detectSmallTalk(q, detectLanguage(q));
for (const q of ['Saluut', 'salut', 'slt', 'Bonjour !', 'bonjour à tous', 'Bonsoir', 'coucou', 'Salut, ça va ?', 'ça va ?', 'cc', 'wesh', '👋', "J'ai une question", 'tu peux m’aider ?', 'Bonjour Dalili']) {
  assert.equal(talk(q)?.intent, 'greeting', q);
  assert.equal(talk(q)?.lang, 'fr', q);
}
for (const q of ['merci', 'Merciii beaucoup !', 'ok merci', 'super merci', 'Merci, bonne journée', '🙏']) {
  assert.equal(talk(q)?.intent, 'thanks', q);
}
assert.deepEqual([talk('hello')?.intent, talk('hello')?.lang], ['greeting', 'en']);
assert.deepEqual([talk('Hi there')?.lang, talk('thank you so much')?.intent, talk('thank you so much')?.lang], ['en', 'thanks', 'en']);
assert.equal(talk('salam alaykoum')?.reply.startsWith('Salam !'), true);
assert.equal(talk('السلام عليكم')?.reply.startsWith('وعليكم السلام!'), true);
assert.equal(talk('شكراً')?.intent, 'thanks');
assert.equal(talk('الله يعطيك الصحة')?.intent, 'thanks');
assert.equal(talk('مرحبا')?.lang, 'ar');
// Un seul mot hors accueil et la question suit le circuit normal (recherche, seuil, génération)
for (const q of [
  'Salut, combien coûte le compte bloqué ?',
  'Bonjour je veux étudier en France',
  "J'ai une question sur le visa",
  'merci mais je n’ai pas compris',
  'aide CAF',
  'ok',
  'oui',
  'visa',
  'Moi j’ai un diplôme DEUST de FST',
  'Comment je peux t’aider ?',
  '123',
  'Salut 2027',
  '👍',
  'Hi, I need a visa',
  '',
]) {
  assert.equal(talk(q), null, q);
}
// Benchmark : seul O02 (« Salut ») est un accueil ; aucune vraie question n'est détournée
const benchmark = JSON.parse(readFileSync(new URL('./benchmark/assistant-questions.json', import.meta.url), 'utf8')) as { questions: { id: string; question: string }[] };
assert.deepEqual(benchmark.questions.filter(q => talk(q.question)).map(q => q.id), ['O02']);

console.log('Cerveau : briques déterministes ✓');
