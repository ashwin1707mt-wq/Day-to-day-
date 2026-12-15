export type TranslatorLangCode = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn' | 'es';

export interface TranslatorLangMeta {
  code: TranslatorLangCode;
  nameEn: string;
  nameTa: string;
  nativeName: string;
  speechLocale: string;
}

export const TRANSLATOR_LANGUAGES: TranslatorLangMeta[] = [
  { code: 'en', nameEn: 'English', nameTa: 'ஆங்கிலம்', nativeName: 'English', speechLocale: 'en-IN' },
  { code: 'ta', nameEn: 'Tamil', nameTa: 'தமிழ்', nativeName: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'hi', nameEn: 'Hindi', nameTa: 'இந்தி', nativeName: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'te', nameEn: 'Telugu', nameTa: 'தெலுங்கு', nativeName: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'ml', nameEn: 'Malayalam', nameTa: 'மலையாளம்', nativeName: 'മലയാളം', speechLocale: 'ml-IN' },
  { code: 'kn', nameEn: 'Kannada', nameTa: 'கன்னடம்', nativeName: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { code: 'es', nameEn: 'Spanish', nameTa: 'ஸ்பானிஷ்', nativeName: 'Español', speechLocale: 'es-ES' },
];

export interface PhraseRow {
  category: 'Greetings' | 'Travel' | 'Shopping' | 'Emergency' | 'Everyday';
  translations: Record<TranslatorLangCode, string>;
}

export const PHRASEBOOK: PhraseRow[] = [
  // Greetings
  {
    category: 'Greetings',
    translations: {
      en: 'Hello',
      ta: 'வணக்கம்',
      hi: 'नमस्ते',
      te: 'నమస్కారం',
      ml: 'നമസ്കാരം',
      kn: 'ನಮಸ್ಕಾರ',
      es: 'Hola',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'Good morning',
      ta: 'காலை வணக்கம்',
      hi: 'सुप्रभात',
      te: 'శుభోదయం',
      ml: 'സുപ്രഭാതം',
      kn: 'ಶುಭೋದಯ',
      es: 'Buenos días',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'How are you?',
      ta: 'நீங்கள் எப்படி இருக்கிறீர்கள்?',
      hi: 'आप कैसे हैं?',
      te: 'మీరు ఎలా ఉన్నారు?',
      ml: 'സുഖമാണോ?',
      kn: 'ನೀವು ಹೇಗಿದ್ದೀರಿ?',
      es: '¿Cómo estás?',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'I am fine, thank you',
      ta: 'நான் நலமாக இருக்கிறேன், நன்றி',
      hi: 'मैं ठीक हूँ, धन्यवाद',
      te: 'నేను బాగున్నాను, ధన్యవాదాలు',
      ml: 'എനിക്ക് സുഖമാണ്, നന്ദി',
      kn: 'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು',
      es: 'Estoy bien, gracias',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'Thank you very much',
      ta: 'மிக்க நன்றி',
      hi: 'बहुत-बहुत धन्यवाद',
      te: 'చాలా ధన్యవాదాలు',
      ml: 'വളരെ നന്ദി',
      kn: 'ತುಂಬಾ ಧನ್ಯವಾದಗಳು',
      es: 'Muchas gracias',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'Please',
      ta: 'தயவுசெய்து',
      hi: 'कृपया',
      te: 'దయచేసి',
      ml: 'ദയവായി',
      kn: 'ದಯವಿಟ್ಟು',
      es: 'Por favor',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'Sorry / Excuse me',
      ta: 'மன்னிக்கவும்',
      hi: 'माफ़ कीजिए',
      te: 'క్షమించండి',
      ml: 'ക്ഷമിക്കണം',
      kn: 'ಕ್ಷಮಿಸಿ',
      es: 'Lo siento / Disculpe',
    },
  },
  {
    category: 'Greetings',
    translations: {
      en: 'Welcome',
      ta: 'நல்வரவு',
      hi: 'स्वागत है',
      te: 'స్వాగతం',
      ml: 'സ്വാഗതം',
      kn: 'ಸ್ವಾಗತ',
      es: 'Bienvenido',
    },
  },

  // Travel
  {
    category: 'Travel',
    translations: {
      en: 'Where is the railway station?',
      ta: 'ரயில் நிலையம் எங்கே உள்ளது?',
      hi: 'रेलवे स्टेशन कहाँ है?',
      te: 'రైల్వే స్టేషన్ ఎక్కడ ఉంది?',
      ml: 'റെയിൽവേ സ്റ്റേഷൻ എവിടെയാണ്?',
      kn: 'ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?',
      es: '¿Dónde está la estación de tren?',
    },
  },
  {
    category: 'Travel',
    translations: {
      en: 'Where is the bus stop?',
      ta: 'பேருந்து நிறுத்தம் எங்கே உள்ளது?',
      hi: 'बस स्टॉप कहाँ है?',
      te: 'బస్ స్టాప్ ఎక్కడ ఉంది?',
      ml: 'ബസ് സ്റ്റോപ്പ് എവിടെയാണ്?',
      kn: 'ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?',
      es: '¿Dónde está la parada de autobús?',
    },
  },
  {
    category: 'Travel',
    translations: {
      en: 'How far is it?',
      ta: 'அது எவ்வளவு தூரம்?',
      hi: 'यह कितनी दूर है?',
      te: 'అది ఎంత దూరం?',
      ml: 'അത് എത്ര ദൂരെയാണ്?',
      kn: 'ಅದು ಎಷ್ಟು ದೂರದಲ್ಲಿದೆ?',
      es: '¿Qué tan lejos está?',
    },
  },
  {
    category: 'Travel',
    translations: {
      en: 'Please stop here',
      ta: 'தயவுசெய்து இங்கே நிறுத்துங்கள்',
      hi: 'कृपया यहाँ रुकिए',
      te: 'దయచేసి ఇక్కడ ఆపండి',
      ml: 'ദയവായി ഇവിടെ നിർത്തൂ',
      kn: 'ದಯವಿಟ್ಟು ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ',
      es: 'Por favor, deténgase aquí',
    },
  },
  {
    category: 'Travel',
    translations: {
      en: 'One ticket please',
      ta: 'ஒரு டிக்கெட் கொடுங்கள்',
      hi: 'कृपया एक टिकट दीजिए',
      te: 'దయచేసి ఒక టికెట్ ఇవ్వండి',
      ml: 'ദയവായി ഒരു ടിക്കറ്റ് തരൂ',
      kn: 'ದಯವಿಟ್ಟು ಒಂದು ಟಿಕೆಟ್ ಕೊಡಿ',
      es: 'Un boleto, por favor',
    },
  },

  // Shopping
  {
    category: 'Shopping',
    translations: {
      en: 'How much does this cost?',
      ta: 'இதன் விலை என்ன?',
      hi: 'इसकी कीमत क्या है?',
      te: 'దీని ధర ఎంత?',
      ml: 'ഇതിന് എത്ര വിലയാണ്?',
      kn: 'ಇದರ ಬೆಲೆ ಎಷ್ಟು?',
      es: '¿Cuánto cuesta esto?',
    },
  },
  {
    category: 'Shopping',
    translations: {
      en: 'Do you accept UPI?',
      ta: 'UPI மூலம் பணம் செலுத்தலாமா?',
      hi: 'क्या आप UPI स्वीकार करते हैं?',
      te: 'మీరు UPI తీసుకుంటారా?',
      ml: 'UPI വഴി പണം അയക്കാമോ?',
      kn: 'ನೀವು UPI ಸ್ವೀಕರಿಸುತ್ತೀರಾ?',
      es: '¿Aceptan pagos digitales?',
    },
  },
  {
    category: 'Shopping',
    translations: {
      en: 'Give me the bill please',
      ta: 'தயவுசெய்து பில் கொடுங்கள்',
      hi: 'कृपया बिल दीजिए',
      te: 'దయచేసి బిల్లు ఇవ్వండి',
      ml: 'ദയവായി ബിൽ തരൂ',
      kn: 'ದಯವಿಟ್ಟು ಬಿಲ್ ಕೊಡಿ',
      es: 'La cuenta, por favor',
    },
  },
  {
    category: 'Shopping',
    translations: {
      en: 'I need drinking water',
      ta: 'எனக்கு குடிநீர் வேண்டும்',
      hi: 'मुझे पीने का पानी चाहिए',
      te: 'నాకు తాగునీరు కావాలి',
      ml: 'എനിക്ക് കുടിവെള്ളം വേണം',
      kn: 'ನನಗೆ ಕುಡಿಯುವ ನೀರು ಬೇಕು',
      es: 'Necesito agua para beber',
    },
  },

  // Emergency
  {
    category: 'Emergency',
    translations: {
      en: 'Please help me',
      ta: 'தயவுசெய்து எனக்கு உதவுங்கள்',
      hi: 'कृपया मेरी मदद करें',
      te: 'దయచేసి నాకు సహాయం చేయండి',
      ml: 'ദയവായി എന്നെ സഹായിക്കൂ',
      kn: 'ದಯವಿಟ್ಟು ನನಗೆ ಸಹಾಯ ಮಾಡಿ',
      es: 'Por favor, ayúdeme',
    },
  },
  {
    category: 'Emergency',
    translations: {
      en: 'Where is the nearest hospital?',
      ta: 'அருகிலுள்ள மருத்துவமனை எங்கே உள்ளது?',
      hi: 'नज़दीकी अस्पताल कहाँ है?',
      te: 'దగ్గరలోని ఆసుపత్రి ఎక్కడ ఉంది?',
      ml: 'അടുത്തുള്ള ആശുപത്രി എവിടെയാണ്?',
      kn: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ ಎಲ್ಲಿದೆ?',
      es: '¿Dónde está el hospital más cercano?',
    },
  },
  {
    category: 'Emergency',
    translations: {
      en: 'Call a doctor',
      ta: 'மருத்துவரை அழையுங்கள்',
      hi: 'डॉक्टर को बुलाइए',
      te: 'డాక్టర్‌ను పిలవండి',
      ml: 'ഡോക്ടറെ വിളിക്കൂ',
      kn: 'ವೈದ್ಯರನ್ನು ಕರೆಯಿರಿ',
      es: 'Llame a un médico',
    },
  },

  // Everyday Words
  {
    category: 'Everyday',
    translations: {
      en: 'Water',
      ta: 'தண்ணீர்',
      hi: 'पानी',
      te: 'నీరు',
      ml: 'വെള്ളം',
      kn: 'ನೀರು',
      es: 'Agua',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Food',
      ta: 'உணவு',
      hi: 'भोजन',
      te: 'ఆహారం',
      ml: 'ഭക്ഷണം',
      kn: 'ಆಹಾರ',
      es: 'Comida',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Home',
      ta: 'வீடு',
      hi: 'घर',
      te: 'ఇల్లు',
      ml: 'വീട്',
      kn: 'ಮನೆ',
      es: 'Casa',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Book',
      ta: 'புத்தகம்',
      hi: 'किताब',
      te: 'పుస్తకం',
      ml: 'പുസ്തകം',
      kn: 'ಪುಸ್ತಕ',
      es: 'Libro',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'School',
      ta: 'பள்ளி',
      hi: 'स्कूल',
      te: 'పాఠశాల',
      ml: 'സ്കൂൾ',
      kn: 'ಶಾಲೆ',
      es: 'Escuela',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Friend',
      ta: 'நண்பர்',
      hi: 'दोस्त',
      te: 'స్నేహితుడు',
      ml: 'സുഹൃത്ത്',
      kn: 'ಸ್ನೇಹಿತ',
      es: 'Amigo',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Time',
      ta: 'நேரம்',
      hi: 'समय',
      te: 'సమయం',
      ml: 'സമയം',
      kn: 'ಸಮಯ',
      es: 'Tiempo',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Money',
      ta: 'பணம்',
      hi: 'पैसा',
      te: 'డబ్బు',
      ml: 'പണം',
      kn: 'ಹಣ',
      es: 'Dinero',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'Yes',
      ta: 'ஆம்',
      hi: 'हाँ',
      te: 'అవును',
      ml: 'അതെ',
      kn: 'ಹೌದು',
      es: 'Sí',
    },
  },
  {
    category: 'Everyday',
    translations: {
      en: 'No',
      ta: 'இல்லை',
      hi: 'नहीं',
      te: 'కాదు',
      ml: 'അല്ല',
      kn: 'ಇಲ್ಲ',
      es: 'No',
    },
  },
];

export function findOfflinePhraseMatch(
  text: string,
  from: TranslatorLangCode,
  to: TranslatorLangCode
): string | null {
  const clean = text.trim().toLowerCase().replace(/[?.!,]+$/g, '');
  if (!clean) return null;

  for (const row of PHRASEBOOK) {
    const srcVal = row.translations[from].toLowerCase().replace(/[?.!,]+$/g, '');
    if (srcVal === clean) {
      return row.translations[to];
    }
  }
  return null;
}
