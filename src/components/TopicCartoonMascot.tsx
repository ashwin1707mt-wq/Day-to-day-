import { motion, useReducedMotion } from 'motion/react';
import { Volume2 } from 'lucide-react';
import { CategoryId, Language } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { getCategoryById } from '@/src/data/toolsCatalog';
import { t } from '@/src/data/translations';
import { cn } from '@/src/lib/utils';

export const TOPIC_CARTOON_GUIDES: Record<
  CategoryId,
  {
    characterName: { en: string; ta: string };
    styleLabel: { en: string; ta: string };
    tip: { en: string; ta: string };
  }
> = {
  'daily-productivity': {
    characterName: { en: 'Turbo Whiskers', ta: 'டர்போ பூனை' },
    styleLabel: { en: 'Retro Cartoon Hero', ta: 'ரெட்ரோ கார்ட்டூன் ஹீரோ' },
    tip: {
      en: 'Stay organized with daily planners, Pomodoro focus sessions, groceries, dates, and habits saved in your browser.',
      ta: 'தினசரி திட்டம், போமோடோரோ கவனம், மளிகைப் பட்டியல் மற்றும் பழக்க வழக்கங்களை எளிதாக நிர்வகியுங்கள்.',
    },
  },
  'calculators-converters': {
    characterName: { en: 'Chef Boba', ta: 'செஃப் போபா' },
    styleLabel: { en: 'Precision Bear', ta: 'கணக்கீட்டுக் கரடி' },
    tip: {
      en: 'Compute math, percentages, ages, distances, temperatures, world time zones, and kitchen cup conversions instantly.',
      ta: 'கணிதம், சதவீதம், வயது, தூரம், வெப்பநிலை, உலக நேரம் மற்றும் சமையல் அளவீடுகளை உடனே கணக்கிடுங்கள்.',
    },
  },
  education: {
    characterName: { en: 'Kitsune Sensei', ta: 'கிட்சுனே குரு' },
    styleLabel: { en: 'Anime Scholar Fox', ta: 'அனிமே நரி மாணவர்' },
    tip: {
      en: 'Track CGPA, exam countdowns, study timetables, English–Tamil dictionaries, grammar, and vocabulary flashcards!',
      ta: 'CGPA, தேர்வு நாட்கள், படிப்பு அட்டவணை, ஆங்கிலம்–தமிழ் அகராதி மற்றும் இலக்கணப் பயிற்சியைத் தொடங்குங்கள்!',
    },
  },
  'ai-smart': {
    characterName: { en: 'Piko Dragon', ta: 'பிக்கோ டிராகன்' },
    styleLabel: { en: 'Smart Voice Dragon', ta: 'ஸ்மார்ட் குரல் டிராகன்' },
    tip: {
      en: 'Ask study doubts by voice, translate across 7 languages, dictate notes hands-free, and listen to any text aloud!',
      ta: 'குரல் மூலம் சந்தேகங்களைக் கேளுங்கள், 7 மொழிகளில் மொழிபெயருங்கள் மற்றும் பேச்சை உரையாக்குங்கள்!',
    },
  },
  image: {
    characterName: { en: 'Mochi Neko', ta: 'மோச்சி பூனை' },
    styleLabel: { en: 'Pop-Art Cat Painter', ta: 'ஓவியப் பூனை' },
    tip: {
      en: 'Upload any photo to compress KB size for forms, crop to exact ratios, or convert PNG, JPG & WebP locally.',
      ta: 'விண்ணப்பப் படிவங்களுக்காகப் படத்தின் அளவைக் குறைக்க, வெட்ட அல்லது PNG/JPG ஆக மாற்றப் படத்தைத் தேர்ந்தெடுக்கவும்.',
    },
  },
  pdf: {
    characterName: { en: 'Inspector Shiba', ta: 'இன்ஸ்பெக்டர் ஷிபா' },
    styleLabel: { en: 'Kawaii Detective Pup', ta: 'துப்பறியும் நாய்க்குட்டி' },
    tip: {
      en: 'Drop your PDFs or text files here—I merge, split, convert, and inspect everything privately right inside your browser!',
      ta: 'உங்கள் PDF அல்லது உரைக் கோப்புகளை இங்கே இடுங்கள்—அனைத்தும் உங்கள் உலாவியிலேயே பாதுகாப்பாகச் செய்யப்படும்!',
    },
  },
  'text-writing': {
    characterName: { en: 'Writer Kitsune', ta: 'எழுத்து நரி' },
    styleLabel: { en: 'Reading & Style Guide', ta: 'எழுத்து & வாசிப்பு வழிகாட்டி' },
    tip: {
      en: 'Count words, clean text lines, switch letter case, enjoy distraction-free reading, or boost text scale & contrast.',
      ta: 'சொற்களை எண்ணுங்கள், உரையைத் திருத்துங்கள், அமைதியாகப் படியுங்கள் அல்லது எழுத்து அளவை சரிசெய்யுங்கள்.',
    },
  },
  finance: {
    characterName: { en: 'Master Bao', ta: 'மாஸ்டர் பாவோ' },
    styleLabel: { en: 'Kung-Fu Rupee Panda', ta: 'குங்-ஃபூ பாண்டா' },
    tip: {
      en: 'Plan monthly budgets, calculate EMIs, split GST (CGST + SGST), and track expenses in Indian Rupees (₹).',
      ta: 'மாத பட்ஜெட், EMI கடன் தவணை, GST வரி மற்றும் தினசரி செலவுகளை ரூபாயில் (₹) எளிதாகக் கணக்கிடுங்கள்.',
    },
  },
  developer: {
    characterName: { en: 'Neo-Chibi Bot', ta: 'நியோ ரோபோ' },
    styleLabel: { en: 'Cyberpunk Mecha Bot', ta: 'சைபர்பங்க் ரோபோ' },
    tip: {
      en: 'Generate UPI & Wi-Fi QR codes, encode URL/Base64, format JSON/HTML cleanly, and test accessible colours.',
      ta: 'UPI & Wi-Fi QR குறியீடுகள், URL/Base64, JSON/HTML வடிவமைப்பு மற்றும் நிறத் தேர்வுகளை எளிதாகச் செய்யுங்கள்.',
    },
  },
  travel: {
    characterName: { en: 'Captain Flipper', ta: 'கேப்டன் ஃப்ளிப்பர்' },
    styleLabel: { en: 'Cool Street Penguin', ta: 'பயணப் பெங்குயின்' },
    tip: {
      en: 'Check Google Maps place distances & travel times, track live GPS routes, and estimate fuel & trip budgets!',
      ta: 'Google Maps தூரம், நேரலை GPS பாதை, எரிபொருள் செலவு மற்றும் பயணத் திட்டத்தை உடனே கணக்கிடுங்கள்!',
    },
  },
  security: {
    characterName: { en: 'Cyber Guardian', ta: 'பாதுகாப்புக் காவலர்' },
    styleLabel: { en: 'Privacy Shield Bot', ta: 'தனியுரிமைக் காவலர்' },
    tip: {
      en: 'Generate strong cryptographic passwords offline and look up phone formats or consented safety check-in links.',
      ta: 'வலுவான கடவுச்சொற்களை உருவாக்குங்கள் மற்றும் தொலைபேசி எண் & சம்மத Check-In விவரங்களைச் சரிபாருங்கள்.',
    },
  },
  health: {
    characterName: { en: 'Lumi Bunny', ta: 'லூமி முயல்' },
    styleLabel: { en: 'Gentle Wellness Bunny', ta: 'ஆரோக்கிய முயல்' },
    tip: {
      en: 'Keep cycle dates completely private on your device with estimated upcoming dates, calendar view, and optional reminders.',
      ta: 'மாதவிடாய் சுழற்சித் தகவல்களை உங்கள் சாதனத்தில் மட்டும் பாதுகாப்பாகப் பதிவு செய்து மதிப்பீட்டு நாட்களைப் பாருங்கள்.',
    },
  },
  surveys: {
    characterName: { en: 'Survey Whiskers', ta: 'கருத்துக்கணிப்பு ஹீரோ' },
    styleLabel: { en: 'Form & Poll Builder', ta: 'படிவ உருவாக்கி' },
    tip: {
      en: 'Design multi-question surveys, customize colours, share a public link, and export all collected responses to CSV or PDF.',
      ta: 'பல்வேறு கேள்வி வகைகளுடன் படிவத்தை உருவாக்கிப் பகிர்ந்து, பதில்களை CSV அல்லது PDF-ஆகப் பதிவிறக்குங்கள்.',
    },
  },
};

