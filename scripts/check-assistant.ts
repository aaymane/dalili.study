// Tests des briques déterministes du cerveau (sans réseau) :
//   NEXT_PUBLIC_SUPABASE_URL=http://localhost SUPABASE_SECRET_KEY=x npx tsx scripts/check-assistant.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectLanguage } from '../lib/assistant/language';
import { detectSmallTalk } from '../lib/assistant/small-talk';
import { CHAT_COUNTRIES, followUps, isSuggested, startersFor } from '../lib/assistant/starters';
import { countryOfSlug, expandForRetrieval, expandForStep, expandWithGlossary, expandWithPlaces, isCountryCode, mentionsPlace, namesAnotherCountry, rankForCountry, rankForPlaces, rankForStep, stepFromQuestion, stepGuides } from '../lib/assistant/retrieval-hints';
import { classifyFallback, fallbackReply, truncationNotice, unavailableReply } from '../lib/assistant/clarify';
import { isSelfContainedDefinition } from '../lib/assistant/conversation';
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
// Question sans ville : le guide général passe devant les fiches locales ; ville ou pays cité : la fiche reste devant.
const local = [{ slug: 'universite-rennes-1', similarity: 0.68 }, { slug: 'visa-etudiant-france-tunisie-2026', similarity: 0.67 }, { slug: 'travailler-en-france-etudiant-etranger', similarity: 0.66 }];
assert.equal(rankForPlaces(local, 'Je peux travailler pendant mes études ?')[0].slug, 'travailler-en-france-etudiant-etranger');
assert.equal(rankForPlaces(local, 'Je peux travailler à Rennes ?')[0].slug, 'universite-rennes-1');
assert.equal(rankForPlaces(local, 'Depuis la Tunisie ?')[0].slug, 'visa-etudiant-france-tunisie-2026');
assert.equal(rankForPlaces(local, 'Et le visa ?', 'TN')[0].slug, 'visa-etudiant-france-tunisie-2026');
assert.equal(rankForPlaces([{ slug: 'travailler', similarity: 0.62 }, { slug: 'visa-etudiant-france-cote-ivoire', similarity: 0.65 }], 'visa depuis la Côte d’Ivoire')[0].similarity, 0.65);
assert.equal(rankForPlaces([{ slug: 'x', similarity: 0.62 }, { slug: 'universite-bourgogne', similarity: 0.65 }], 'fac à Dijon')[0].slug, 'universite-bourgogne');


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

// Suite de conversation : la question reformulée et le message brut se partagent les places, à tour de rôle
const hit = (id: string, similarity: number) => ({ id, similarity });
const reworded = [hit('prix', 0.74), hit('prix-2', 0.73), hit('commun', 0.7)];
const rawMessage = [hit('general', 0.77), hit('commun', 0.76), hit('general-2', 0.75)];
const shared = __test.interleaveMatches([reworded, rawMessage]);
assert.deepEqual(shared.map(c => c.id), ['prix', 'general', 'prix-2', 'commun', 'general-2']);
assert.equal(shared.find(c => c.id === 'commun')?.similarity, 0.76, 'meilleure similarité gardée');
assert.equal(Math.max(...shared.slice(0, 2).map(c => c.similarity)), 0.77, 'le seuil voit toujours le meilleur score');
assert.deepEqual(__test.interleaveMatches([reworded]), reworded, 'une seule recherche : ordre inchangé');
assert.deepEqual(__test.interleaveMatches([]), []);

