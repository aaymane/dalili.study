// Texte du refus (seuil de pertinence non atteint), choisi selon la forme du message. Déterministe,
// sans IA : Claude n'est jamais appelé sous le seuil (garde-fou n° 1, answer.ts).
//
// Avant le 07/12/2026, tous les refus disaient « Je n'ai pas cette information dans nos guides. »,
// que l'étudiant ait écrit « donnez-moi les étapes », « j'ai un DEUST », « Canada » ou une vraie
// question pointue. L'audit des conversations réelles (docs/AUDIT-ASSISTANT-2026-12.md, P2, P3, P9,
// P10) montre que ce refus identique est la principale source d'impression « robotique ».
//
// Le contrat d'événements ne change pas : `{ type: 'fallback', message, suggestions, queryId }`.
// Seul `message` varie. Le site affiche ensuite les guides proposés ; l'app, le guide le plus proche,
// « Demander à un mentor » et « On l'ajoute à nos guides ».

import type { DetectedLanguage } from '@/lib/assistant/language';
import { expandWithGlossary, mentionsPlace, stepFromQuestion } from '@/lib/assistant/retrieval-hints';

export type FallbackKind = 'step' | 'scope' | 'profile' | 'vague' | 'default';

export interface FallbackContext {
  /** Pays connu (app) : inutile de le redemander. */
  country?: string | null;
  /** Au moins un guide proche est proposé sous le message. */
  hasSuggestion: boolean;
}

const norm = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9؀-ۿ]+/g, ' ')
    .trim();

const tokensOf = (text: string) => (norm(text) ? norm(text).split(' ') : []);

// Autres destinations d'études : le périmètre de DALILI est la France.
const OTHER_DESTINATIONS = new Set([
  'canada', 'quebec', 'belgique', 'suisse', 'usa', 'angleterre', 'irlande', 'allemagne', 'espagne', 'italie',
  'turquie', 'dubai', 'emirats', 'chine', 'russie', 'japon', 'coree', 'australie',
  'japan', 'germany', 'spain', 'italy', 'belgium', 'switzerland', 'england', 'uk', 'ireland', 'australia', 'china',
]);
// « Je vis en Allemagne » : un étudiant qui réside ailleurs et vise la France reste dans le périmètre.
const RESIDENCE = new Set(['vis', 'vit', 'habite', 'habites', 'reside', 'resides', 'resident', 'residente', 'residant', 'live', 'living']);
const FRANCE = new Set(['france', 'francais', 'francaise', 'french']);

// Mots qui ne portent pas le sujet : « donnez-moi les étapes » n'a qu'un mot de contenu (« étapes »).
const STOP = new Set(
  ('le la les l un une des de du d a au aux en et ou où pour par sur dans avec moi me m je j tu te t vous nous il elle on ' +
    'ce c ca cela est sont etre faire fait fais comment quoi que qu qui quel quelle quels quelles combien donner donne ' +
    'donnez donnes svp stp merci bonjour salut s il plait peux peut pouvez puis veux voudrais aimerais besoin dois doit ' +
    'faut est-ce estce y a-t-il mon ma mes ton ta tes son sa ses notre votre leur leurs oui non ok please the a an of ' +
    'to for i me my you is are how what where give tell').split(' ')
);

const INTERROGATIVE = /\?|\b(comment|combien|quel|quelle|quels|quelles|pourquoi|quand|est ce|estce|peux|puis|peut|faut|dois|ou|how|what|where|when|why|can)\b/;
const NEED = /\b(cherche|veux|voudrais|aimerais|souhaite|besoin|compte|vise|want|looking|need)\b/;
const PROFILE_START = /^(moi )?(je suis|j ai|jai|je possede|mon diplome|je viens|je m appelle|je fais|je prepare|i am|i have|i m)\b/;

/**
 * Forme du message refusé. L'ordre compte : étape, périmètre, profil, message vague, défaut.
 * L'étape se reconnaît à son titre (bouton « Explique-moi » de l'app), pas à `context.stepId`, qui
 * désigne l'étape en cours de l'étudiant (voir stepFromQuestion).
 */