type MascotSvgVariant =
  | 'fox'
  | 'shiba'
  | 'neko'
  | 'panda'
  | 'turbo'
  | 'dragon'
  | 'bot'
  | 'penguin'
  | 'bunny'
  | 'bear';

function getMascotVariant(categoryId: CategoryId): MascotSvgVariant {
  switch (categoryId) {
    case 'education':
    case 'text-writing':
      return 'fox';
    case 'pdf':
      return 'shiba';
    case 'image':
      return 'neko';
    case 'finance':
      return 'panda';
    case 'daily-productivity':
    case 'surveys':
      return 'turbo';
    case 'ai-smart':
      return 'dragon';
    case 'developer':
    case 'security':
      return 'bot';
    case 'travel':
      return 'penguin';
    case 'health':
      return 'bunny';
    case 'calculators-converters':
      return 'bear';
  }
}

interface MascotProps {
  categoryId: CategoryId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TopicCartoonMascot({ categoryId, size = 'md', className }: MascotProps) {
  const reduced = useReducedMotion();
  const variant = getMascotVariant(categoryId);

  const sizeClass =
    size === 'sm' ? 'w-16 h-16' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  const floatAnim = reduced
    ? {}
    : {
        y: [0, -4, 0],
        transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' as const },
      };

  const waveAnim = reduced
    ? {}
    : {
        rotate: [0, 14, -6, 14, 0],
        transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
      };

  const wagAnim = reduced
    ? {}
    : {
        rotate: [-8, 12, -8],
        transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' as const },
      };

  const blinkAnim = reduced
    ? {}
    : {
        scaleY: [1, 1, 0.08, 1, 1],
        transition: { duration: 3.4, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] },
      };

