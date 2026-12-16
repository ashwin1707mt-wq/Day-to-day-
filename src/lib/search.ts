import { CATEGORIES, TOOLS } from '@/src/data/toolsCatalog';
import { Language, ToolMeta, ToolSortOption } from '@/src/types';

/**
 * Maps common real-world user problems & intent phrases (English & Tamil)
 * directly to the most helpful EverydayHub tool IDs.
 */
const INTENT_PHRASE_MATCHES: { phrases: string[]; toolIds: string[] }[] = [
  {
    phrases: [
      'reduce image size',
      'compress photo',
      'shrink photo',
      'reduce photo size',
      'smaller image',
      'photo kb',
      'பட அளவு குறை',
      'படம் சுருக்கு',
    ],
    toolIds: ['image-compressor', 'image-resizer'],
  },
  {
    phrases: ['passport photo', 'resize photo', 'change image dimensions', 'பாஸ்போர்ட் அளவு'],
    toolIds: ['image-resizer', 'image-cropper'],
  },
  {
    phrases: ['combine pdf', 'join pdf', 'merge pdf', 'attach pdf', 'pdf இணை'],
    toolIds: ['pdf-merger'],
  },
  {
    phrases: ['extract pdf', 'remove pdf pages', 'cut pdf', 'split pdf', 'pdf பிரி'],
    toolIds: ['pdf-splitter'],
  },
  {
    phrases: ['photo to pdf', 'photos to pdf', 'scan to pdf', 'jpg to pdf', 'png to pdf'],
    toolIds: ['image-to-pdf'],
  },
  {
    phrases: ['pdf to jpg', 'pdf to png', 'pdf to photo', 'pdf to image'],
    toolIds: ['pdf-to-image'],
  },
  {
    phrases: ['home loan', 'car loan', 'personal loan', 'monthly loan', 'emi', 'கடன் வட்டி'],
    toolIds: ['emi-calculator'],
  },
  {
    phrases: ['gst', 'tax', 'cgst', 'sgst', 'igst', 'bill tax', 'ஜிஎஸ்டி', 'வரி'],
    toolIds: ['gst-calculator'],
  },
  {
    phrases: ['how far', 'distance', 'travel time', 'directions', 'reach', 'google map', 'தூரம்'],
    toolIds: ['quick-place-distance', 'gps-tracking-agent'],
  },
  {
    phrases: ['gps', 'my location', 'coordinates', 'track route', 'gpx', 'இருப்பிடம்'],
    toolIds: ['gps-tracking-agent'],
  },
  {
    phrases: ['caller', 'phone number', 'mobile number', 'lost phone', 'தொலைபேசி எண்'],
    toolIds: ['phone-number-tracker'],
  },
  {
    phrases: ['period', 'cycle', 'menstrual', 'ovulation', 'period reminder', 'மாதவிடாய்'],
    toolIds: ['period-tracker'],
  },
  {
    phrases: ['create survey', 'make form', 'poll', 'questionnaire', 'collect feedback', 'கருத்துக்கணிப்பு'],
    toolIds: ['survey-creator'],
  },
  {
    phrases: ['read aloud', 'listen text', 'speak text', 'audio reader', 'குரல் படி'],
    toolIds: ['text-to-speech'],
  },
  {
    phrases: ['voice typing', 'dictate', 'speak to write', 'speech to text', 'குரல் தட்டச்சு'],
    toolIds: ['speech-to-text'],
  },
  {
    phrases: ['doubt', 'study help', 'ask voice', 'voice assistant', 'சந்தேகம்'],
    toolIds: ['voice-doubt-assistant'],
  },
  {
    phrases: ['translate', 'hindi', 'telugu', 'malayalam', 'kannada', 'spanish', 'மொழிபெயர்'],
    toolIds: ['multi-language-translator'],
  },
  {
    phrases: ['strong password', 'generate password', 'random password', 'கடவுச்சொல்'],
    toolIds: ['password-generator'],
  },
  {
    phrases: ['upi qr', 'wifi qr', 'qr code', 'barcode', 'க்யூஆர்'],
    toolIds: ['qr-code-generator'],
  },
  {
    phrases: ['contrast', 'wcag', 'low vision', 'accessibility colour', 'மாறுபாடு'],
    toolIds: ['high-contrast-mode', 'colour-picker'],
  },
  {
    phrases: ['bigger text', 'increase font', 'zoom text', 'small text', 'எழுத்து அளவு'],
    toolIds: ['font-size-controller', 'reading-mode'],
  },
  {
    phrases: ['count words', 'essay words', 'character count', 'சொல் எண்ணிக்கை'],
    toolIds: ['word-counter'],
  },
  {
    phrases: ['remove duplicates', 'clean spaces', 'sort lines', 'remove blank lines'],
    toolIds: ['text-formatter'],
  },
  {
    phrases: ['uppercase', 'lowercase', 'capitalize', 'title case', 'camel case'],
    toolIds: ['text-case-converter'],
  },
  {
    phrases: ['what to eat', 'help me decide', 'pick random', 'spin wheel'],
    toolIds: ['decision-picker'],
  },
  {
    phrases: ['dice', 'coin flip', 'coin toss', 'lucky number', 'raffle'],
    toolIds: ['random-number-generator'],
  },
  {
    phrases: ['grocery list', 'shopping list', 'kirana', 'மளிகை'],
    toolIds: ['shopping-checklist'],
  },
  {
    phrases: ['cups to ml', 'grams', 'baking', 'cooking unit', 'சமையல் அளவு'],
    toolIds: ['recipe-measurement-converter'],
  },
  {
    phrases: ['college grade', 'cgpa', 'gpa', 'anna university', 'மதிப்பெண்'],
    toolIds: ['gpa-cgpa-calculator'],
  },
  {
    phrases: ['working days', 'days left', 'count days', 'date difference', 'நாட்கள்'],
    toolIds: ['days-between-dates', 'exam-countdown-calculator'],
  },
  {
    phrases: ['petrol', 'diesel', 'mileage', 'fuel cost', 'பெட்ரோல்'],
    toolIds: ['fuel-cost-calculator'],
  },
];

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'to',
  'for',
  'of',
  'in',
  'on',
  'with',
  'my',
  'i',
  'need',
  'want',
  'how',
  'is',
  'tool',
  'app',
  'online',
  'free',
]);

