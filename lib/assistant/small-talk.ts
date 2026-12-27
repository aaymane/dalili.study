// Réponses d'accueil fixes, sans recherche ni appel à l'IA (docs/GUIDES-A-ECRIRE.md §4).
//
// Avant : « Saluut » partait dans la recherche, restait sous le seuil et l'étudiant lisait
// « Je n'ai pas cette information dans nos guides » suivi de 3 guides sans rapport, souvent
// dès son tout premier message dans l'app.
//
// Règle volontairement étroite : le message ne doit contenir QUE des mots d'accueil, de
// remerciement ou de liaison (« salut », « bonjour à tous », « merci beaucoup », « salam
// alaykoum », « j'ai une question »…). Un seul mot hors liste (« Salut, combien coûte le
// compte bloqué ? ») et le message suit le circuit normal : recherche, seuil, génération.
//
// Ces échanges sont journalisés avec model = 'small-talk' pour les sortir des taux de refus
// (admin, requête de suivi), et ne consomment pas le quota quotidien de l'app.
//
// Depuis le 07/12/2026 (audit des conversations réelles, docs/AUDIT-ASSISTANT-2026-12.md P1), deux
// intentions de plus, avec la même règle étroite :
//  - « provenance » : « d'où viennent tes infos ? », « tu es une IA ? ». Question de confiance, à ne
//    jamais refuser. Un seul terme du domaine (« d'où vient le montant du compte bloqué ? ») et le
//    message suit le circuit normal ;
//  - « frustration » : « trop nul ce chat », « tu comprends rien ». Excuse, puis relance en une phrase.
//    Jamais si la détection de détresse se déclenche : la carte 3114 passe avant tout. Une frustration
//    contre la démarche (« c'est nul, mon visa est refusé ») contient un terme du domaine et suit le
//    circuit normal.

import type { DetectedLanguage } from '@/lib/assistant/language';
import { detectDistress } from '@/lib/assistant/flags';

export type SmallTalkIntent = 'greeting' | 'thanks' | 'provenance' | 'frustration';

export interface SmallTalk {
  intent: SmallTalkIntent;
  lang: DetectedLanguage;
  reply: string;
}

/** Valeur de la colonne assistant_queries.model pour ces réponses fixes. */
export const SMALL_TALK_MODEL = 'small-talk';

const MAX_WORDS = 10;

/**
 * Minuscules, sans accents ni voyelles arabes, ponctuation et emojis retirés, lettres latines
 * répétées réduites (« saluuut » → « salut », « merciii » → « merci »). Les chiffres restent des
 * mots : « Salut 2027 » n'est pas qu'un salut. Le dictionnaire passe par la même fonction, donc
 * « hello » et « helo » se rejoignent.
 */
function words(text: string): string[] {
  const s = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0622\u0623\u0625]/g, '\u0627')
    .replace(/[\u060C\u061B\u061F\u066A-\u066D\u06D4]/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\bca va\b/g, 'cava')
    .replace(/\bhow are (?:you|u)\b/g, 'howareyou')
    .trim();
  return s ? s.split(' ') : [];
}

const setOf = (list: string[]) => new Set(list.flatMap(words));

const GREETINGS = setOf([
  'salut', 'slt', 'bonjour', 'bjr', 'bonsoir', 'bsr', 'coucou', 'cc', 'yo', 'wesh', 'cava', 'cv',
  'hello', 'hi', 'hey', 'hola', 'howareyou', 'morning', 'evening', 'afternoon',
  'salam', 'slm', 'salamu', 'salamou', 'assalam', 'assalamu', 'assalamou', 'marhaba', 'ahlan', 'ahla',
  'السلام', 'سلام', 'مرحبا', 'اهلا', 'هاي', 'صباح', 'مساء',
  // « J'ai une question », « tu peux m'aider ? » : l'étudiant annonce sa question sans la poser.
  'question', 'aider', 'aide', 'help',
]);