  const pulseAnim = reduced
    ? {}
    : {
        scale: [1, 1.12, 1],
        opacity: [0.8, 1, 0.8],
        transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
      };

  return (
    <motion.div
      animate={floatAnim}
      whileHover={reduced ? undefined : { scale: 1.09, y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.94, rotate: -4 }}
      className={cn('relative shrink-0 select-none', sizeClass, className)}
      aria-hidden="true"
    >
      {/* 1. Kitsune Sensei (Anime Chibi Fox Scholar) */}
      {variant === 'fox' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#DBEAFE" />
          {/* Wagging Fluffy Fox Tail */}
          <motion.g style={{ transformOrigin: '36px 88px' }} animate={wagAnim}>
            <path d="M36 90 Q10 82 14 58 Q26 54 36 74 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M14 58 Q20 55 24 64 Q17 66 14 58 Z" fill="#FFF7ED" />
          </motion.g>
          {/* Fox Ears */}
          <polygon points="30,44 24,18 46,32" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="32,39 28,24 41,33" fill="#FED7AA" />
          <polygon points="90,44 96,18 74,32" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="88,39 92,24 79,33" fill="#FED7AA" />
          {/* Body & Collar */}
          <path d="M38 82 Q60 74 82 82 L86 108 H34 Z" fill="#1E3A8A" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="55,82 65,82 62,102 58,102" fill="#EF4444" />
          {/* Head */}
          <ellipse cx="60" cy="56" rx="28" ry="24" fill="#FB923C" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M33 58 Q46 52 60 64 Q74 52 87 58 Q83 78 60 80 Q37 78 33 58 Z" fill="#FFF7ED" />
          {/* Scholar Cap */}
          <polygon points="60,12 30,22 60,31 90,22" fill="#1E293B" />
          <rect x="46" y="25" width="28" height="6" rx="2" fill="#334155" />
          <motion.line x1="84" y1="23" x2="88" y2="38" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" style={{ transformOrigin: '84px 23px' }} animate={waveAnim} />
          <circle cx="88" cy="39" r="3" fill="#FACC15" />
          {/* Big Anime Eyes & Glasses */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 52px' }}>
            <ellipse cx="47" cy="52" rx="6" ry="7" fill="#0F172A" />
            <circle cx="45" cy="49" r="2.2" fill="#FFFFFF" />
            <circle cx="49" cy="54" r="1.1" fill="#FFFFFF" />
            <ellipse cx="73" cy="52" rx="6" ry="7" fill="#0F172A" />
            <circle cx="71" cy="49" r="2.2" fill="#FFFFFF" />
            <circle cx="75" cy="54" r="1.1" fill="#FFFFFF" />
          </motion.g>
          <circle cx="47" cy="52" r="9.5" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="73" cy="52" r="9.5" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="56.5" y1="52" x2="63.5" y2="52" stroke="#1E293B" strokeWidth="2.5" />
          {/* Blush & Cute Nose/Smile */}
          <ellipse cx="38" cy="61" rx="4" ry="2.2" fill="#FDA4AF" />
          <ellipse cx="82" cy="61" rx="4" ry="2.2" fill="#FDA4AF" />
          <polygon points="57,61 63,61 60,65" fill="#1E293B" />
          <path d="M54 68 Q60 73 66 68" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving Pencil */}
          <motion.g style={{ transformOrigin: '92px 86px' }} animate={waveAnim}>
            <rect x="88" y="58" width="8" height="28" rx="2" fill="#FACC15" stroke="#1E293B" strokeWidth="2" transform="rotate(18 92 72)" />
            <polygon points="94,54 100,56 98,48" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
          </motion.g>
        </svg>
      )}

