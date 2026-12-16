import { DICTIONARY_ENTRIES } from '@/src/data/dictionaryData';
import { TOOLS } from '@/src/data/toolsCatalog';
import { PHRASEBOOK, TRANSLATOR_LANGUAGES, TranslatorLangCode } from '@/src/data/translatorData';
import { searchTools } from '@/src/lib/search';
import { formatINR, formatNumberIN } from '@/src/lib/utils';
import { Language } from '@/src/types';

export interface DoubtAnswer {
  text: string;
  suggestedTools?: string[];
  sourceLabel?: string;
  sourceUrl?: string;
}

function tryMathOrUnit(q: string, lang: Language): DoubtAnswer | null {
  const lower = q.toLowerCase().trim();

  // GST calculation: "gst 18% on 1000" or "18% gst on 2500"
  const gstMatch = lower.match(/(?:gst\s*)?(\d+(?:\.\d+)?)\s*%?\s*(?:gst\s*)?(?:on|for|of)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i);
  if (gstMatch && lower.includes('gst')) {
    const rate = parseFloat(gstMatch[1]);
    const base = parseFloat(gstMatch[2]);
    const gstAmt = (base * rate) / 100;
    const total = base + gstAmt;
    return {
      text:
        lang === 'ta'
          ? `${formatINR(base)} தொகைக்கு ${rate}% GST = ${formatINR(gstAmt)} (CGST ${formatINR(gstAmt / 2)} + SGST ${formatINR(gstAmt / 2)}). மொத்த பில்: ${formatINR(total)}.`
          : `${rate}% GST on ${formatINR(base)} is ${formatINR(gstAmt)} (CGST ${formatINR(gstAmt / 2)} + SGST ${formatINR(gstAmt / 2)}). Total payable: ${formatINR(total)}.`,
      suggestedTools: ['gst-calculator'],
      sourceLabel: lang === 'ta' ? 'GST கணிப்பான்' : 'GST Calculator',
    };
  }

  // Percentage: "18% of 2500"
  const pctMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of|in)\s*(\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1]);
    const total = parseFloat(pctMatch[2]);
    const res = (pct / 100) * total;
    return {
      text:
        lang === 'ta'
          ? `${formatNumberIN(total)}-இல் ${pct}% என்பது ${formatNumberIN(res, 4)}.`
          : `${pct}% of ${formatNumberIN(total)} is ${formatNumberIN(res, 4)}.`,
      suggestedTools: ['percentage-calculator'],
      sourceLabel: lang === 'ta' ? 'சதவீதக் கணிப்பான்' : 'Percentage Calculator',
    };
  }

  // Distance: km <-> miles
  const kmToMi = lower.match(/(\d+(?:\.\d+)?)\s*(?:km|kilometers?|kilometres?)\s*(?:to|in)\s*(?:mi|miles?)/i);
  if (kmToMi) {
    const km = parseFloat(kmToMi[1]);
    const mi = km / 1.609344;
    return {
      text:
        lang === 'ta'
          ? `${km} கிலோமீட்டர் = ${formatNumberIN(mi, 3)} மைல்கள்.`
          : `${km} km equals ${formatNumberIN(mi, 3)} miles.`,
      suggestedTools: ['distance-unit-converter'],
      sourceLabel: lang === 'ta' ? 'தூர அலகு மாற்றி' : 'Distance Converter',
    };
  }

  const miToKm = lower.match(/(\d+(?:\.\d+)?)\s*(?:mi|miles?)\s*(?:to|in)\s*(?:km|kilometers?|kilometres?)/i);
  if (miToKm) {
    const mi = parseFloat(miToKm[1]);
    const km = mi * 1.609344;
    return {
      text:
        lang === 'ta'
          ? `${mi} மைல்கள் = ${formatNumberIN(km, 3)} கிலோமீட்டர்.`
          : `${mi} miles equals ${formatNumberIN(km, 3)} km.`,
      suggestedTools: ['distance-unit-converter'],
      sourceLabel: lang === 'ta' ? 'தூர அலகு மாற்றி' : 'Distance Converter',
    };
  }

  // Temperature: C <-> F
  const cToF = lower.match(/(-?\d+(?:\.\d+)?)\s*°?\s*(?:c|celsius)\s*(?:to|in)\s*°?\s*(?:f|fahrenheit)/i);
  if (cToF) {
    const c = parseFloat(cToF[1]);
    const f = (c * 9) / 5 + 32;
    return {
      text: `${c}°C = ${formatNumberIN(f, 2)}°F.`,
      suggestedTools: ['temperature-converter'],
      sourceLabel: lang === 'ta' ? 'வெப்பநிலை மாற்றி' : 'Temperature Converter',
    };
  }

  const fToC = lower.match(/(-?\d+(?:\.\d+)?)\s*°?\s*(?:f|fahrenheit)\s*(?:to|in)\s*°?\s*(?:c|celsius)/i);
  if (fToC) {
    const f = parseFloat(fToC[1]);
    const c = ((f - 32) * 5) / 9;
    return {
      text: `${f}°F = ${formatNumberIN(c, 2)}°C.`,
      suggestedTools: ['temperature-converter'],
      sourceLabel: lang === 'ta' ? 'வெப்பநிலை மாற்றி' : 'Temperature Converter',
    };
  }

  // Simple arithmetic: e.g. "calculate 25 * 14 + 10" or "250 / 5"
  const stripped = lower
    .replace(/^(what is|calculate|solve|eval|கணக்கிடு)\s*/i, '')
    .replace(/\?+$/, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .trim();
  if (/^[0-9+\-*/().\s]+$/.test(stripped) && /[+\-*/]/.test(stripped)) {
    try {
      const val = new Function(`"use strict"; return (${stripped});`)();
      if (typeof val === 'number' && Number.isFinite(val)) {
        return {
          text: `${stripped} = ${formatNumberIN(val, 6)}`,
          suggestedTools: ['scientific-calculator'],
          sourceLabel: lang === 'ta' ? 'கணிப்பான்' : 'Calculator',
        };
      }
    } catch {
      // ignore invalid math expression
    }
  }

  return null;
}

