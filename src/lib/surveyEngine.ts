import { PDFDocument } from 'pdf-lib';
import { Language } from '@/src/types';
import { downloadBlob, downloadText } from '@/src/lib/utils';
import {
  AnswerValue,
  QUESTION_TYPE_META,
  QuestionType,
  SURVEY_ACCENTS,
  SURVEY_LIMITS,
  SurveyDocument,
  SurveyQuestion,
  SurveyResponseDocument,
} from '@/src/lib/surveyTypes';

function randomToken(len = 10): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function generateSurveyId(): string {
  return `srv_${Date.now().toString(36)}_${randomToken(6)}`;
}

export function generateResponseId(): string {
  return `rsp_${Date.now().toString(36)}_${randomToken(7)}`;
}

export function generateQuestionId(): string {
  return `q_${Date.now().toString(36)}_${randomToken(5)}`;
}

export function createQuestionTemplate(
  type: QuestionType,
  lang: Language = 'en'
): SurveyQuestion {
  const id = generateQuestionId();
  switch (type) {
    case 'multiple-choice':
      return {
        id,
        type,
        title: lang === 'ta' ? 'உங்கள் விருப்பத்தைத் தேர்ந்தெடுக்கவும்' : 'Select one option',
        description: '',
        required: true,
        options:
          lang === 'ta'
            ? ['விருப்பம் 1', 'விருப்பம் 2', 'விருப்பம் 3']
            : ['Option 1', 'Option 2', 'Option 3'],
      };
    case 'checkboxes':
      return {
        id,
        type,
        title: lang === 'ta' ? 'பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்' : 'Select all that apply',
        description: '',
        required: false,
        options:
          lang === 'ta'
            ? ['பண்பு 1', 'பண்பு 2', 'பண்பு 3']
            : ['Choice A', 'Choice B', 'Choice C'],
      };
    case 'dropdown':
      return {
        id,
        type,
        title: lang === 'ta' ? 'பட்டியலிலிருந்து தேர்ந்தெடுக்கவும்' : 'Choose from list',
        description: '',
        required: true,
        options:
          lang === 'ta'
            ? ['வகை 1', 'வகை 2', 'வகை 3']
            : ['Category A', 'Category B', 'Category C'],
      };
    case 'short-answer':
      return {
        id,
        type,
        title: lang === 'ta' ? 'உங்கள் குறுகிய பதில்' : 'Your short answer',
        description: '',
        required: false,
      };
    case 'long-answer':
      return {
        id,
        type,
        title: lang === 'ta' ? 'உங்கள் கருத்துகளை விரிவாகப் பகிரவும்' : 'Share your detailed feedback',
        description: '',
        required: false,
      };
    case 'rating-scale':
      return {
        id,
        type,
        title: lang === 'ta' ? 'ஒட்டுமொத்த அனுபவத்திற்கு மதிப்பளிக்கவும்' : 'How would you rate your experience?',
        description: '',
        required: true,
        scaleMin: 1,
        scaleMax: 5,
        scaleMinLabel: lang === 'ta' ? 'மிகக் குறைவு' : 'Poor',
        scaleMaxLabel: lang === 'ta' ? 'சிறப்பு' : 'Excellent',
      };
    case 'linear-scale':
      return {
        id,
        type,
        title: lang === 'ta' ? 'பரிந்துரைக்கும் வாய்ப்பு எவ்வளவு?' : 'How likely are you to recommend this?',
        description: '',
        required: true,
        scaleMin: 1,
        scaleMax: 10,
        scaleMinLabel: lang === 'ta' ? 'வாய்ப்பில்லை' : 'Not likely',
        scaleMaxLabel: lang === 'ta' ? 'நிச்சயம்' : 'Very likely',
      };
    case 'date':
      return {
        id,
        type,
        title: lang === 'ta' ? 'தேதியைத் தேர்ந்தெடுக்கவும்' : 'Select a date',
        description: '',
        required: false,
      };
  }
}