      {/* 2. Inspector Shiba (Kawaii Detective Shiba Inu) */}
      {variant === 'shiba' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#EDE9FE" />
          {/* Curly Shiba Tail */}
          <motion.path
            d="M28 92 Q14 78 24 64 Q32 62 34 74"
            fill="#F59E0B"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ transformOrigin: '30px 88px' }}
            animate={wagAnim}
          />
          {/* Trench Coat Body */}
          <path d="M36 82 Q60 74 84 82 L88 108 H32 Z" fill="#B45309" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="48,80 60,94 72,80" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          {/* Ears */}
          <polygon points="34,42 28,18 48,30" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="86,42 92,18 72,30" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="60" cy="56" rx="28" ry="25" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="60" cy="64" rx="21" ry="15" fill="#FFFBEB" />
          {/* Detective Cap */}
          <path d="M34 36 Q60 16 86 36 Z" fill="#6D28D9" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="60" cy="36" rx="30" ry="5" fill="#5B21B6" stroke="#1E293B" strokeWidth="2" />
          {/* Eyebrows & Big Puppy Eyes */}
          <ellipse cx="48" cy="44" rx="3.5" ry="2" fill="#FEF3C7" />
          <ellipse cx="72" cy="44" rx="3.5" ry="2" fill="#FEF3C7" />
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 53px' }}>
            <circle cx="48" cy="53" r="5.5" fill="#0F172A" />
            <circle cx="46" cy="51" r="2" fill="#FFFFFF" />
            <circle cx="72" cy="53" r="5.5" fill="#0F172A" />
            <circle cx="70" cy="51" r="2" fill="#FFFFFF" />
          </motion.g>
          {/* Puppy Nose & :3 Smile */}
          <ellipse cx="60" cy="61" rx="4.5" ry="3.2" fill="#1E293B" />
          <path d="M52 66 Q56 71 60 65 Q64 71 68 66" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving Magnifying Glass */}
          <motion.g style={{ transformOrigin: '86px 86px' }} animate={waveAnim}>
            <line x1="86" y1="88" x2="96" y2="72" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <circle cx="98" cy="64" r="11" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3" />
            <path d="M93 60 Q96 57 100 58" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          </motion.g>
        </svg>
      )}

      {/* 3. Mochi Neko (Pop-Art Beret Cat Painter) */}
      {variant === 'neko' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#E0E7FF" />
          {/* Curled Calico Tail */}
          <motion.path
            d="M32 92 Q12 86 16 68 Q22 62 28 70"
            fill="none"
            stroke="#F472B6"
            strokeWidth="7"
            strokeLinecap="round"
            style={{ transformOrigin: '32px 92px' }}
            animate={wagAnim}
          />
          {/* Body */}
          <path d="M38 82 Q60 76 82 82 L86 108 H34 Z" fill="#6366F1" stroke="#1E293B" strokeWidth="2.5" />
          {/* Cat Ears */}
          <polygon points="34,44 26,18 49,30" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="35,38 30,23 44,31" fill="#FBCFE8" />
          <polygon points="86,44 94,18 71,30" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="60" cy="56" rx="29" ry="25" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M74 34 Q88 44 86 58 Q74 52 74 34 Z" fill="#FDBA74" />
          {/* French Artist Beret */}
          <ellipse cx="52" cy="27" rx="22" ry="9" fill="#EC4899" stroke="#1E293B" strokeWidth="2.5" transform="rotate(-12 52 27)" />
          <line x1="49" y1="16" x2="51" y2="21" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          {/* Starry Anime Cat Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 53px' }}>
            <ellipse cx="47" cy="53" rx="6" ry="7" fill="#312E81" />
            <circle cx="45" cy="50" r="2.4" fill="#FFFFFF" />
            <circle cx="49" cy="55" r="1.2" fill="#FDE047" />
            <ellipse cx="73" cy="53" rx="6" ry="7" fill="#312E81" />
            <circle cx="71" cy="50" r="2.4" fill="#FFFFFF" />
            <circle cx="75" cy="55" r="1.2" fill="#FDE047" />
          </motion.g>
          {/* Whiskers, Rosy Cheeks, Cat Mouth */}
          <ellipse cx="37" cy="60" rx="4.5" ry="2.5" fill="#FBCFE8" />
          <ellipse cx="83" cy="60" rx="4.5" ry="2.5" fill="#FBCFE8" />
          <line x1="25" y1="54" x2="34" y2="56" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="24" y1="60" x2="34" y2="60" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="86" y1="56" x2="95" y2="54" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="86" y1="60" x2="96" y2="60" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="57,59 63,59 60,63" fill="#F472B6" />
          <path d="M53 65 Q56.5 69 60 64 Q63.5 69 67 65" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving Paintbrush */}
          <motion.g style={{ transformOrigin: '88px 86px' }} animate={waveAnim}>
            <line x1="88" y1="88" x2="102" y2="58" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
            <path d="M100 58 Q108 46 102 42 Q96 46 98 56 Z" fill="#06B6D4" stroke="#1E293B" strokeWidth="1.8" />
          </motion.g>
        </svg>
      )}

      {/* 4. Master Bao (Kung-Fu Rupee Panda) */}
      {variant === 'panda' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#D1FAE5" />
          {/* Martial Arts Vest */}
          <path d="M34 82 Q60 72 86 82 L90 108 H30 Z" fill="#059669" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="60" cy="95" r="9" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <text x="60" y="99.5" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">₹</text>
          {/* Round Black Panda Ears */}
          <circle cx="34" cy="30" r="11" fill="#1E293B" />
          <circle cx="86" cy="30" r="11" fill="#1E293B" />
          {/* Panda Head */}
          <ellipse cx="60" cy="54" rx="30" ry="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          {/* Red Kung-Fu Headband */}
          <path d="M31 40 Q60 33 89 40 L89 46 Q60 39 31 46 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
          <motion.path
            d="M89 42 Q102 36 105 46 Q96 48 89 45"
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth="2"
            style={{ transformOrigin: '89px 43px' }}
            animate={waveAnim}
          />
          {/* Classic Panda Eye Patches */}
          <ellipse cx="47" cy="54" rx="8.5" ry="10" fill="#1E293B" transform="rotate(-14 47 54)" />
          <ellipse cx="73" cy="54" rx="8.5" ry="10" fill="#1E293B" transform="rotate(14 73 54)" />
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 53px' }}>
            <circle cx="48" cy="53" r="4" fill="#FFFFFF" />
            <circle cx="49" cy="53" r="2.2" fill="#0F172A" />
            <circle cx="72" cy="53" r="4" fill="#FFFFFF" />
            <circle cx="71" cy="53" r="2.2" fill="#0F172A" />
          </motion.g>
          {/* Nose & Big Grin */}
          <ellipse cx="60" cy="62" rx="5" ry="3.2" fill="#1E293B" />
          <path d="M51 67 Q60 75 69 67" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Waving Paw + Glowing Gold Rupee Coin */}
          <motion.g style={{ transformOrigin: '92px 76px' }} animate={waveAnim}>
            <circle cx="96" cy="64" r="10" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
            <text x="96" y="68.5" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#78350F">₹</text>
          </motion.g>
        </svg>
      )}

      {/* 5. Turbo Whiskers (Retro Rubberhose Cartoon Hero) */}
      {variant === 'turbo' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#E0F2FE" />
          {/* Energetic Red Scarf */}
          <motion.path
            d="M36 80 Q14 74 14 88 Q26 92 38 86"
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth="2.2"
            style={{ transformOrigin: '36px 82px' }}
            animate={wagAnim}
          />
          {/* Body */}
          <path d="M40 82 Q60 76 80 82 L84 108 H36 Z" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <path d="M42 78 Q60 85 78 78 L76 85 Q60 92 44 85 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
          {/* Pointy Retro Cat Ears */}
          <polygon points="34,42 28,16 50,30" fill="#0F172A" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="86,42 92,16 70,30" fill="#0F172A" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="60" cy="54" rx="28" ry="25" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          {/* Cream Retro Mask Face */}
          <path d="M36 52 Q47 34 60 44 Q73 34 84 52 Q84 74 60 77 Q36 74 36 52 Z" fill="#FFFBEB" />
          {/* Retro Pie-Cut Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 51px' }}>
            <ellipse cx="50" cy="51" rx="5.5" ry="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <ellipse cx="51" cy="52" rx="3" ry="5" fill="#0F172A" />
            <polygon points="51,51 55,48 54,53" fill="#FFFFFF" />
            <ellipse cx="70" cy="51" rx="5.5" ry="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
            <ellipse cx="69" cy="52" rx="3" ry="5" fill="#0F172A" />
            <polygon points="69,51 73,48 72,53" fill="#FFFFFF" />
          </motion.g>
          {/* Cheerful Smile */}
          <ellipse cx="60" cy="60" rx="4.5" ry="3" fill="#1E293B" />
          <path d="M48 65 Q60 74 72 65" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Oversized White Cartoon Glove + Checkmark Flag */}
          <motion.g style={{ transformOrigin: '86px 82px' }} animate={waveAnim}>
            <circle cx="94" cy="66" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="94" cy="66" r="7" fill="#22C55E" />
            <polyline points="90,66 93,69 98,63" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      )}

      {/* 6. Piko Dragon (Pocket Story Dragon) */}
      {variant === 'dragon' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#FEF3C7" />
          {/* Cute Flapping Wings */}
          <motion.path
            d="M34 72 Q10 52 18 40 Q32 46 38 62 Z"
            fill="#F97316"
            stroke="#1E293B"
            strokeWidth="2.2"
            style={{ transformOrigin: '36px 68px' }}
            animate={wagAnim}
          />
          <motion.path
            d="M86 72 Q110 52 102 40 Q88 46 82 62 Z"
            fill="#F97316"
            stroke="#1E293B"
            strokeWidth="2.2"
            style={{ transformOrigin: '84px 68px' }}
            animate={waveAnim}
          />
          {/* Little Golden Horns */}
          <polygon points="42,32 34,14 50,26" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="78,32 86,14 70,26" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Dragon Body & Cream Belly */}
          <ellipse cx="60" cy="88" rx="22" ry="18" fill="#14B8A6" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="60" cy="90" rx="13" ry="12" fill="#FEF9C3" />
          {/* Dragon Head */}
          <ellipse cx="60" cy="52" rx="27" ry="23" fill="#14B8A6" stroke="#1E293B" strokeWidth="2.5" />
          {/* Big Expressive Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 50px' }}>
            <ellipse cx="47" cy="50" rx="6" ry="7.2" fill="#0F172A" />
            <circle cx="45" cy="47" r="2.3" fill="#FFFFFF" />
            <ellipse cx="73" cy="50" rx="6" ry="7.2" fill="#0F172A" />
            <circle cx="71" cy="47" r="2.3" fill="#FFFFFF" />
          </motion.g>
          {/* Cute Snout & Happy Smile */}
          <ellipse cx="38" cy="59" rx="3.8" ry="2.2" fill="#FDA4AF" />
          <ellipse cx="82" cy="59" rx="3.8" ry="2.2" fill="#FDA4AF" />
          <path d="M51 62 Q60 69 69 62" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          {/* Open Bilingual Book */}
          <path d="M36 86 Q48 81 60 87 Q72 81 84 86 V104 Q72 99 60 105 Q48 99 36 104 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          <text x="48" y="98" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#D97706">A</text>
          <text x="72" y="98" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#2563EB">அ</text>
        </svg>
      )}

      {/* 7. Neo-Chibi Bot (Cyberpunk Mecha Bot) */}
      {variant === 'bot' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#CFFAFE" />
          {/* Antenna */}
          <motion.g style={{ transformOrigin: '60px 28px' }} animate={waveAnim}>
            <line x1="60" y1="28" x2="60" y2="12" stroke="#0E7490" strokeWidth="4" strokeLinecap="round" />
            <circle cx="60" cy="11" r="5.5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          </motion.g>
          {/* Side Headphones */}
          <rect x="20" y="42" width="10" height="24" rx="5" fill="#06B6D4" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="90" y="42" width="10" height="24" rx="5" fill="#06B6D4" stroke="#1E293B" strokeWidth="2.2" />
          {/* Rounded Torso */}
          <rect x="38" y="80" width="44" height="26" rx="11" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="60" cy="93" r="6" fill="#06B6D4" />
          {/* Mecha Helmet Head */}
          <rect x="28" y="26" width="64" height="54" rx="20" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
          {/* Dark Glowing Visor */}
          <rect x="35" y="36" width="50" height="32" rx="12" fill="#0F172A" />
          {/* Happy Glowing Cyan Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 50px' }}>
            <path d="M43 52 Q48 44 53 52" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M67 52 Q72 44 77 52" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          </motion.g>
          <ellipse cx="43" cy="58" rx="3.5" ry="2" fill="#F472B6" />
          <ellipse cx="77" cy="58" rx="3.5" ry="2" fill="#F472B6" />
          <path d="M55 58 Q60 62 65 58" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Waving Robot Claw */}
          <motion.g style={{ transformOrigin: '88px 86px' }} animate={waveAnim}>
            <line x1="84" y1="88" x2="98" y2="72" stroke="#06B6D4" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="70" r="6" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          </motion.g>
        </svg>
      )}

      {/* 8. Captain Flipper (Cool Streetwear Penguin) */}
      {variant === 'penguin' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#CCFBF1" />
          {/* Hoodie Torso */}
          <path d="M34 82 Q60 72 86 82 L90 108 H30 Z" fill="#0D9488" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="60" cy="95" rx="16" ry="13" fill="#FFFFFF" />
          {/* Penguin Head */}
          <ellipse cx="60" cy="54" rx="28" ry="25" fill="#1E293B" />
          <path d="M38 55 Q48 40 60 49 Q72 40 82 55 Q82 74 60 76 Q38 74 38 55 Z" fill="#FFFFFF" />
          {/* Backwards Snapback Cap */}
          <path d="M34 38 Q60 16 86 38 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="74" y="32" width="22" height="7" rx="3.5" fill="#EA580C" stroke="#1E293B" strokeWidth="2" />
          {/* Cool Sunglasses */}
          <rect x="37" y="45" width="20" height="12" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <rect x="63" y="45" width="20" height="12" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <line x1="57" y1="50" x2="63" y2="50" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="41" y1="48" x2="46" y2="53" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="67" y1="48" x2="72" y2="53" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          {/* Orange Beak */}
          <polygon points="54,60 66,60 60,67" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Waving Flipper with Mini Compass */}
          <motion.g style={{ transformOrigin: '86px 86px' }} animate={waveAnim}>
            <ellipse cx="94" cy="76" rx="8" ry="13" fill="#1E293B" transform="rotate(-28 94 76)" />
            <circle cx="98" cy="60" r="9" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
            <polygon points="98,53 101,60 95,60" fill="#EF4444" />
            <polygon points="98,67 101,60 95,60" fill="#0F766E" />
          </motion.g>
        </svg>
      )}

      {/* 9. Lumi Bunny (Magical Star Bunny) */}
      {variant === 'bunny' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#FFE4E6" />
          {/* Tall Wiggling Bunny Ears */}
          <motion.g style={{ transformOrigin: '44px 40px' }} animate={wagAnim}>
            <ellipse cx="42" cy="24" rx="8.5" ry="19" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" transform="rotate(-10 42 24)" />
            <ellipse cx="42" cy="25" rx="4.2" ry="12" fill="#FDA4AF" transform="rotate(-10 42 25)" />
          </motion.g>
          <ellipse cx="78" cy="24" rx="8.5" ry="19" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" transform="rotate(10 78 24)" />
          <ellipse cx="78" cy="25" rx="4.2" ry="12" fill="#FDA4AF" transform="rotate(10 78 25)" />
          {/* Dress & Head */}
          <path d="M38 82 Q60 76 82 82 L86 108 H34 Z" fill="#F43F5E" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="60" cy="56" rx="28" ry="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          {/* Star Hairpin */}
          <polygon points="82,36 85,42 91,43 86,47 87,53 82,50 77,53 78,47 73,43 79,42" fill="#FACC15" stroke="#1E293B" strokeWidth="1.5" />
          {/* Giant Sparkling Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 54px' }}>
            <ellipse cx="47" cy="54" rx="6" ry="7.2" fill="#881337" />
            <circle cx="45" cy="51" r="2.3" fill="#FFFFFF" />
            <circle cx="49" cy="56" r="1.2" fill="#FDE047" />
            <ellipse cx="73" cy="54" rx="6" ry="7.2" fill="#881337" />
            <circle cx="71" cy="51" r="2.3" fill="#FFFFFF" />
            <circle cx="75" cy="56" r="1.2" fill="#FDE047" />
          </motion.g>
          <ellipse cx="37" cy="61" rx="4.5" ry="2.4" fill="#FECDD3" />
          <ellipse cx="83" cy="61" rx="4.5" ry="2.4" fill="#FECDD3" />
          <polygon points="57,60 63,60 60,64" fill="#FB7185" />
          <path d="M53 66 Q60 72 67 66" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving Star Wand + Sound Glow */}
          <motion.g style={{ transformOrigin: '88px 86px' }} animate={waveAnim}>
            <line x1="88" y1="88" x2="100" y2="64" stroke="#A855F7" strokeWidth="4" strokeLinecap="round" />
            <motion.circle cx="102" cy="58" r="8" fill="#FACC15" stroke="#1E293B" strokeWidth="2" animate={pulseAnim} />
          </motion.g>
        </svg>
      )}

      {/* 10. Chef Boba (Cozy Chai Bear) */}
      {variant === 'bear' && (
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <circle cx="60" cy="64" r="48" fill="#FFEDD5" />
          {/* Bear Ears */}
          <circle cx="34" cy="34" r="10" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="34" cy="34" r="5" fill="#FDE68A" />
          <circle cx="86" cy="34" r="10" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="86" cy="34" r="5" fill="#FDE68A" />
          {/* Cozy Apron & Body */}
          <path d="M36 82 Q60 74 84 82 L88 108 H32 Z" fill="#EA580C" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="44" y="84" width="32" height="24" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          {/* Bear Head */}
          <ellipse cx="60" cy="56" rx="28" ry="24" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
          {/* Puffy White Chef Hat */}
          <path d="M42 32 C34 22 44 10 54 15 C58 8 68 10 70 16 C80 12 86 24 78 32 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="42" y="29" width="36" height="7" rx="2" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          {/* Snout & Rosy Cheeks */}
          <ellipse cx="60" cy="63" rx="13" ry="10" fill="#FEF3C7" />
          <ellipse cx="39" cy="60" rx="4" ry="2.2" fill="#FCA5A5" />
          <ellipse cx="81" cy="60" rx="4" ry="2.2" fill="#FCA5A5" />
          {/* Eyes */}
          <motion.g animate={blinkAnim} style={{ transformOrigin: '60px 52px' }}>
            <circle cx="47" cy="52" r="5" fill="#1E293B" />
            <circle cx="45.5" cy="50" r="1.8" fill="#FFFFFF" />
            <circle cx="73" cy="52" r="5" fill="#1E293B" />
            <circle cx="71.5" cy="50" r="1.8" fill="#FFFFFF" />
          </motion.g>
          <ellipse cx="60" cy="59" rx="4.5" ry="3" fill="#1E293B" />
          <path d="M53 65 Q60 70 67 65" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving Wooden Spoon */}
          <motion.g style={{ transformOrigin: '88px 86px' }} animate={waveAnim}>
            <line x1="88" y1="88" x2="100" y2="62" stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="102" cy="56" rx="5.5" ry="8" fill="#B45309" stroke="#1E293B" strokeWidth="1.8" transform="rotate(24 102 56)" />
          </motion.g>
        </svg>
      )}
    </motion.div>
  );
}