export function searchTools(query: string): ToolMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;

  const categoryNameMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    categoryNameMap.set(
      cat.id,
      `${cat.name.en} ${cat.name.ta} ${cat.description.en}`.toLowerCase()
    );
  }

  // Collect intent boost per tool
  const intentScores = new Map<string, number>();
  for (const entry of INTENT_PHRASE_MATCHES) {
    const matchedPhrase = entry.phrases.some(
      (phrase) => q.includes(phrase) || phrase.includes(q)
    );
    if (matchedPhrase) {
      entry.toolIds.forEach((id, idx) => {
        const boost = idx === 0 ? 90 : 60;
        intentScores.set(id, Math.max(intentScores.get(id) || 0, boost));
      });
    }
  }

  const rawTokens = q.split(/\s+/).filter(Boolean);
  const meaningfulTokens = rawTokens.filter((token) => !STOP_WORDS.has(token));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  const scored: { tool: ToolMeta; score: number }[] = [];

  for (const tool of TOOLS) {
    const nameEn = tool.name.en.toLowerCase();
    const nameTa = tool.name.ta.toLowerCase();
    const nameCombo = `${nameEn} ${nameTa}`;
    const keywordsText = tool.keywords.join(' ').toLowerCase();
    const descText = `${tool.description.en} ${tool.description.ta}`.toLowerCase();
    const instText = `${tool.instructions.en} ${tool.instructions.ta}`.toLowerCase();
    const catText = categoryNameMap.get(tool.category) || '';
    const fullHaystack = `${nameCombo} ${keywordsText} ${descText} ${instText} ${catText}`;

    let score = intentScores.get(tool.id) || 0;

    if (tool.id === q || nameEn === q || nameTa === q) {
      score += 150;
    } else if (nameEn.startsWith(q) || nameTa.startsWith(q)) {
      score += 95;
    } else if (nameCombo.includes(q)) {
      score += 75;
    }

    let matchedTokenCount = 0;
    let nameOrKeywordMatches = 0;

    for (const token of tokens) {
      if (fullHaystack.includes(token)) {
        matchedTokenCount += 1;
        if (nameCombo.includes(token) || keywordsText.includes(token)) {
          nameOrKeywordMatches += 1;
        }
      }
    }

    const allTokensMatch = matchedTokenCount === tokens.length;
    if (allTokensMatch) {
      score += 50 + nameOrKeywordMatches * 18;
    } else if (tokens.length > 1 && matchedTokenCount >= Math.ceil(tokens.length * 0.65) && score > 0) {
      // Partial token overlap boosts already relevant intent matches
      score += matchedTokenCount * 12;
    } else if (tokens.length >= 3 && matchedTokenCount >= tokens.length - 1 && nameOrKeywordMatches >= 2) {
      // Natural-language problem sentence like "make my image kb smaller"
      score += 24 + nameOrKeywordMatches * 10;
    }

    if (score > 0) {
      scored.push({ tool, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.tool.popular ? 1 : 0) - (a.tool.popular ? 1 : 0);
  });

  return scored.map((item) => item.tool);
}

export function sortTools(
  tools: ToolMeta[],
  sortBy: ToolSortOption,
  options: {
    lang: Language;
    usageCounts: Record<string, number>;
    recentTools?: string[];
  }
): ToolMeta[] {
  const copy = [...tools];

  switch (sortBy) {
    case 'most-used': {
      const recentIndex = new Map<string, number>();
      (options.recentTools || []).forEach((id, idx) => recentIndex.set(id, idx));

      return copy.sort((a, b) => {
        const countDiff = (options.usageCounts[b.id] || 0) - (options.usageCounts[a.id] || 0);
        if (countDiff !== 0) return countDiff;

        const recA = recentIndex.has(a.id) ? recentIndex.get(a.id)! : Number.MAX_SAFE_INTEGER;
        const recB = recentIndex.has(b.id) ? recentIndex.get(b.id)! : Number.MAX_SAFE_INTEGER;
        if (recA !== recB) return recA - recB;

        return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
      });
    }

    case 'recently-added':
      return copy.sort((a, b) => (b.addedOrder || 0) - (a.addedOrder || 0));

    case 'alpha-asc':
      return copy.sort((a, b) =>
        a.name[options.lang].localeCompare(b.name[options.lang], options.lang === 'ta' ? 'ta' : 'en')
      );

    case 'alpha-desc':
      return copy.sort((a, b) =>
        b.name[options.lang].localeCompare(a.name[options.lang], options.lang === 'ta' ? 'ta' : 'en')
      );

    case 'featured':
    default:
      return copy;
  }
}