const THANKS = setOf([
  'merci', 'mrc', 'mci', 'mersi', 'thanks', 'thank', 'thx', 'ty',
  'choukran', 'chokran', 'choukrane', 'chokrane', 'shukran', 'shokran',
  'شكرا', 'يعطيك',
]);

const FILLERS = setOf([
  'a', 'tous', 'tout', 'toutes', 'le', 'la', 'les', 'monde', 'vous', 'toi', 'te', 'tu', 'dalili',
  'gars', 'beaucoup', 'bcp', 'infiniment', 'encore', 'bien', 'bon', 'bonne', 'journee', 'soiree',
  'super', 'top', 'parfait', 'genial', 'ok', 'okay', 'd', 'accord', 'mon', 'ami', 'amie', 'frere',
  'khoya', 'bro', 'comment', 'j', 'ai', 'une', 'petite', 'svp', 'stp', 'peux', 'pourrais', 'm',
  'you', 'u', 'so', 'much', 'very', 'lot', 'for', 'everyone', 'all', 'there', 'good', 'me', 'can',
  'could', 'i', 'have', 'need', 'please', 'alaykum', 'alaykoum', 'alikoum', 'aleykoum', 'aleykum',
  'alaikum', 'alikom', 'alaykom', 'wa', 'rahmatullah', 'wabarakatuh',
  'عليكم', 'وعليكم', 'ورحمة', 'الله', 'وبركاته', 'جزيلا', 'بزاف', 'الخير', 'النور', 'الصحة',
  'لك', 'ليك', 'بيك', 'خويا', 'و',
]);

// « D'où viennent tes infos ? », « tu es une IA ? » : tous les mots doivent venir de cette liste (ou des
// listes d'accueil), et au moins un mot de PROVENANCE_CORE doit être présent.
const PROVENANCE = setOf([
  'source', 'sources', 'info', 'infos', 'information', 'informations', 'donnee', 'donnees', 'fiable', 'fiables',
  'fiabilite', 'verifie', 'verifies', 'verifiee', 'verifiees', 'vrai', 'vraies', 'sur', 'sure', 'viennent', 'vient',
  'provient', 'proviennent', 'recupere', 'recuperes', 'recuperez', 'trouve', 'trouves', 'prends', 'tires', 'sort',
  'sortent', 'ou', 'd', 'de', 'des', 'du', 'quelle', 'quelles', 'quel', 'quels', 'sont', 'est', 'es', 'etes', 'c',
  'ce', 'que', 'qui', 'quoi', 't', 'cree', 'creee', 'crees', 'fait', 'developpe', 'ia', 'intelligence',
  'artificielle', 'robot', 'bot', 'chatbot', 'chatgpt', 'gpt', 'claude', 'humain', 'humaine', 'vraie', 'personne',
  'tes', 'ton', 'ta', 'vos', 'votre', 'reponses', 'reponse', 'tu', 'un',
  'where', 'does', 'do', 'your', 'come', 'from', 'get', 'what', 'are', 'is', 'who', 'made', 'built', 'ai', 'human',
  'real', 'reliable', 'trust', 'answers', 'a', 'an', 'you',
  'من', 'اين', 'تاتي', 'معلوماتك', 'معلومات', 'المعلومات', 'مصادرك', 'مصادر', 'مصدر', 'ما', 'هي', 'هل', 'انت',
  'روبوت', 'ذكاء', 'اصطناعي', 'موثوق', 'موثوقة', 'منين', 'كتجيب', 'جبتي', 'هاد', 'هذه', 'شكون', 'صاوبك', 'ديالك',
]);
const PROVENANCE_CORE = setOf([
  'source', 'sources', 'fiable', 'fiables', 'fiabilite', 'viennent', 'vient', 'provient', 'proviennent', 'recupere',
  'recuperes', 'recuperez', 'tires', 'ia', 'robot', 'bot', 'chatbot', 'chatgpt', 'gpt', 'claude', 'humain', 'humaine',
  'cree', 'creee', 'reliable', 'human', 'made', 'built', 'come',
  'مصادرك', 'مصادر', 'مصدر', 'روبوت', 'ذكاء', 'موثوق', 'موثوقة', 'منين', 'جبتي', 'شكون', 'صاوبك', 'تاتي',
]);

