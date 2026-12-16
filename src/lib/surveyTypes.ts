import { BilingualText } from '@/src/types';

export const SURVEY_LIMITS = {
  MAX_QUESTIONS: 50,
  MAX_OPTIONS: 25,
  MAX_TITLE_LEN: 200,
  MAX_DESC_LEN: 1500,
  MAX_INSTRUCTIONS_LEN: 1500,
  MAX_WELCOME_LEN: 1000,
  MAX_Q_TITLE_LEN: 300,
  MAX_Q_DESC_LEN: 400,
  MAX_OPTION_LEN: 120,
  MAX_ANSWER_TEXT_LEN: 2000,
  MAX_RESPONDENT_LABEL_LEN: 80,
} as const;

export type QuestionType =
  | 'multiple-choice'
  | 'checkboxes'
  | 'dropdown'
  | 'short-answer'
  | 'long-answer'
  | 'rating-scale'
  | 'linear-scale'
  | 'date';

export type SurveyStatus = 'draft' | 'published' | 'closed';

export type SurveyAccentKey =
  | 'ocean'
  | 'violet'
  | 'emerald'
  | 'rose'
  | 'amber'
  | 'slate';

export type SurveyHeaderStyle = 'gradient' | 'minimal' | 'framed';
export type SurveyButtonShape = 'rounded' | 'pill' | 'sharp';

export interface SurveyTheme {
  accent: SurveyAccentKey;
  style: SurveyHeaderStyle;
  buttonShape: SurveyButtonShape;
}

export interface SurveyQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
}

export interface SurveyDocument {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  instructions: string;
  welcomeMessage: string;
  status: SurveyStatus;
  theme: SurveyTheme;
  questions: SurveyQuestion[];
  createdAtMs: number;
  updatedAtMs: number;
  isPersisted?: boolean;
}

export type AnswerValue = string | number | string[];

export interface SurveyResponseDocument {
  id: string;
  surveyId: string;
  answers: Record<string, AnswerValue>;
  respondentLabel: string;
  completionSeconds: number;
  submittedAtMs: number;
}

export const QUESTION_TYPE_META: Record<
  QuestionType,
  {
    label: BilingualText;
    shortDesc: BilingualText;
    hasOptions: boolean;
    hasScale: boolean;
  }
> = {
  'multiple-choice': {
    label: { en: 'Multiple Choice', ta: 'பல தேர்வு (ஒன்று)' },
    shortDesc: { en: 'Pick one option', ta: 'ஒரு பதிலைத் தேர்ந்தெடுக்க' },
    hasOptions: true,
    hasScale: false,
  },
  checkboxes: {
    label: { en: 'Checkboxes', ta: 'தேர்வுப் பெட்டிகள் (பல)' },
    shortDesc: { en: 'Select one or more', ta: 'ஒன்றுக்கு மேற்பட்டவை' },
    hasOptions: true,
    hasScale: false,
  },
  dropdown: {
    label: { en: 'Dropdown', ta: 'கீழிறங்கு பட்டியல்' },
    shortDesc: { en: 'Compact menu list', ta: 'மெனு பட்டியலிலிருந்து தேர்வு' },
    hasOptions: true,
    hasScale: false,
  },
  'short-answer': {
    label: { en: 'Short Answer', ta: 'குறுகிய பதில்' },
    shortDesc: { en: 'Single-line text', ta: 'ஒரு வரி உரை' },
    hasOptions: false,
    hasScale: false,
  },
  'long-answer': {
    label: { en: 'Long Answer', ta: 'விரிவான பதில்' },
    shortDesc: { en: 'Multi-line paragraph', ta: 'பத்தி வடிவ பதில்' },
    hasOptions: false,
    hasScale: false,
  },
  'rating-scale': {
    label: { en: 'Rating Scale', ta: 'நட்சத்திர மதிப்பீடு' },
    shortDesc: { en: '1 to 5 stars', ta: '1 முதல் 5 நட்சத்திரங்கள்' },
    hasOptions: false,
    hasScale: true,
  },
  'linear-scale': {
    label: { en: 'Linear Scale', ta: 'நேர்கோட்டு அளவுகோல்' },
    shortDesc: { en: 'Numeric range (e.g. 1–10)', ta: 'எண் அளவுகோல் (1–10)' },
    hasOptions: false,
    hasScale: true,
  },
  date: {
    label: { en: 'Date', ta: 'தேதி' },
    shortDesc: { en: 'Calendar date input', ta: 'நாட்காட்டி தேதி' },
    hasOptions: false,
    hasScale: false,
  },
};

export const SURVEY_ACCENTS: Record<
  SurveyAccentKey,
  {
    label: BilingualText;
    hex: string;
    gradientClass: string;
    badgeBgClass: string;
    buttonBgClass: string;
    ringClass: string;
    borderAccentClass: string;
  }
> = {
  ocean: {
    label: { en: 'Ocean Blue', ta: 'கடல் நீலம்' },
    hex: '#2563eb',
    gradientClass: 'from-blue-600 via-indigo-600 to-sky-500',
    badgeBgClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    buttonBgClass: 'bg-blue-600 hover:bg-blue-700 text-white',
    ringClass: 'focus:ring-blue-600/25 focus:border-blue-600',
    borderAccentClass: 'border-t-blue-600',
  },
  violet: {
    label: { en: 'Royal Violet', ta: 'ஊதா' },
    hex: '#7c3aed',
    gradientClass: 'from-violet-600 via-purple-600 to-fuchsia-500',
    badgeBgClass: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
    buttonBgClass: 'bg-violet-600 hover:bg-violet-700 text-white',
    ringClass: 'focus:ring-violet-600/25 focus:border-violet-600',
    borderAccentClass: 'border-t-violet-600',
  },
  emerald: {
    label: { en: 'Emerald Mint', ta: 'மரகதப் பச்சை' },
    hex: '#059669',
    gradientClass: 'from-emerald-600 via-teal-600 to-cyan-500',
    badgeBgClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    buttonBgClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    ringClass: 'focus:ring-emerald-600/25 focus:border-emerald-600',
    borderAccentClass: 'border-t-emerald-600',
  },
  rose: {
    label: { en: 'Rose Berry', ta: 'ரோஜா சிவப்பு' },
    hex: '#e11d48',
    gradientClass: 'from-rose-600 via-pink-600 to-orange-500',
    badgeBgClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    buttonBgClass: 'bg-rose-600 hover:bg-rose-700 text-white',
    ringClass: 'focus:ring-rose-600/25 focus:border-rose-600',
    borderAccentClass: 'border-t-rose-600',
  },
  amber: {
    label: { en: 'Amber Gold', ta: 'தங்க மஞ்சள்' },
    hex: '#d97706',
    gradientClass: 'from-amber-600 via-orange-500 to-yellow-500',
    badgeBgClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    buttonBgClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    ringClass: 'focus:ring-amber-600/25 focus:border-amber-600',
    borderAccentClass: 'border-t-amber-600',
  },
  slate: {
    label: { en: 'Obsidian Slate', ta: 'கருஞ்சாம்பல்' },
    hex: '#334155',
    gradientClass: 'from-slate-800 via-slate-700 to-slate-600',
    badgeBgClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    buttonBgClass: 'bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white',
    ringClass: 'focus:ring-slate-500/25 focus:border-slate-600',
    borderAccentClass: 'border-t-slate-700',
  },
};