function tryFaqAndKnowledge(q: string, lang: Language): DoubtAnswer | null {
  const lower = q.toLowerCase();

  // Privacy / Security / Storage doubts
  if (
    lower.includes('privacy') ||
    lower.includes('safe') ||
    lower.includes('upload') ||
    lower.includes('server') ||
    lower.includes('localstorage') ||
    lower.includes('தனியுரிமை') ||
    lower.includes('பாதுகாப்பு')
  ) {
    return {
      text:
        lang === 'ta'
          ? 'EverydayHub-இல் நீங்கள் பயன்படுத்தும் PDF கோப்புகள், படங்கள் மற்றும் குறிப்புகள் எதுவும் வெளி சர்வர்களுக்கு அனுப்பப்படுவதில்லை. அனைத்தும் உங்கள் உலாவியிலேயே (browser) செயலாக்கப்பட்டு, விருப்பங்களும் பட்டியல்களும் localStorage-இல் மட்டும் சேமிக்கப்படுகின்றன.'
          : 'EverydayHub processes all PDFs, images, and calculations locally inside your browser—nothing is uploaded to external servers. Your preferences, notes, and lists are saved only in your browser’s localStorage on this device.',
      sourceLabel: lang === 'ta' ? 'தனியுரிமை வழிகாட்டி' : 'EverydayHub Privacy',
    };
  }

  // CGPA to percentage formula
  if ((lower.includes('cgpa') || lower.includes('gpa')) && (lower.includes('percent') || lower.includes('formula') || lower.includes('சதவீதம்'))) {
    return {
      text:
        lang === 'ta'
          ? 'CBSE முறையில் CGPA-வை சதவீதமாக மாற்ற CGPA × 9.5 எனப் பெருக்க வேண்டும் (எ.கா. 8.4 × 9.5 = 79.8%). அண்ணா பல்கலைக்கழகம் போன்ற சில கல்லூரிகள் × 10 பயன்படுத்துகின்றன. கீழே உள்ள GPA/CGPA கருவியில் இதை உடனே கணக்கிடலாம்.'
          : 'For CBSE, multiply your CGPA by 9.5 to get your approximate percentage (e.g., 8.4 × 9.5 = 79.8%). Some universities like Anna University use × 10. You can compute both in our GPA / CGPA Calculator.',
      suggestedTools: ['gpa-cgpa-calculator', 'percentage-calculator'],
      sourceLabel: lang === 'ta' ? 'கல்வி வழிகாட்டி' : 'Education Guide',
    };
  }

  // GST explanation
  if (lower.includes('cgst') || lower.includes('sgst') || (lower.includes('gst') && (lower.includes('what') || lower.includes('difference') || lower.includes('என்ன')))) {
    return {
      text:
        lang === 'ta'
          ? 'ஒரே மாநிலத்திற்குள் விற்பனை செய்யும்போது GST வரி CGST (மத்திய அரசு) மற்றும் SGST (மாநில அரசு) எனச் சரிபாதியாகப் பிரிக்கப்படும் (எ.கா. 18% = 9% CGST + 9% SGST). வேறு மாநிலங்களுக்கு விற்பனை செய்யும்போது IGST விதிக்கப்படும்.'
          : 'For sales within the same state, GST splits equally into CGST (Central) and SGST (State)—for example, 18% GST becomes 9% CGST + 9% SGST. For interstate sales, a single IGST applies.',
      suggestedTools: ['gst-calculator'],
      sourceLabel: lang === 'ta' ? 'வரி வழிகாட்டி' : 'GST Guide',
    };
  }

  // EMI explanation
  if (lower.includes('emi') && (lower.includes('what') || lower.includes('formula') || lower.includes('how') || lower.includes('என்ன'))) {
    return {
      text:
        lang === 'ta'
          ? 'EMI என்பது Equated Monthly Installment (மாதாந்திரத் தவணை). கடன் தொகை (P), மாதாந்திர வட்டி (r) மற்றும் மாதங்கள் (n) ஆகியவற்றைக் கொண்டு மாதாந்திரத் தவணை கணக்கிடப்படுகிறது. கீழே உள்ள EMI கணிப்பானில் ஆண்டு வாரியான அட்டவணையையும் பார்க்கலாம்.'
          : 'EMI stands for Equated Monthly Installment—the fixed amount you pay every month toward loan principal and interest. Open the EMI Calculator below to see monthly EMI and a full year-by-year repayment schedule.',
      suggestedTools: ['emi-calculator'],
      sourceLabel: lang === 'ta' ? 'நிதி வழிகாட்டி' : 'Finance Guide',
    };
  }

  // Period Tracker & Reminder routing
  if (
    lower.includes('period') ||
    lower.includes('menstrual') ||
    lower.includes('cycle tracker') ||
    lower.includes('மாதவிடாய்')
  ) {
    return {
      text:
        lang === 'ta'
          ? 'EverydayHub-இன் தனிப்பட்ட மாதவிடாய் சுழற்சி & நினைவூட்டல் கருவியில் உங்கள் கடைசி தொடக்கத் தேதியையும் சுழற்சி நீளத்தையும் உள்ளிட்டு மதிப்பீட்டு நாட்களையும் நினைவூட்டலையும் பார்க்கலாம். எல்லாத் தகவல்களும் உங்கள் உலாவியில் மட்டுமே சேமிக்கப்படும் (மருத்துவ ஆலோசனை அல்ல).'
          : 'You can use EverydayHub’s private Period Tracker & Reminder to log period dates locally on your device, see estimated upcoming dates on a monthly calendar, and configure optional browser reminders. Estimates are not medical advice.',
      suggestedTools: ['period-tracker'],
      sourceLabel: lang === 'ta' ? 'மாதவிடாய் சுழற்சி & நினைவூட்டல்' : 'Period Tracker & Reminder',
    };
  }

  // GPS Location & Tracking Agent / Phone Number Lookup routing
  if (
    lower.includes('gps') ||
    lower.includes('tracking agent') ||
    lower.includes('live location') ||
    lower.includes('phone number') ||
    lower.includes('mobile number') ||
    lower.includes('தொலைபேசி') ||
    lower.includes('இருப்பிடம்')
  ) {
    return {
      text:
        lang === 'ta'
          ? 'உங்கள் சாதனத்தின் நேரலை GPS இடத்தைக் கண்காணிக்க GPS இருப்பிடம் & கண்காணிப்பு முகவரைப் பயன்படுத்தலாம். தொலைபேசி எண்ணின் நாடு/வட்ட விவரங்கள் மற்றும் சம்மத Check-In இடத்தைப் பார்க்க தொலைபேசி எண் தேடல் கருவியைத் திறக்கவும் (உரிமையாளர் சம்மதமின்றி பிறரது நேரலை GPS-ஐ கண்காணிக்க முடியாது).'
          : 'Use GPS Location & Tracking Agent to monitor your own device GPS trail on Google Maps with GPX/CSV export, or open Phone Number Lookup & Tracker for number region metadata and consented check-in plotting (silent tracking of other people’s phones is not possible).',
      suggestedTools: ['gps-tracking-agent', 'phone-number-tracker'],
      sourceLabel: lang === 'ta' ? 'இருப்பிடம் & எண் கருவிகள்' : 'GPS & Phone Tools',
    };
  }

  // Quick Place Distance & Route queries
  if (
    lower.includes('how far') ||
    lower.includes('how long') ||
    lower.includes('distance to') ||
    lower.includes('directions') ||
    lower.includes('travel time') ||
    lower.includes('route to') ||
    lower.includes('தூரம்') ||
    lower.includes('பயண நேரம்')
  ) {
    return {
      text:
        lang === 'ta'
          ? 'எந்த இடத்திற்கும் செல்லும் தூரத்தையும் பயண நேரத்தையும் உடனே பார்க்க, கீழே உள்ள இடத்திற்கான தூரம் & நேரக் கணிப்பான் (Google Maps) கருவியைத் திறக்கவும்.'
          : 'Open the Quick Place Distance Finder below to enter any destination place and instantly see distance and travel time on Google Maps.',
      suggestedTools: ['quick-place-distance', 'gps-tracking-agent'],
      sourceLabel: lang === 'ta' ? 'Google Maps தூரக் கணிப்பான்' : 'Quick Place Distance',
    };
  }

  return null;
}