// « Trop nul ce chat », « tu comprends rien » : mêmes contraintes ; isFrustration() décide.
const FRUSTRATION = setOf([
  'nul', 'nuls', 'nulle', 'nulles', 'naze', 'pourri', 'inutile', 'inutiles', 'bete', 'debile', 'merde', 'wtf',
  'ce', 'cet', 'cette', 'chat', 'chatbot', 'bot', 'assistant', 'robot', 'ia', 'site', 'appli', 'app', 'outil', 'truc',
  'tu', 't', 'es', 'vous', 'etes', 'c', 'est', 'ca', 'sa', 'sert', 'a', 'rien', 'du', 'tout', 'n', 'ne', 'pas',
  'jamais', 'trop', 'vraiment', 'completement', 'grave', 'franchement', 'serieux', 'serieusement', 'quoi', 'importe',
  'ah', 'donc', 'alors', 'bah', 'ben', 'pf', 'mdr', 'lol', 'oh', 'comprends', 'comprend', 'captes', 'capte', 'pige',
  'piges', 'marche', 'fonctionne', 'tres', 'nimporte',
  'you', 'are', 're', 'this', 'is', 'so', 'really', 'the', 's', 'it', 'its', 'don', 'dont', 'doesn', 'not',
  'never', 'understand', 'anything', 'work', 'works', 'at', 'all', 'useless', 'stupid', 'dumb', 'sucks', 'terrible',
  'trash', 'bad', 'very',
  'انت', 'نتا', 'هذا', 'هاد', 'الشات', 'ما', 'والو', 'فاهم', 'كتفهم', 'كتفهمش', 'خايب', 'تافه', 'غبي', 'بزاف', 'والله',
]);
const INSULTS = setOf([
  'nul', 'nuls', 'nulle', 'nulles', 'naze', 'pourri', 'inutile', 'inutiles', 'bete', 'debile', 'merde', 'wtf',
  'nimporte', 'useless', 'stupid', 'dumb', 'sucks', 'terrible', 'trash', 'bad', 'خايب', 'تافه', 'غبي',
]);

function isFrustration(tokens: string[]): boolean {
  const has = (...w: string[]) => w.some(x => tokens.includes(x));
  if (tokens.some(t => INSULTS.has(t))) return true;
  if (has('importe') && has('n')) return true; // « n'importe quoi »
  if (has('sert') && has('rien')) return true; // « ça sert à rien »
  if (has('comprends', 'comprend', 'captes', 'capte', 'pige', 'piges') && has('rien', 'pas', 'jamais') && has('tu', 't', 'vous')) return true;
  if (has('marche', 'fonctionne') && has('pas', 'jamais', 'rien')) return true;
  if (has('understand') && has('don', 'dont', 'doesn', 'not', 'never')) return true;
  if (has('فاهم', 'كتفهم', 'كتفهمش') && has('ما', 'والو')) return true;
  return false;
}

/** « Qui es-tu ? », « vous êtes qui ? », « who are you ? », « are you an AI ? » */
function isWhoAreYou(tokens: string[]): boolean {
  const has = (...w: string[]) => w.some(x => tokens.includes(x));
  // « ai » seul serait aussi le « j'ai » français : l'anglais « AI » n'est retenu qu'avec « you ».
  return (has('qui') && has('es', 'etes') && has('tu', 'vous')) || (has('who', 'ai') && has('you'));
}