export function createEmptySurveyDraft(
  ownerId = 'local-draft',
  ownerName = 'EverydayHub Creator',
  lang: Language = 'en'
): SurveyDocument {
  const now = Date.now();
  return {
    id: generateSurveyId(),
    ownerId,
    ownerName: ownerName.slice(0, 120) || 'EverydayHub Creator',
    title: lang === 'ta' ? 'புதிய கருத்துக்கணிப்பு' : 'Untitled Survey',
    description:
      lang === 'ta'
        ? 'உங்கள் மதிப்புமிக்க கருத்துகளைப் பகிர்ந்து கொள்ளுங்கள்.'
        : 'Thank you for sharing your honest feedback with us.',
    instructions:
      lang === 'ta'
        ? 'நட்சத்திரக் குறி (*) உள்ள கட்டாயக் கேள்விகளுக்குப் பதிலளிக்கவும்.'
        : 'Please answer all required questions marked with an asterisk (*).',
    welcomeMessage:
      lang === 'ta'
        ? 'வணக்கம்! இந்தக் கருத்துக்கணிப்பை முடிக்க 2 நிமிடங்கள் மட்டுமே ஆகும்.'
        : 'Welcome! This quick survey takes about 2 minutes to complete.',
    status: 'draft',
    theme: {
      accent: 'ocean',
      style: 'gradient',
      buttonShape: 'rounded',
    },
    questions: [
      createQuestionTemplate('multiple-choice', lang),
      createQuestionTemplate('rating-scale', lang),
    ],
    createdAtMs: now,
    updatedAtMs: now,
    isPersisted: false,
  };
}

export function reorderQuestions(
  questions: SurveyQuestion[],
  fromIndex: number,
  toIndex: number
): SurveyQuestion[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= questions.length ||
    toIndex >= questions.length ||
    fromIndex === toIndex
  ) {
    return questions;
  }
  const copy = [...questions];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function duplicateQuestion(
  questions: SurveyQuestion[],
  index: number
): SurveyQuestion[] {
  if (
    index < 0 ||
    index >= questions.length ||
    questions.length >= SURVEY_LIMITS.MAX_QUESTIONS
  ) {
    return questions;
  }
  const source = questions[index];
  const clone: SurveyQuestion = {
    ...source,
    id: generateQuestionId(),
    title: `${source.title} (Copy)`.slice(0, SURVEY_LIMITS.MAX_Q_TITLE_LEN),
    options: source.options ? [...source.options] : undefined,
  };
  const copy = [...questions];
  copy.splice(index + 1, 0, clone);
  return copy;
}

/**
 * Clamp and normalize a survey payload strictly matching firebase-blueprint.json
 * constraints before writing to Firestore.
 */