export function classifyFallback(question: string): FallbackKind {
  const text = norm(question);
  const tokens = tokensOf(question);

  if (stepFromQuestion(question)) return 'step';

  if (tokens.some(t => OTHER_DESTINATIONS.has(t)) && !tokens.some(t => FRANCE.has(t)) && !tokens.some(t => RESIDENCE.has(t))) {
    return 'scope';
  }

  if (PROFILE_START.test(text) && !INTERROGATIVE.test(` ${question.toLowerCase()} `) && !NEED.test(text)) return 'profile';

  const content = new Set(tokens.filter(t => !STOP.has(t) && t.length > 1));
  if (content.size <= 2 && expandWithGlossary(question) === question && !mentionsPlace(question)) return 'vague';

  return 'default';
}

type Texts = Record<DetectedLanguage, string>;

const NEAREST: Texts = {
  fr: ' Le guide le plus proche est proposé ci-dessous.',
  en: ' The closest guide is suggested below.',
  ar: ' أقترح عليك أقرب دليل أدناه.',
  darija: ' اقترحت عليك أقرب دليل لتحت.',
};

const MESSAGES: Record<FallbackKind, Texts> = {
  default: {
    fr: "Je n'ai pas trouvé de réponse fiable à cette question dans nos guides, et je préfère ne pas inventer.",
    en: "I couldn't find a reliable answer to this question in our guides, and I'd rather not make one up.",
    ar: 'لم أجد جوابًا موثوقًا لهذا السؤال في أدلتنا، وأفضّل ألّا أخترع جوابًا.',
    darija: 'ما لقيتش جواب مضمون على هاد السؤال ف الأدلة ديالنا، وكنفضل ما نخترعش.',
  },
  vague: {
    fr: "Je n'ai pas bien compris ce que tu cherches. Tu parles de quelle étape : Campus France, visa, logement, banque, CAF, titre de séjour… ?",
    en: "I didn't quite get what you're looking for. Which step do you mean: Campus France, visa, housing, bank, CAF, residence permit…?",
    ar: 'لم أفهم جيدًا ما تبحث عنه. عن أي مرحلة تتحدث: Campus France، التأشيرة، السكن، البنك، CAF، بطاقة الإقامة…؟',
    darija: 'ما فهمتش مزيان شنو كتقلب عليه. على اينا مرحلة كتهضر: Campus France، الفيزا، السكن، البنك، CAF، لاكارط دو سيجور…؟',
  },
  profile: {
    fr: "Merci pour ces précisions. Qu'est-ce que tu veux faire en France avec ce parcours : t'inscrire en licence ou en master, trouver une bourse, préparer ton visa… ? Pose-moi ta question en une phrase et je te réponds à partir de nos guides.",
    en: 'Thanks for the details. What do you want to do in France with this background: apply for a bachelor or a master, find a scholarship, prepare your visa…? Ask me your question in one sentence and I will answer from our guides.',
    ar: 'شكرًا على هذه التوضيحات. ماذا تريد أن تفعل في فرنسا بهذا المسار: التسجيل في الإجازة أو الماستر، إيجاد منحة، تحضير التأشيرة…؟ اطرح سؤالك في جملة واحدة وسأجيبك انطلاقًا من أدلتنا.',
    darija: 'شكرا على هاد التوضيحات. شنو بغيتي دير ف فرنسا بهاد المسار: تسجل ف الليسانس ولا الماستر، تلقى منحة، توجد الفيزا…؟ سولني ف جملة وحدة ونجاوبك من الأدلة ديالنا.',
  },
  scope: {
    fr: 'Je réponds uniquement aux questions sur les études en France (Campus France, visa, logement, aides…). Pour un autre pays ou un autre sujet, je ne peux pas te répondre de façon fiable. Si ta question concerne tes études en France, précise-la et je réessaie.',
    en: "I only answer questions about studying in France (Campus France, visa, housing, financial aid…). For another country or topic, I can't give you a reliable answer. If your question is about studying in France, tell me more and I'll try again.",
    ar: 'أجيب فقط عن الأسئلة المتعلقة بالدراسة في فرنسا (Campus France، التأشيرة، السكن، المساعدات…). بالنسبة لبلد أو موضوع آخر، لا أستطيع أن أجيبك بشكل موثوق. إذا كان سؤالك عن دراستك في فرنسا، وضّحه وسأحاول من جديد.',
    darija: 'كنجاوب غير على الأسئلة ديال القراية ف فرنسا (Campus France، الفيزا، السكن، المساعدات…). على شي بلاد أخرى ولا شي موضوع آخر، ما نقدرش نجاوبك بجواب مضمون. إلا كان السؤال على القراية ديالك ف فرنسا، وضحو ليا ونعاود نحاول.',
  },
  step: {
    fr: "Je n'ai pas encore de guide détaillé sur cette étape.",
    en: "I don't have a detailed guide on this step yet.",
    ar: 'ليس لدي بعد دليل مفصل عن هذه المرحلة.',
    darija: 'ما عنديش باقي دليل مفصل على هاد المرحلة.',
  },
};