export function speakTopicGuide(text: string, lang: Language): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
  window.speechSynthesis.speak(utter);
  return true;
}

interface TopicCartoonGuideCardProps {
  categoryId: CategoryId;
  customInstruction?: string;
  compact?: boolean;
}

export function TopicCartoonGuideCard({
  categoryId,
  customInstruction,
  compact = false,
}: TopicCartoonGuideCardProps) {
  const { lang, showToast } = useApp();
  const guide = TOPIC_CARTOON_GUIDES[categoryId];
  const category = getCategoryById(categoryId);
  const message = customInstruction || t(guide.tip, lang);

  const handleListen = () => {
    const ok = speakTopicGuide(message, lang);
    if (!ok) {
      showToast(
        lang === 'ta'
          ? 'உங்கள் உலாவியில் குரல் வாசிப்பு ஆதரிக்கப்படவில்லை.'
          : 'Voice playback is not supported in this browser.',
        'error'
      );
    }
  };

  return (
    <div
      className={cn(
        'flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80',
        compact ? 'p-3.5' : 'p-4'
      )}
    >
      <TopicCartoonMascot categoryId={categoryId} size={compact ? 'sm' : 'md'} />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            {t(guide.characterName, lang)}
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              {' '}
              · {t(guide.styleLabel, lang)}
              {category ? ` · ${t(category.name, lang)}` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={handleListen}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'கேள்' : 'Listen'}</span>
          </button>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );
}