export function sanitizeSurveyPayload(
  survey: SurveyDocument,
  ownerId: string,
  ownerName: string
) {
  const safeId = survey.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || generateSurveyId();

  const sanitizedQuestions = survey.questions
    .slice(0, SURVEY_LIMITS.MAX_QUESTIONS)
    .map((q) => {
      const meta = QUESTION_TYPE_META[q.type];
      const base: SurveyQuestion = {
        id: (q.id || generateQuestionId()).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
        type: q.type,
        title: (q.title || 'Question').trim().slice(0, SURVEY_LIMITS.MAX_Q_TITLE_LEN),
        description: (q.description || '').trim().slice(0, SURVEY_LIMITS.MAX_Q_DESC_LEN),
        required: Boolean(q.required),
      };

      if (meta.hasOptions) {
        const cleanOpts = (q.options || [])
          .map((opt) => opt.trim().slice(0, SURVEY_LIMITS.MAX_OPTION_LEN))
          .filter(Boolean)
          .slice(0, SURVEY_LIMITS.MAX_OPTIONS);
        base.options = cleanOpts.length >= 2 ? cleanOpts : ['Option 1', 'Option 2'];
      }

      if (meta.hasScale) {
        const min = q.type === 'rating-scale' ? 1 : Math.max(0, Math.min(5, Number(q.scaleMin ?? 1)));
        const max =
          q.type === 'rating-scale'
            ? Math.max(3, Math.min(5, Number(q.scaleMax ?? 5)))
            : Math.max(min + 1, Math.min(10, Number(q.scaleMax ?? 10)));
        base.scaleMin = min;
        base.scaleMax = max;
        base.scaleMinLabel = (q.scaleMinLabel || '').trim().slice(0, 60);
        base.scaleMaxLabel = (q.scaleMaxLabel || '').trim().slice(0, 60);
      }

      return base;
    });

  return {
    id: safeId,
    ownerId: ownerId.slice(0, 128),
    ownerName: (ownerName || 'EverydayHub Creator').trim().slice(0, 120) || 'EverydayHub Creator',
    title: (survey.title || 'Untitled Survey').trim().slice(0, SURVEY_LIMITS.MAX_TITLE_LEN) || 'Untitled Survey',
    description: (survey.description || '').trim().slice(0, SURVEY_LIMITS.MAX_DESC_LEN),
    instructions: (survey.instructions || '').trim().slice(0, SURVEY_LIMITS.MAX_INSTRUCTIONS_LEN),
    welcomeMessage: (survey.welcomeMessage || '').trim().slice(0, SURVEY_LIMITS.MAX_WELCOME_LEN),
    status: survey.status,
    theme: {
      accent: survey.theme.accent,
      style: survey.theme.style,
      buttonShape: survey.theme.buttonShape,
    },
    questions: sanitizedQuestions,
  };
}

export function validateSurveyDraft(
  survey: SurveyDocument,
  lang: Language
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!survey.title.trim()) {
    errors.push(
      lang === 'ta'
        ? 'கருத்துக்கணிப்பு தலைப்பை உள்ளிடவும்.'
        : 'Survey title is required.'
    );
  }

  if (survey.questions.length === 0) {
    errors.push(
      lang === 'ta'
        ? 'குறைந்தது ஒரு கேள்வியாவது சேர்க்கவும்.'
        : 'Add at least one question before saving or publishing.'
    );
  }

  survey.questions.forEach((q, idx) => {
    const num = idx + 1;
    if (!q.title.trim()) {
      errors.push(
        lang === 'ta'
          ? `கேள்வி #${num}-க்கு தலைப்பு தேவை.`
          : `Question #${num} needs a question prompt.`
      );
    }
    if (QUESTION_TYPE_META[q.type].hasOptions) {
      const nonEmptyOpts = (q.options || []).filter((o) => o.trim().length > 0);
      if (nonEmptyOpts.length < 2) {
        errors.push(
          lang === 'ta'
            ? `கேள்வி #${num}-க்கு குறைந்தது 2 விருப்பங்கள் இருக்க வேண்டும்.`
            : `Question #${num} must have at least 2 non-empty options.`
        );
      }
    }
    if (q.type === 'linear-scale') {
      const min = Number(q.scaleMin ?? 1);
      const max = Number(q.scaleMax ?? 10);
      if (min >= max) {
        errors.push(
          lang === 'ta'
            ? `கேள்வி #${num}: அதிகபட்ச மதிப்பு குறைந்தபட்ச மதிப்பை விட அதிகமாக இருக்க வேண்டும்.`
            : `Question #${num}: scale maximum must be greater than minimum.`
        );
      }
    }
  });

  return { valid: errors.length === 0, errors };
}