const ASK_COUNTRY: Texts = {
  fr: ' Et tu viens de quel pays ?',
  en: ' And which country are you applying from?',
  ar: ' ومن أي بلد أنت؟',
  darija: ' ومن اينا بلاد نتا؟',
};

const RETRY: Texts = {
  fr: ' Si tu précises ton pays et ton étape (visa, logement, CAF…), je peux réessayer.',
  en: ' If you tell me your country and your step (visa, housing, CAF…), I can try again.',
  ar: ' إذا حددت بلدك والمرحلة (التأشيرة، السكن، CAF…)، يمكنني أن أحاول من جديد.',
  darija: ' إلا حددتي البلاد ديالك والمرحلة (الفيزا، السكن، CAF…)، نقدر نعاود نحاول.',
};

/** Le texte du refus, dans la langue détectée. */
export function fallbackReply(kind: FallbackKind, lang: DetectedLanguage, ctx: FallbackContext): string {
  let text = MESSAGES[kind][lang];
  if (kind === 'vague' && !ctx.country) text += ASK_COUNTRY[lang];
  if ((kind === 'default' || kind === 'step') && ctx.hasSuggestion) text += NEAREST[lang];
  if (kind === 'default') text += RETRY[lang];
  return text;
}

const TRUNCATED: Texts = {
  fr: '…\n\n(Réponse trop longue, coupée ici : la suite est dans le guide ci-dessous.)',
  en: '…\n\n(This answer was too long and was cut here: the rest is in the guide below.)',
  ar: '…\n\n(الجواب طويل جدًا وتوقف هنا: التتمة في الدليل أدناه.)',
  darija: '…\n\n(الجواب طويل بزاف وتقطع هنا: الباقي كاين ف الدليل لتحت.)',
};

/** Fin d'une réponse coupée par la limite de longueur (answer.ts) : jamais une phrase en suspens. */
export function truncationNotice(lang: DetectedLanguage): string {
  return TRUNCATED[lang];
}

// Claude injoignable (crédit épuisé, panne, surcharge) alors que la recherche a trouvé des guides au-dessus
// du seuil. Du 07/12/2026 au rechargement du crédit, chaque vraie question recevait « Erreur pendant la
// génération de la réponse » : une impasse. Les guides trouvés sont proposés sous ce message (site : jusqu'à
// trois ; app : le plus proche, avec « Demander à un mentor »).
const UNAVAILABLE: Texts = {
  fr: 'Je ne peux pas rédiger de réponse pour le moment. Le guide DALILI le plus proche de ta question est proposé ci-dessous, avec ses sources officielles. Tu peux aussi réessayer un peu plus tard.',
  en: "I can't write an answer right now. The DALILI guide closest to your question is suggested below, with its official sources. You can also try again a little later.",
  ar: 'لا أستطيع كتابة جواب في الوقت الحالي. أقترح عليك أدناه أقرب دليل من DALILI لسؤالك، مع مصادره الرسمية. يمكنك أيضًا المحاولة من جديد بعد قليل.',
  darija: 'ما نقدرش نكتب جواب دابا. اقترحت عليك لتحت أقرب دليل ديال DALILI للسؤال ديالك، مع المصادر الرسمية ديالو. تقدر حتى تعاود تحاول من بعد شوية.',
};

/** Texte affiché à la place d'une réponse quand Claude ne répond pas (answer.ts), avant tout texte visible. */
export function unavailableReply(lang: DetectedLanguage): string {
  return UNAVAILABLE[lang];
}