// Pour répondre en anglais à « hello » ou « thanks » (detectLanguage y voit du français).
const ENGLISH = setOf([
  'hello', 'hi', 'hey', 'howareyou', 'morning', 'evening', 'afternoon', 'thanks', 'thank', 'thx', 'ty', 'help', 'you',
  'please', 'good', 'everyone', 'where', 'your', 'come', 'from', 'what', 'who', 'made', 'built', 'reliable',
  'useless', 'stupid', 'dumb', 'sucks', 'understand', 'this', 'does', 'doesn', 'dont', 'answers',
]);
const FRENCH = setOf([
  'salut', 'slt', 'bonjour', 'bjr', 'bonsoir', 'bsr', 'coucou', 'merci', 'mrc', 'question', 'aider', 'aide', 'tous',
  'beaucoup', 'toi', 'vous', 'cava', 'cv', 'tu', 'tes', 'ton', 'vos', 'viennent', 'vient', 'recupere', 'fiable',
  'nul', 'inutile', 'comprends', 'rien', 'ce', 'est', 'infos', 'reponses',
]);
const SALAM = setOf(['salam', 'slm', 'salamu', 'salamou', 'assalam', 'assalamu', 'assalamou']);

const REPLIES: Record<SmallTalkIntent, Record<DetectedLanguage, string>> = {
  greeting: {
    fr: 'Salut ! Pose-moi ta question sur tes études en France : visa, logement, budget…',
    en: 'Hi! Ask me your question about studying in France: visa, housing, budget…',
    ar: 'مرحبًا! اطرح سؤالك حول دراستك في فرنسا: التأشيرة، السكن، الميزانية…',
    darija: 'مرحبا! سولني على القراية ديالك ف فرنسا: الفيزا، السكن، الميزانية…',
  },
  thanks: {
    fr: 'Avec plaisir ! Si tu as une autre question sur tes études en France, je suis là.',
    en: "You're welcome! If you have another question about studying in France, I'm here.",
    ar: 'على الرحب والسعة! إذا كان لديك سؤال آخر حول دراستك في فرنسا، فأنا هنا.',
    darija: 'بلا جميل! إلا كان عندك شي سؤال آخر على القراية ف فرنسا، أنا هنا.',
  },
  provenance: {
    fr: "Je suis l'assistant IA de DALILI. Je réponds uniquement à partir des guides DALILI, rédigés à partir des sources officielles (Campus France, France-Visas, service-public.fr…) et datés. Chaque réponse cite le guide utilisé : ouvre-le pour voir ses sources et sa date de mise à jour. Si nos guides ne couvrent pas une question, je te le dis plutôt que d'inventer. Pour une décision importante, vérifie toujours sur le site officiel cité.",
    en: "I'm DALILI's AI assistant. I only answer from DALILI's guides, which are written from official sources (Campus France, France-Visas, service-public.fr…) and dated. Every answer cites the guide it used: open it to see its sources and when it was last updated. If our guides don't cover a question, I tell you instead of making something up. For an important decision, always check the official website cited.",
    ar: 'أنا المساعد الذكي (ذكاء اصطناعي) لـ DALILI. أجيب فقط انطلاقًا من أدلة DALILI، المكتوبة اعتمادًا على المصادر الرسمية (Campus France وFrance-Visas وservice-public.fr…) والمؤرخة. كل إجابة تذكر الدليل المستعمل: افتحه لترى مصادره وتاريخ تحديثه. إذا لم تغطِّ أدلتنا سؤالًا ما، أخبرك بذلك بدل أن أخترع جوابًا. قبل أي قرار مهم، تحقق دائمًا من الموقع الرسمي المذكور.',
    darija: 'أنا المساعد ديال DALILI بالذكاء الاصطناعي. كنجاوب غير من الأدلة ديال DALILI، اللي مكتوبين من المصادر الرسمية (Campus France وFrance-Visas وservice-public.fr…) وفيهم التاريخ. كل جواب كيذكر الدليل اللي خدمت بيه: حلو باش تشوف المصادر ديالو وفوقاش تحدّث. إلا ما كانش الجواب ف الأدلة ديالنا، كنقولها ليك عوض ما نخترع. قبل شي قرار مهم، ديما تأكد من الموقع الرسمي المذكور.',
  },
  frustration: {
    fr: "Désolé, je n'ai pas réussi à t'aider. Dis-moi en une phrase ce que tu cherches et depuis quel pays, par exemple : « Combien faut-il sur le compte bloqué depuis le Maroc ? ». Je réponds seulement à partir des guides DALILI : si le sujet n'y est pas, je préfère te le dire plutôt que d'inventer.",
    en: "Sorry I couldn't help. Tell me in one sentence what you're looking for and which country you're applying from, for example: \"How much do I need in the blocked account from Morocco?\". I only answer from DALILI's guides: if the topic isn't covered, I'd rather tell you than make something up.",
    ar: 'آسف، لم أتمكن من مساعدتك. اكتب لي في جملة واحدة ما تبحث عنه ومن أي بلد، مثلًا: «كم يجب أن يكون في الحساب المجمد من المغرب؟». أجيب فقط انطلاقًا من أدلة DALILI: إذا لم يكن الموضوع فيها، أفضّل أن أخبرك بدل أن أخترع جوابًا.',
    darija: 'سمح ليا، ما قدرتش نعاونك. كتب ليا ف جملة وحدة شنو كتقلب عليه ومن اينا بلاد، بحال: «شحال خاص ف الكونط بلوكي من المغرب؟». كنجاوب غير من الأدلة ديال DALILI: إلا ما كانش الموضوع فيهم، نفضل نقولها ليك عوض ما نخترع.',
  },
};