export function validateRespondentSubmission(
  questions: SurveyQuestion[],
  answers: Record<string, AnswerValue>,
  respondentLabel: string,
  lang: Language
): {
  valid: boolean;
  errors: Record<string, string>;
  sanitizedAnswers: Record<string, AnswerValue>;
  cleanLabel: string;
} {
  const errors: Record<string, string> = {};
  const sanitizedAnswers: Record<string, AnswerValue> = {};

  for (const q of questions.slice(0, SURVEY_LIMITS.MAX_QUESTIONS)) {
    const raw = answers[q.id];

    if (q.type === 'checkboxes') {
      const arr = Array.isArray(raw)
        ? raw.map((item) => String(item).trim().slice(0, SURVEY_LIMITS.MAX_OPTION_LEN)).filter(Boolean)
        : [];
      if (q.required && arr.length === 0) {
        errors[q.id] =
          lang === 'ta' ? 'குறைந்தது ஒன்றைத் தேர்ந்தெடுக்கவும்.' : 'Please select at least one option.';
      } else if (arr.length > 0) {
        sanitizedAnswers[q.id] = arr.slice(0, SURVEY_LIMITS.MAX_OPTIONS);
      }
      continue;
    }

    if (q.type === 'rating-scale' || q.type === 'linear-scale') {
      const num = typeof raw === 'number' ? raw : raw !== undefined && raw !== '' ? Number(raw) : NaN;
      const min = q.scaleMin ?? 1;
      const max = q.scaleMax ?? (q.type === 'rating-scale' ? 5 : 10);
      if (q.required && (!Number.isFinite(num) || num < min || num > max)) {
        errors[q.id] =
          lang === 'ta' ? `${min} முதல் ${max} வரை மதிப்பிடவும்.` : `Please select a value from ${min} to ${max}.`;
      } else if (Number.isFinite(num) && num >= min && num <= max) {
        sanitizedAnswers[q.id] = num;
      }
      continue;
    }

    const str = typeof raw === 'string' ? raw.trim().slice(0, SURVEY_LIMITS.MAX_ANSWER_TEXT_LEN) : '';
    if (q.required && !str) {
      errors[q.id] =
        lang === 'ta' ? 'இந்தக் கேள்விக்குப் பதில் கட்டாயம்.' : 'This question is required.';
    } else if (str) {
      if (q.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        errors[q.id] =
          lang === 'ta' ? 'சரியான தேதியைத் தேர்ந்தெடுக்கவும்.' : 'Please pick a valid date.';
      } else {
        sanitizedAnswers[q.id] = str;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitizedAnswers,
    cleanLabel: respondentLabel.trim().slice(0, SURVEY_LIMITS.MAX_RESPONDENT_LABEL_LEN),
  };
}

export function buildShareableSurveyUrl(surveyId: string, baseHref?: string): string {
  const cleanId = surveyId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (baseHref) {
    const cleanBase = baseHref.split('#')[0];
    return `${cleanBase}#survey/${cleanId}`;
  }
  if (typeof window !== 'undefined') {
    const cleanBase = `${window.location.origin}${window.location.pathname}`;
    return `${cleanBase}#survey/${cleanId}`;
  }
  return `#survey/${cleanId}`;
}

export interface QuestionAnalyticsSummary {
  questionId: string;
  answeredCount: number;
  optionCounts: Record<string, number>;
  averageScore?: number;
  minScore?: number;
  maxScore?: number;
  textSamples: string[];
}

export function summarizeQuestionResponses(
  question: SurveyQuestion,
  responses: SurveyResponseDocument[]
): QuestionAnalyticsSummary {
  const optionCounts: Record<string, number> = {};
  const textSamples: string[] = [];
  let answeredCount = 0;
  let numericSum = 0;
  let numericCount = 0;
  let minScore: number | undefined;
  let maxScore: number | undefined;

  if (question.options) {
    for (const opt of question.options) {
      optionCounts[opt] = 0;
    }
  }

  for (const resp of responses) {
    const val = resp.answers[question.id];
    if (val === undefined || val === null || val === '') continue;

    if (Array.isArray(val)) {
      if (val.length === 0) continue;
      answeredCount++;
      for (const item of val) {
        optionCounts[item] = (optionCounts[item] || 0) + 1;
      }
      continue;
    }

    if (typeof val === 'number') {
      answeredCount++;
      numericSum += val;
      numericCount++;
      minScore = minScore === undefined ? val : Math.min(minScore, val);
      maxScore = maxScore === undefined ? val : Math.max(maxScore, val);
      const key = String(val);
      optionCounts[key] = (optionCounts[key] || 0) + 1;
      continue;
    }

    const strVal = String(val).trim();
    if (!strVal) continue;
    answeredCount++;
    if (QUESTION_TYPE_META[question.type].hasOptions) {
      optionCounts[strVal] = (optionCounts[strVal] || 0) + 1;
    } else {
      textSamples.push(strVal);
    }
  }

  return {
    questionId: question.id,
    answeredCount,
    optionCounts,
    averageScore: numericCount > 0 ? Number((numericSum / numericCount).toFixed(2)) : undefined,
    minScore,
    maxScore,
    textSamples,
  };
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatAnswerForDisplay(val: AnswerValue | undefined): string {
  if (val === undefined || val === null) return '';
  if (Array.isArray(val)) return val.join('; ');
  return String(val);
}

export function buildSurveyResponsesCsv(
  survey: SurveyDocument,
  responses: SurveyResponseDocument[],
  lang: Language
): string {
  const headers = [
    lang === 'ta' ? 'பதில் எண்' : 'Response #',
    lang === 'ta' ? 'பதிலளித்தவர்' : 'Respondent',
    lang === 'ta' ? 'சமர்ப்பித்த நேரம்' : 'Submitted At',
    lang === 'ta' ? 'நேரம் (விநாடிகள்)' : 'Duration (s)',
    ...survey.questions.map((q, idx) => `Q${idx + 1}: ${q.title}`),
  ];

  const rows = responses.map((resp, idx) => {
    const dt = new Date(resp.submittedAtMs).toISOString();
    return [
      String(idx + 1),
      resp.respondentLabel || (lang === 'ta' ? 'அநாமதேயம்' : 'Anonymous'),
      dt,
      String(resp.completionSeconds ?? 0),
      ...survey.questions.map((q) => formatAnswerForDisplay(resp.answers[q.id])),
    ];
  });

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // Prefix UTF-8 BOM for Excel Tamil compatibility
  return '\uFEFF' + lines.join('\r\n');
}

export function downloadSurveyCsv(
  survey: SurveyDocument,
  responses: SurveyResponseDocument[],
  lang: Language
): void {
  const csv = buildSurveyResponsesCsv(survey, responses, lang);
  const slug =
    survey.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'survey';
  downloadText(csv, `${slug}-responses.csv`, 'text/csv;charset=utf-8');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [''];
}

/**
 * Render crisp multi-page A4 report via high-DPI HTML Canvas -> PNG -> pdf-lib PDF
 * so both English and Tamil scripts render cleanly without WinAnsi font errors.
 */
export async function exportSurveyResponsesPdf(
  survey: SurveyDocument,
  responses: SurveyResponseDocument[],
  lang: Language
): Promise<void> {
  const PAGE_W = 1190; // A4 @ 144 DPI
  const PAGE_H = 1684;
  const MARGIN = 72;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const accentHex = SURVEY_ACCENTS[survey.theme.accent]?.hex || '#2563eb';

  const pages: HTMLCanvasElement[] = [];

  const createPage = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable for PDF export.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    pages.push(canvas);
    return { canvas, ctx };
  };

  let { ctx } = createPage();
  let y = MARGIN;

  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - MARGIN) {
      const next = createPage();
      ctx = next.ctx;
      y = MARGIN;
    }
  };

  // Header accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(MARGIN, y, CONTENT_W, 10);
  y += 32;

  // Title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
  for (const line of wrapCanvasText(ctx, survey.title, CONTENT_W)) {
    ctx.fillText(line, MARGIN, y);
    y += 42;
  }

  // Metadata summary
  ctx.fillStyle = '#475569';
  ctx.font = '20px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
  const metaText =
    lang === 'ta'
      ? `மொத்தப் பதில்கள்: ${responses.length} · நிலை: ${survey.status.toUpperCase()} · உருவாக்கிய தேதி: ${new Date().toLocaleDateString()}`
      : `Total Responses: ${responses.length} · Status: ${survey.status.toUpperCase()} · Exported: ${new Date().toLocaleString()}`;
  ctx.fillText(metaText, MARGIN, y);
  y += 34;

  if (survey.description) {
    ctx.fillStyle = '#334155';
    ctx.font = '19px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
    for (const line of wrapCanvasText(ctx, survey.description, CONTENT_W)) {
      ensureSpace(28);
      ctx.fillText(line, MARGIN, y);
      y += 26;
    }
  }

  y += 18;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, y);
  ctx.lineTo(PAGE_W - MARGIN, y);
  ctx.stroke();
  y += 34;

  // Section 1: Question Summaries
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(
    lang === 'ta' ? 'கேள்வி வாரியான சுருக்கம்' : 'Question Summary',
    MARGIN,
    y
  );
  y += 34;

  survey.questions.forEach((q, idx) => {
    const summary = summarizeQuestionResponses(q, responses);
    ensureSpace(120);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
    for (const line of wrapCanvasText(ctx, `Q${idx + 1}. ${q.title}`, CONTENT_W)) {
      ensureSpace(28);
      ctx.fillText(line, MARGIN, y);
      y += 26;
    }

    ctx.fillStyle = '#475569';
    ctx.font = '17px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
    const statParts = [`${summary.answeredCount}/${responses.length} answered`];
    if (summary.averageScore !== undefined) {
      statParts.push(`Avg: ${summary.averageScore}`);
    }
    ctx.fillText(statParts.join(' · '), MARGIN, y);
    y += 24;

    if (QUESTION_TYPE_META[q.type].hasOptions) {
      for (const [opt, count] of Object.entries(summary.optionCounts)) {
        ensureSpace(26);
        const pct =
          summary.answeredCount > 0
            ? Math.round((count / summary.answeredCount) * 100)
            : 0;
        ctx.fillStyle = '#1e293b';
        ctx.font = '17px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(`• ${opt}: ${count} (${pct}%)`, MARGIN + 18, y);
        y += 23;
      }
    } else if (summary.textSamples.length > 0) {
      summary.textSamples.slice(0, 5).forEach((sample) => {
        for (const line of wrapCanvasText(ctx, `“${sample}”`, CONTENT_W - 24)) {
          ensureSpace(24);
          ctx.fillStyle = '#334155';
          ctx.font = '16px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(line, MARGIN + 18, y);
          y += 22;
        }
      });
    }
    y += 18;
  });

  // Section 2: Individual Submissions
  if (responses.length > 0) {
    ensureSpace(90);
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(MARGIN, y);
    ctx.lineTo(PAGE_W - MARGIN, y);
    ctx.stroke();
    y += 36;

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
    ctx.fillText(
      lang === 'ta' ? 'தனிப்பட்ட பதில்கள்' : 'Individual Responses',
      MARGIN,
      y
    );
    y += 32;

    responses.forEach((resp, idx) => {
      ensureSpace(90);
      ctx.fillStyle = accentHex;
      ctx.font = 'bold 18px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
      const label = resp.respondentLabel || (lang === 'ta' ? 'அநாமதேயம்' : 'Anonymous');
      ctx.fillText(
        `#${idx + 1} · ${label} · ${new Date(resp.submittedAtMs).toLocaleString()}`,
        MARGIN,
        y
      );
      y += 26;

      survey.questions.forEach((q, qIdx) => {
        const ansStr = formatAnswerForDisplay(resp.answers[q.id]) || '—';
        for (const line of wrapCanvasText(ctx, `Q${qIdx + 1}: ${ansStr}`, CONTENT_W - 16)) {
          ensureSpace(24);
          ctx.fillStyle = '#1e293b';
          ctx.font = '17px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(line, MARGIN + 14, y);
          y += 22;
        }
      });
      y += 16;
    });
  }

  const pdfDoc = await PDFDocument.create();
  for (const canvas of pages) {
    const pngDataUrl = canvas.toDataURL('image/png');
    const pngBytes = await fetch(pngDataUrl).then((res) => res.arrayBuffer());
    const pngImage = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: 595.28,
      height: 841.89,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const slug =
    survey.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'survey';
  downloadBlob(blob, `${slug}-report.pdf`);
}
