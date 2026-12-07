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

import type { DetectedLanguage } from '@/lib/assistant/language';

export type SmallTalkIntent = 'greeting' | 'thanks';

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

// Pour répondre en anglais à « hello » ou « thanks » (detectLanguage y voit du français).
const ENGLISH = setOf(['hello', 'hi', 'hey', 'howareyou', 'morning', 'evening', 'afternoon', 'thanks', 'thank', 'thx', 'ty', 'help', 'you', 'please', 'good', 'everyone']);
const FRENCH = setOf(['salut', 'slt', 'bonjour', 'bjr', 'bonsoir', 'bsr', 'coucou', 'merci', 'mrc', 'question', 'aider', 'aide', 'tous', 'beaucoup', 'toi', 'vous', 'cava', 'cv']);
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
};

/**
 * Le message n'est-il qu'une salutation, un merci ou l'annonce d'une question ?
 * `scriptLang` est la langue vue par detectLanguage() ; elle décide seulement pour l'arabe.
 */
export function detectSmallTalk(question: string, scriptLang: DetectedLanguage): SmallTalk | null {
  const tokens = words(question);
  let intent: SmallTalkIntent | null = null;

  if (tokens.length === 0) {
    // Message fait uniquement d'emojis : 👋 ou 🙋 pour bonjour, 🙏 pour merci.
    if (question.includes('🙏')) intent = 'thanks';
    else if (question.includes('👋') || question.includes('🙋')) intent = 'greeting';
  } else if (tokens.length <= MAX_WORDS && tokens.every(t => GREETINGS.has(t) || THANKS.has(t) || FILLERS.has(t))) {
    if (tokens.some(t => THANKS.has(t))) intent = 'thanks';
    else if (tokens.some(t => GREETINGS.has(t))) intent = 'greeting';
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