// Claude injoignable (crédit épuisé du 07/12/2026, panne) : les guides trouvés plutôt qu'une impasse
const found: Parameters<typeof __test.generationFailure>[1] = [
  { id: '1', slug: 'compte-bloque-visa-etudiant-france-guide', similarity: 0.71, title: 'Compte bloqué', url: '/blog/compte-bloque-visa-etudiant-france-guide', category: 'Visa', content: '' },
  { id: '2', slug: 'compte-bloque-visa-etudiant-france-guide', similarity: 0.69, title: 'Compte bloqué', url: '/blog/compte-bloque-visa-etudiant-france-guide', category: 'Visa', content: '' },
  { id: '3', slug: 'visa-etudiant-france-maroc-2026', similarity: 0.62, title: 'Visa Maroc', url: '/blog/visa-etudiant-france-maroc-2026', category: 'Visa', content: '' },
];
const down = __test.generationFailure(false, found, 'fr', 'q1') as { type: string; message: string; suggestions: { slug: string }[]; queryId: string };
assert.equal(down.type, 'fallback');
assert.equal(down.message, unavailableReply('fr'));
assert.deepEqual(down.suggestions.map(s => s.slug), ['compte-bloque-visa-etudiant-france-guide', 'visa-etudiant-france-maroc-2026']);
assert.equal(down.queryId, 'q1');
assert.equal(__test.generationFailure(true, found, 'fr', 'q1').type, 'error'); // texte déjà affiché : erreur
for (const l of ['fr', 'en', 'ar', 'darija'] as const) assert.ok(unavailableReply(l).length > 40, `indisponible ${l}`);
assert.match(__test.generationFailure(false, found, 'en', 'q1').message ?? '', /^I can't write an answer right now/);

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
// Provenance : question de confiance, jamais refusée (audit P1) ; un terme du domaine et c'est une vraie question
for (const q of ["d'ou tu recupere tes infos", "D'où viennent tes informations ?", 'tes sources ?', 'quelles sont tes sources', "c'est fiable ?", 'tu es une IA ?', "t'es un robot ?", "qui t'a créé ?", 'qui es-tu ?', 'chatgpt ?']) {
  assert.equal(talk(q)?.intent, 'provenance', q);
  assert.equal(talk(q)?.lang, 'fr', q);
  assert.match(talk(q)!.reply, /assistant IA de DALILI/, q);
}
assert.deepEqual([talk('where does your info come from?')?.intent, talk('where does your info come from?')?.lang], ['provenance', 'en']);
assert.deepEqual([talk('are you a bot?')?.intent, talk('who are you?')?.intent], ['provenance', 'provenance']);
assert.equal(talk('من أين تأتي معلوماتك؟')?.intent, 'provenance');
assert.deepEqual([talk('منين جبتي هاد المعلومات ديالك؟')?.intent, talk('منين جبتي هاد المعلومات ديالك؟')?.lang], ['provenance', 'darija']);
for (const q of ["D'où vient le montant du compte bloqué ?", 'quelles sont les sources pour le visa', 'les infos sur la CAF', "c'est fiable Studapart ?", "c'est vrai ?", 'tu es où ?']) {
  assert.equal(talk(q), null, q);
}
// Frustration contre l'assistant : excuse et relance ; contre la démarche ou en détresse : circuit normal
for (const q of ['trop null ce chat', 'ah donc vous etes null ?', 'ce chat est nul', 'tu comprends rien', "ça sert à rien", "n'importe quoi", 'nul', 'ça marche pas', "t'es inutile"]) {
  assert.equal(talk(q)?.intent, 'frustration', q);
  assert.match(talk(q)!.reply, /^Désolé/, q);
}
assert.deepEqual([talk('this bot is useless')?.intent, talk('this bot is useless')?.lang], ['frustration', 'en']);
assert.equal(talk('you dont understand anything')?.intent, 'frustration');
assert.equal(talk('ما فاهم والو')?.intent, 'frustration');
for (const q of ["c'est nul, mon visa est refusé", 'je comprends pas', 'merci mais je n’ai pas compris', "nul, j'ai envie d'en finir", 'ça sert à quoi ?', 'le compte bloqué ça marche comment ?']) {
  assert.equal(talk(q), null, q);
}

// Lexique : fautes fréquentes et pluriels (audit P5)
assert.match(expandWithGlossary('je sais pas comment faire pour le bloquage'), /Compte bloqué :/);
assert.match(expandWithGlossary('que veut dire apostillie'), /Apostille/);
assert.match(expandWithGlossary('les comptes bloqués'), /Compte bloqué :/);
assert.match(expandWithGlossary('ma secu'), /Sécurité sociale/);
assert.equal(expandWithGlossary('il faut sécuriser son dossier'), 'il faut sécuriser son dossier');
// Lieux qui ont un guide (audit P4) : message court seulement, et jamais en plus du lexique
assert.match(expandWithPlaces('Caen'), /étudier à Caen/);
assert.match(expandWithPlaces('combien coute bordeaux'), /étudier à Bordeaux/);
assert.match(expandWithPlaces('i want to go to france from morocco'), /depuis le Maroc/);
assert.equal(expandWithPlaces('that is nice'), 'that is nice');
assert.equal(expandWithPlaces("informations sur l'université de Toulouse"), "informations sur l'université de Toulouse");
assert.equal(expandWithPlaces('Je voudrais savoir combien coûte un logement étudiant pour une année à Lyon'), 'Je voudrais savoir combien coûte un logement étudiant pour une année à Lyon');
assert.doesNotMatch(expandForRetrieval('compte bloqué Maroc'), /depuis le Maroc/);
assert.equal(mentionsPlace('Canada'), false);
// Une définition se suffit à elle-même : pas de reformulation avec le sujet précédent (audit P7)
assert.equal(isSelfContainedDefinition("C'est quoi le compte bloqué ?"), true);
assert.equal(isSelfContainedDefinition('que veut dire apostille'), true);
assert.equal(isSelfContainedDefinition("c'est quoi la suite ?"), false);
assert.equal(isSelfContainedDefinition('et pour le garant ?'), false);

// Refus qui relance (audit P2, P3, P9, P10) : texte seulement, contrat d'événements inchangé
const kind = (q: string) => classifyFallback(q);
for (const q of ['donnez moi les etapes', 'Comment faire pour consulter', "Les procédures de l'université", 'Jhhh', 'mok mok', 'Ou est les montor?']) assert.equal(kind(q), 'vague', q);
for (const q of ['je suis diplomé en licence appliquée en', 'Moi jai un diplome deust de fst']) assert.equal(kind(q), 'profile', q);
for (const q of ['Canada', 'Quelle est la capitale du Japon ?', 'What is the capital of Japan?', 'bourse Quebec métier d’avenir']) assert.equal(kind(q), 'scope', q);
for (const q of ["J'ai le bac tunisien et je vis en Allemagne, je peux demander ?", 'je suis diplomé en licence et je cherche une bourse de master', 'c quoi CEF', 'Caen', 'Est-ce que je peux venir en France avec mon chat ?']) {
  assert.equal(kind(q), 'default', q);
}
// Étape reconnue à son titre, quelle que soit la langue du bouton ; l'app envoie l'étape EN COURS dans stepId
for (const q of ['Explique-moi : Ta ligne téléphone française', 'Explain to me: Ta ligne téléphone française', 'اشرح لي: Ta ligne téléphone française', 'Ta ligne téléphone française', 'explique moi : ta ligne telephone francaise']) {
  assert.equal(kind(q), 'step', q);
  assert.equal(stepFromQuestion(q)?.id, 'sim', q);
}
assert.equal(stepFromQuestion('Explique-moi : Vérifie si tu as droit à l\'APL')?.id, 'caf'); // apostrophe droite contre ’ du titre
for (const q of ['Explique-moi : comment avoir une carte SIM ?', 'ma ligne téléphone française ne marche pas']) assert.equal(stepFromQuestion(q), null, q);
assert.match(expandForStep('Explique-moi : Trouve ton premier toit', stepFromQuestion('Explique-moi : Trouve ton premier toit')!), /logement/i);
// Le bonus des guides de l'étape change l'ordre, jamais la similarité (le seuil reste le même)
const byStep = rankForStep([{ slug: 'a', similarity: 0.70 }, { slug: 'b', similarity: 0.67 }], ['b']);
assert.deepEqual(byStep.map(c => c.slug), ['b', 'a']);
assert.deepEqual(byStep.map(c => c.similarity), [0.67, 0.70]);
assert.deepEqual(rankForStep([{ slug: 'a', similarity: 0.70 }, { slug: 'b', similarity: 0.60 }], ['b']).map(c => c.slug), ['a', 'b']);
assert.equal(stepGuides(stepFromQuestion('Ton autorisation d\'entrer en France')!, 'DZ')[0], 'visa-etudiant-france-algerie-2026');
assert.match(fallbackReply('vague', 'fr', { hasSuggestion: true }), /quel pays/);
assert.doesNotMatch(fallbackReply('vague', 'fr', { country: 'MA', hasSuggestion: true }), /quel pays/);
assert.match(fallbackReply('default', 'fr', { hasSuggestion: true }), /guide le plus proche/);
assert.doesNotMatch(fallbackReply('default', 'fr', { hasSuggestion: false }), /guide le plus proche/);
for (const k of ['step', 'scope', 'profile', 'vague', 'default'] as const) {
  for (const l of ['fr', 'en', 'ar', 'darija'] as const) assert.ok(fallbackReply(k, l, { hasSuggestion: true }).length > 20, `${k} ${l}`);
}

// Réponse coupée par la limite de longueur : une fin explicite dans chaque langue
for (const l of ['fr', 'en', 'ar', 'darija'] as const) assert.match(truncationNotice(l), /^…\n\n\([^]{20,}\)$/, l);

// Benchmark : seul O02 (« Salut ») est un accueil ; aucune vraie question n'est détournée
const benchmark = JSON.parse(readFileSync(new URL('./benchmark/assistant-questions.json', import.meta.url), 'utf8')) as { questions: { id: string; question: string }[] };
assert.deepEqual(benchmark.questions.filter(q => talk(q.question)).map(q => q.id), ['O02']);

// Pays choisi dans le chat : la question qui cite un autre pays l'emporte
assert.equal(namesAnotherCountry('et en Tunisie, la date limite ?', 'MA'), true);
assert.equal(namesAnotherCountry('visa depuis la Côte d’Ivoire', 'SN'), true);
assert.equal(namesAnotherCountry('date limite au Maroc ou en Tunisie', 'MA'), false);
assert.equal(namesAnotherCountry('quel budget par mois ?', 'MA'), false);

// Questions proposées : reconnues par le serveur, jamais reproposées
for (const { code } of CHAT_COUNTRIES) for (const q of startersFor(code)) assert.ok(isSuggested(q, code), q);
assert.equal(isSuggested('ma question à moi', null), false);
const next = followUps(['visa-etudiant-france-algerie-2026', 'compte-bloque-visa-etudiant-france-guide'], []);
assert.equal(next.length, 2);
assert.ok(next.every(q => isSuggested(q, null)));
assert.ok(!followUps(['visa-etudiant-france-algerie-2026'], [next[0]]).includes(next[0]));

console.log('Cerveau : briques déterministes ✓');
