import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Lock,
  Send,
  Star,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { cn } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import {
  AnswerValue,
  SURVEY_ACCENTS,
  SURVEY_LIMITS,
  SurveyDocument,
  SurveyQuestion,
} from '@/src/lib/surveyTypes';
import { validateRespondentSubmission } from '@/src/lib/surveyEngine';
import { submitPublicSurveyResponse } from '@/src/lib/surveyService';

interface SurveyRendererProps {
  survey: SurveyDocument;
  mode: 'preview' | 'live';
  onSubmittedSuccess?: (responseId: string) => void;
}

export function SurveyRenderer({
  survey,
  mode,
  onSubmittedSuccess,
}: SurveyRendererProps) {
  const { lang, showToast } = useApp();
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [respondentLabel, setRespondentLabel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    startedAtRef.current = Date.now();
    setAnswers({});
    setErrors({});
    setSubmittedId(null);
  }, [survey.id]);

  const accent = SURVEY_ACCENTS[survey.theme.accent] || SURVEY_ACCENTS.ocean;
  const btnShapeClass =
    survey.theme.buttonShape === 'pill'
      ? 'rounded-full'
      : survey.theme.buttonShape === 'sharp'
        ? 'rounded-md'
        : 'rounded-xl';

  const setAnswer = (questionId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (errors[questionId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const toggleCheckbox = (questionId: string, option: string) => {
    const existing = Array.isArray(answers[questionId])
      ? (answers[questionId] as string[])
      : [];
    const next = existing.includes(option)
      ? existing.filter((item) => item !== option)
      : [...existing, option];
    setAnswer(questionId, next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'live' && survey.status !== 'published') {
      showToast(
        lang === 'ta'
          ? 'இந்தக் கருத்துக்கணிப்பு தற்போது பதில்களை ஏற்கவில்லை.'
          : 'This survey is not currently accepting responses.',
        'error'
      );
      return;
    }

    const validation = validateRespondentSubmission(
      survey.questions,
      answers,
      respondentLabel,
      lang
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      showToast(
        lang === 'ta'
          ? 'கட்டாயக் கேள்விகள் சிலவற்றிற்குப் பதிலளிக்கவில்லை.'
          : 'Please complete all required questions highlighted below.',
        'error'
      );
      return;
    }

    if (mode === 'preview') {
      setSubmittedId('preview-ok');
      showToast(
        lang === 'ta'
          ? 'முன்னோட்ட சரிபார்ப்பு வெற்றி! (உண்மையான தரவு சேமிக்கப்படவில்லை)'
          : 'Preview validation passed! Publish the survey to collect live responses.',
        'success'
      );
      return;
    }

    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const responseId = await submitPublicSurveyResponse(
        survey.id,
        validation.sanitizedAnswers,
        validation.cleanLabel,
        elapsedSec
      );
      setSubmittedId(responseId);
      showToast(
        lang === 'ta'
          ? 'உங்கள் பதில் வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!'
          : 'Thank you! Your response has been recorded.',
        'success'
      );
      onSubmittedSuccess?.(responseId);
    } catch {
      showToast(
        lang === 'ta'
          ? 'பதிலைச் சேமிப்பதில் பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
          : 'Could not submit your response. Please check your connection and try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'live' && survey.status === 'closed') {
    return (
      <Card className="overflow-hidden">
        <div className={cn('h-2 w-full bg-gradient-to-r', accent.gradientClass)} />
        <CardContent className="p-8 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {survey.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {lang === 'ta'
              ? 'இந்தக் கருத்துக்கணிப்பு அதன் உருவாக்குநரால் தற்போது மூடப்பட்டுள்ளது. புதிய பதில்கள் ஏற்றுக்கொள்ளப்படவில்லை.'
              : 'This survey has been closed by its creator and is no longer accepting new responses.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (submittedId) {
    return (
      <Card className="overflow-hidden">
        <div className={cn('h-2 w-full bg-gradient-to-r', accent.gradientClass)} />
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {mode === 'preview'
              ? lang === 'ta'
                ? 'முன்னோட்டச் சமர்ப்பிப்பு முடிந்தது'
                : 'Preview Submission Verified'
              : lang === 'ta'
                ? 'உங்கள் பதிலுக்கு நன்றி!'
                : 'Response Recorded Successfully!'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {mode === 'preview'
              ? lang === 'ta'
                ? 'அனைத்து கட்டாயக் கேள்விகளும் சரியாகச் சரிபார்க்கப்பட்டன. வெளியிட்டுப் பகிரலாம்.'
                : 'All required fields and validations worked as expected. Publish your survey to accept real submissions.'
              : lang === 'ta'
                ? 'உங்கள் கருத்துகள் பாதுகாப்பாகச் சேமிக்கப்பட்டன. கணக்குத் தேவையின்றிப் பங்களித்ததற்கு நன்றி.'
                : 'Your answers have been saved securely without needing an account.'}
          </p>
          <div className="pt-2">
            <Button
              type="button"
              variant="outline"
              className={btnShapeClass}
              onClick={() => {
                setAnswers({});
                setRespondentLabel('');
                setErrors({});
                setSubmittedId(null);
                startedAtRef.current = Date.now();
              }}
            >
              {lang === 'ta' ? 'மற்றொரு பதிலை அனுப்பு' : 'Submit Another Response'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderQuestionInput = (q: SurveyQuestion) => {
    const val = answers[q.id];

    if (q.type === 'multiple-choice') {
      const selected = typeof val === 'string' ? val : '';
      return (
        <div className="space-y-2" role="radiogroup" aria-label={q.title}>
          {(q.options || []).map((opt, idx) => {
            const active = selected === opt;
            return (
              <label
                key={`${q.id}-opt-${idx}`}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-all text-sm',
                  active
                    ? 'border-blue-500 bg-blue-50/70 text-slate-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-white'
                    : 'border-slate-200/80 bg-white/55 text-slate-700 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900/45 dark:text-slate-200 dark:hover:bg-slate-800/60'
                )}
              >
                <input
                  type="radio"
                  name={q.id}
                  value={opt}
                  checked={active}
                  onChange={() => setAnswer(q.id, opt)}
                  className="h-4 w-4 accent-blue-600 shrink-0"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      );
    }

    if (q.type === 'checkboxes') {
      const selectedArr = Array.isArray(val) ? val : [];
      return (
        <div className="space-y-2">
          {(q.options || []).map((opt, idx) => {
            const checked = selectedArr.includes(opt);
            return (
              <label
                key={`${q.id}-chk-${idx}`}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-all text-sm',
                  checked
                    ? 'border-blue-500 bg-blue-50/70 text-slate-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-white'
                    : 'border-slate-200/80 bg-white/55 text-slate-700 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900/45 dark:text-slate-200 dark:hover:bg-slate-800/60'
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCheckbox(q.id, opt)}
                  className="h-4 w-4 rounded accent-blue-600 shrink-0"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      );
    }

    if (q.type === 'dropdown') {
      const selected = typeof val === 'string' ? val : '';
      return (
        <select
          value={selected}
          onChange={(e) => setAnswer(q.id, e.target.value)}
          className={cn(
            'flex h-11 w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-100',
            accent.ringClass
          )}
        >
          <option value="">
            {lang === 'ta' ? '-- விருப்பத்தைத் தேர்ந்தெடுக்கவும் --' : '-- Select an option --'}
          </option>
          {(q.options || []).map((opt, idx) => (
            <option key={`${q.id}-dd-${idx}`} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }

    if (q.type === 'short-answer') {
      return (
        <Input
          type="text"
          maxLength={SURVEY_LIMITS.MAX_ANSWER_TEXT_LEN}
          value={typeof val === 'string' ? val : ''}
          onChange={(e) => setAnswer(q.id, e.target.value)}
          placeholder={lang === 'ta' ? 'உங்கள் பதிலை இங்கே தட்டச்சு செய்க...' : 'Type your short answer...'}
          className="h-11 rounded-xl bg-white/80 dark:bg-slate-900/80"
        />
      );
    }

    if (q.type === 'long-answer') {
      return (
        <textarea
          rows={4}
          maxLength={SURVEY_LIMITS.MAX_ANSWER_TEXT_LEN}
          value={typeof val === 'string' ? val : ''}
          onChange={(e) => setAnswer(q.id, e.target.value)}
          placeholder={lang === 'ta' ? 'உங்கள் விரிவான பதிலை இங்கே எழுதுங்கள்...' : 'Write your detailed answer here...'}
          className={cn(
            'w-full rounded-xl border border-slate-300 bg-white/80 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100',
            accent.ringClass
          )}
        />
      );
    }

    if (q.type === 'rating-scale') {
      const max = q.scaleMax ?? 5;
      const current = typeof val === 'number' ? val : 0;
      const stars = Array.from({ length: max }, (_, i) => i + 1);
      return (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {stars.map((score) => {
              const active = score <= current;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => setAnswer(q.id, score)}
                  aria-label={`${score} out of ${max}`}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-xl border transition-all cursor-pointer active:scale-95',
                    active
                      ? 'border-amber-400 bg-amber-50 text-amber-500 dark:border-amber-500/70 dark:bg-amber-950/50 dark:text-amber-400'
                      : 'border-slate-200 bg-white/70 text-slate-400 hover:border-amber-300 hover:text-amber-400 dark:border-slate-700 dark:bg-slate-900/70'
                  )}
                >
                  <Star className={cn('h-5 w-5', active && 'fill-current')} />
                </button>
              );
            })}
            {current > 0 && (
              <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {current} / {max}
              </span>
            )}
          </div>
          {(q.scaleMinLabel || q.scaleMaxLabel) && (
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{q.scaleMinLabel}</span>
              <span>{q.scaleMaxLabel}</span>
            </div>
          )}
        </div>
      );
    }

    if (q.type === 'linear-scale') {
      const min = q.scaleMin ?? 1;
      const max = q.scaleMax ?? 10;
      const current = typeof val === 'number' ? val : null;
      const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {values.map((num) => {
              const active = current === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setAnswer(q.id, num)}
                  className={cn(
                    'min-w-[42px] h-11 px-3 rounded-xl border text-sm font-semibold tabular-nums transition-all cursor-pointer active:scale-95',
                    active
                      ? accent.buttonBgClass + ' border-transparent shadow-sm'
                      : 'border-slate-200 bg-white/75 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200'
                  )}
                >
                  {num}
                </button>
              );
            })}
          </div>
          {(q.scaleMinLabel || q.scaleMaxLabel) && (
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{q.scaleMinLabel}</span>
              <span>{q.scaleMaxLabel}</span>
            </div>
          )}
        </div>
      );
    }

    // Date question
    return (
      <Input
        type="date"
        value={typeof val === 'string' ? val : ''}
        onChange={(e) => setAnswer(q.id, e.target.value)}
        className="h-11 max-w-xs rounded-xl bg-white/80 dark:bg-slate-900/80"
      />
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Header / Welcome Card */}
      <Card
        className={cn(
          'overflow-hidden',
          survey.theme.style === 'framed' && cn('border-t-4', accent.borderAccentClass)
        )}
      >
        {survey.theme.style === 'gradient' && (
          <div className={cn('bg-gradient-to-r px-6 py-5 text-white', accent.gradientClass)}>
            {mode === 'preview' && (
              <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? 'முன்னோட்டப் பார்வை' : 'Live Survey Preview'}</span>
              </div>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {survey.title || (lang === 'ta' ? 'தலைப்பில்லா கருத்துக்கணிப்பு' : 'Untitled Survey')}
            </h2>
            {survey.description && (
              <p className="mt-2 text-sm sm:text-base text-white/90 leading-relaxed">
                {survey.description}
              </p>
            )}
          </div>
        )}

        <CardContent
          className={cn(
            'space-y-3',
            survey.theme.style === 'gradient' ? 'p-5 sm:p-6' : 'p-6'
          )}
        >
          {survey.theme.style !== 'gradient' && (
            <div>
              {mode === 'preview' && (
                <p className="mb-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {lang === 'ta' ? 'முன்னோட்டப் பார்வை' : 'Live Survey Preview'}
                </p>
              )}
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {survey.title || (lang === 'ta' ? 'தலைப்பில்லா கருத்துக்கணிப்பு' : 'Untitled Survey')}
              </h2>
              {survey.description && (
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {survey.description}
                </p>
              )}
            </div>
          )}

          {survey.welcomeMessage && (
            <div className={cn('rounded-xl px-4 py-3 text-sm leading-relaxed', accent.badgeBgClass)}>
              {survey.welcomeMessage}
            </div>
          )}

          {survey.instructions && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="text-slate-800 dark:text-slate-200">
                {lang === 'ta' ? 'வழிமுறைகள்: ' : 'Instructions: '}
              </strong>
              {survey.instructions}
            </p>
          )}

          {/* Optional Respondent Label */}
          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {lang === 'ta'
                ? 'உங்கள் பெயர் (விருப்பம் — கணக்குத் தேவையில்லை)'
                : 'Your Name / Identifier (Optional — no account required)'}
            </label>
            <Input
              type="text"
              maxLength={SURVEY_LIMITS.MAX_RESPONDENT_LABEL_LEN}
              value={respondentLabel}
              onChange={(e) => setRespondentLabel(e.target.value)}
              placeholder={lang === 'ta' ? 'அநாமதேயமாகச் சமர்ப்பிக்க காலியாக விடவும்' : 'Leave blank to submit anonymously'}
              className="h-10 max-w-md rounded-xl bg-white/80 dark:bg-slate-900/80"
            />
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      {survey.questions.map((q, idx) => {
        const err = errors[q.id];
        return (
          <Card
            key={q.id}
            className={cn(
              err && 'border-red-400 dark:border-red-500/80'
            )}
          >
            <CardContent className="p-5 sm:p-6 space-y-3.5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    <span className="text-slate-400 dark:text-slate-500 mr-1.5 tabular-nums">
                      {idx + 1}.
                    </span>
                    {q.title || (lang === 'ta' ? 'கேள்வி' : 'Question')}
                    {q.required && (
                      <span className="ml-1 text-red-500" aria-label="Required">
                        *
                      </span>
                    )}
                  </h3>
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                    {q.required
                      ? lang === 'ta'
                        ? 'கட்டாயம்'
                        : 'Required'
                      : lang === 'ta'
                        ? 'விருப்பம்'
                        : 'Optional'}
                  </span>
                </div>
                {q.description && (
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {q.description}
                  </p>
                )}
              </div>

              {renderQuestionInput(q)}

              {err && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{err}</span>
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Submit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'ta'
            ? 'EverydayHub கருத்துக்கணிப்பு · கணக்கு உள்நுழைவு தேவையில்லை'
            : 'Powered by EverydayHub Survey Creator · No sign-in required'}
        </p>
        <button
          type="submit"
          disabled={submitting || survey.questions.length === 0}
          className={cn(
            'liquid-glass-button inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold shadow-sm transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
            btnShapeClass,
            accent.buttonBgClass
          )}
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>
            {submitting
              ? lang === 'ta'
                ? 'சமர்ப்பிக்கிறது...'
                : 'Submitting...'
              : mode === 'preview'
                ? lang === 'ta'
                  ? 'முன்னோட்டத்தைச் சரிபார்'
                  : 'Test Submit (Preview)'
                : lang === 'ta'
                  ? 'பதிலைச் சமர்ப்பி'
                  : 'Submit Response'}
          </span>
        </button>
      </div>
    </form>
  );
}