function tryDictionaryOrPhrase(q: string, lang: Language): DoubtAnswer | null {
  const lower = q.toLowerCase().trim();

  // Check phrasebook translation: "how to say X in hindi/tamil/..."
  const transMatch = lower.match(/(?:translate|how to say|say)\s+["']?(.+?)["']?\s+(?:in|to)\s+(english|tamil|hindi|telugu|malayalam|kannada|spanish)/i);
  if (transMatch) {
    const phrase = transMatch[1].trim();
    const targetName = transMatch[2].toLowerCase();
    const targetMap: Record<string, TranslatorLangCode> = {
      english: 'en',
      tamil: 'ta',
      hindi: 'hi',
      telugu: 'te',
      malayalam: 'ml',
      kannada: 'kn',
      spanish: 'es',
    };
    const tgtCode = targetMap[targetName];
    if (tgtCode) {
      for (const row of PHRASEBOOK) {
        if (row.translations.en.toLowerCase().replace(/[?.!]/g, '') === phrase.toLowerCase()) {
          const tMeta = TRANSLATOR_LANGUAGES.find((l) => l.code === tgtCode);
          return {
            text: `"${row.translations.en}" in ${tMeta?.nameEn || targetName}: ${row.translations[tgtCode]}`,
            suggestedTools: ['multi-language-translator'],
            sourceLabel: lang === 'ta' ? '7-மொழி மொழிபெயர்ப்பி' : '7-Language Translator',
          };
        }
      }
      return {
        text:
          lang === 'ta'
            ? `"${phrase}" என்பதை ${targetName} மொழியில் மாற்ற 7-மொழி மொழிபெயர்ப்பியைத் திறக்கவும்.`
            : `Open the 7-Language Translator to translate "${phrase}" into ${targetName}.`,
        suggestedTools: ['multi-language-translator'],
        sourceLabel: lang === 'ta' ? '7-மொழி மொழிபெயர்ப்பி' : '7-Language Translator',
      };
    }
  }

  // Dictionary lookup: "meaning of X", "tamil for X", "what does X mean"
  const dictMatch = lower.match(/(?:meaning of|tamil for|tamil meaning of|english for|what does)\s+["']?([^"'?]+?)["']?(?:\s+mean)?\??$/i);
  if (dictMatch) {
    const term = dictMatch[1].trim().toLowerCase();
    const hit = DICTIONARY_ENTRIES.find(
      (e) =>
        e.en.toLowerCase().includes(term) ||
        e.ta.toLowerCase().includes(term) ||
        e.phonetic.toLowerCase() === term
    );
    if (hit) {
      return {
        text: `${hit.en} — ${hit.ta} (${hit.phonetic}). ${lang === 'ta' ? 'எடுத்துக்காட்டு' : 'Example'}: "${hit.exampleEn}" / "${hit.exampleTa}"`,
        suggestedTools: ['english-to-tamil-dictionary', 'tamil-to-english-dictionary'],
        sourceLabel: lang === 'ta' ? 'அகராதி' : 'Dictionary',
      };
    }
  }

  return null;
}

function tryToolRecommendation(q: string, lang: Language): DoubtAnswer | null {
  const lower = q.toLowerCase();
  const wantsTool =
    lower.includes('tool') ||
    lower.includes('how do i') ||
    lower.includes('how to') ||
    lower.includes('where') ||
    lower.includes('open') ||
    lower.includes('need to') ||
    lower.includes('want to') ||
    lower.includes('pdf') ||
    lower.includes('image') ||
    lower.includes('qr') ||
    lower.includes('timer') ||
    lower.includes('password') ||
    lower.includes('budget') ||
    lower.includes('கருவி') ||
    lower.includes('எப்படி');

  // Remove filler words so tool search matches core intent
  const cleaned = lower
    .replace(/\b(how|do|i|to|can|you|open|show|me|find|a|the|for|want|need|tool|please|in|on|my|what|is|எப்படி|கருவி|திற)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  const matched = searchTools(cleaned);
  if (matched.length > 0 && (wantsTool || matched.length <= 4)) {
    const top = matched.slice(0, 3);
    const names = top.map((item) => (lang === 'ta' ? item.name.ta : item.name.en)).join(', ');
    return {
      text:
        lang === 'ta'
          ? `இதற்காக EverydayHub-இல் பின்வரும் இலவச கருவிகள் உள்ளன: ${names}. கீழே உள்ள பொத்தானை அழுத்தி நேரடியாகத் திறக்கலாம்.`
          : `You can use these free tools on EverydayHub: ${names}. Tap a button below to open the tool directly.`,
      suggestedTools: top.map((t) => t.id),
      sourceLabel: lang === 'ta' ? 'EverydayHub கருவிகள்' : 'EverydayHub Tools',
    };
  }

  return null;
}

async function tryWikipediaSummary(q: string, lang: Language): Promise<DoubtAnswer | null> {
  const hasTamilChars = /[\u0B80-\u0BFF]/.test(q);
  const topic = q
    .replace(/^(what is|who is|who was|explain|tell me about|define|what are|where is|என்றால் என்ன|யார்)\s+/i, '')
    .replace(/[?.!]+$/g, '')
    .trim();

  if (!topic || topic.length < 2) return null;

  const wikiHost = hasTamilChars || lang === 'ta' ? 'ta.wikipedia.org' : 'en.wikipedia.org';

  try {
    // First search Wikipedia for best matching page title
    const searchUrl = `https://${wikiHost}/w/api.php?action=opensearch&search=${encodeURIComponent(
      topic
    )}&limit=1&namespace=0&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) return null;
    const searchJson = (await searchRes.json()) as [string, string[]];
    const title = searchJson?.[1]?.[0];
    if (!title) return null;

    const summaryUrl = `https://${wikiHost}/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const sumRes = await fetch(summaryUrl);
    if (!sumRes.ok) return null;
    const data = (await sumRes.json()) as {
      title?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    };

    if (!data.extract) return null;

    // Trim to 2-3 clean sentences
    const sentences = data.extract.split(/(?<=[.!?।])\s+/).slice(0, 3).join(' ');
    return {
      text: sentences,
      sourceLabel: `Wikipedia (${data.title || title})`,
      sourceUrl: data.content_urls?.desktop?.page,
    };
  } catch {
    return null;
  }
}

export async function solveUserDoubt(question: string, lang: Language): Promise<DoubtAnswer> {
  const trimmed = question.trim();
  if (!trimmed) {
    return {
      text:
        lang === 'ta'
          ? 'உங்கள் கேள்வியை மைக் மூலம் கேளுங்கள் அல்லது தட்டச்சு செய்யுங்கள்.'
          : 'Ask your question by voice or type it below.',
    };
  }

  // 1. Math & Unit Conversions
  const mathAns = tryMathOrUnit(trimmed, lang);
  if (mathAns) return mathAns;

  // 2. Dictionary & 7-Language Phrases
  const dictAns = tryDictionaryOrPhrase(trimmed, lang);
  if (dictAns) return dictAns;

  // 3. FAQ / Study / Finance / Privacy Knowledge
  const faqAns = tryFaqAndKnowledge(trimmed, lang);
  if (faqAns) return faqAns;

  // 4. EverydayHub Tool Matcher
  const toolAns = tryToolRecommendation(trimmed, lang);
  if (toolAns) return toolAns;

  // 5. Free Public Wikipedia Web Knowledge Lookup for general doubts
  const wikiAns = await tryWikipediaSummary(trimmed, lang);
  if (wikiAns) return wikiAns;

  // 6. Helpful fallback
  const fallbackTools = TOOLS.filter((t) => t.popular).slice(0, 3).map((t) => t.id);
  return {
    text:
      lang === 'ta'
        ? 'மன்னிக்கவும், இதற்கான நேரடிப் பதில் கிடைக்கவில்லை. கணக்கீடுகள் (எ.கா. "18% of 2500"), கருவித் தேடல் ("PDF இணைக்க") அல்லது பொது அறிவுக் கேள்விகளை ("What is photosynthesis?") கேட்கலாம்.'
        : 'I could not find an exact answer for that query. Try asking a calculation ("18% GST on 1000"), a tool question ("How do I merge PDFs?"), a word meaning ("Meaning of knowledge"), or a general study topic ("What is photosynthesis?").',
    suggestedTools: fallbackTools,
  };
}