/**
 * Le message n'est-il qu'une salutation, un merci, l'annonce d'une question, une question sur
 * l'origine des réponses ou une frustration contre l'assistant ?
 * `scriptLang` est la langue vue par detectLanguage() ; elle décide seulement pour l'arabe.
 */
export function detectSmallTalk(question: string, scriptLang: DetectedLanguage): SmallTalk | null {
  const tokens = words(question);
  let intent: SmallTalkIntent | null = null;
  const known = (t: string) => GREETINGS.has(t) || THANKS.has(t) || FILLERS.has(t) || PROVENANCE.has(t) || FRUSTRATION.has(t);

  if (tokens.length === 0) {
    // Message fait uniquement d'emojis : 👋 ou 🙋 pour bonjour, 🙏 pour merci.
    if (question.includes('🙏')) intent = 'thanks';
    else if (question.includes('👋') || question.includes('🙋')) intent = 'greeting';
  } else if (tokens.length <= MAX_WORDS && tokens.every(known)) {
    if (isFrustration(tokens)) intent = detectDistress(question) ? null : 'frustration';
    else if (tokens.some(t => PROVENANCE_CORE.has(t)) || isWhoAreYou(tokens)) intent = 'provenance';
    else if (tokens.some(t => THANKS.has(t))) intent = 'thanks';
    // « cc » (coucou) devient « c » une fois normalisé : seul, c'est un salut ; dans « c'est vrai ? », non.
    else if (tokens.some(t => GREETINGS.has(t) && (t !== 'c' || tokens.length === 1))) intent = 'greeting';
  }
  if (!intent) return null;

  const arabic = scriptLang === 'ar' || scriptLang === 'darija';
  const lang: DetectedLanguage = arabic
    ? scriptLang
    : tokens.some(t => ENGLISH.has(t)) && !tokens.some(t => FRENCH.has(t))
      ? 'en'
      : 'fr';

  let reply = REPLIES[intent][lang];
  if (intent === 'greeting') {
    if (arabic && tokens.includes('السلام')) reply = reply.replace(/^[^!]+!/, 'وعليكم السلام!');
    else if (lang === 'fr' && tokens.some(t => SALAM.has(t))) reply = reply.replace(/^Salut !/, 'Salam !');
  }
  return { intent, lang, reply };
}
