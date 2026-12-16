import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Palette,
  Plus,
  RefreshCw,
  Rocket,
  Save,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useApp } from '@/src/context/AppContext';
import { t } from '@/src/data/translations';
import { cn } from '@/src/lib/utils';
import { auth, testFirestoreConnection } from '@/src/lib/firebase';
import {
  AnswerValue,
  QUESTION_TYPE_META,
  QuestionType,
  SURVEY_ACCENTS,
  SURVEY_LIMITS,
  SurveyAccentKey,
  SurveyButtonShape,
  SurveyDocument,
  SurveyHeaderStyle,
  SurveyQuestion,
  SurveyResponseDocument,
} from '@/src/lib/surveyTypes';
import {
  buildShareableSurveyUrl,
  createEmptySurveyDraft,
  createQuestionTemplate,
  downloadSurveyCsv,
  duplicateQuestion,
  exportSurveyResponsesPdf,
  formatAnswerForDisplay,
  reorderQuestions,
  summarizeQuestionResponses,
  validateSurveyDraft,
} from '@/src/lib/surveyEngine';
import {
  deleteSingleSurveyResponse,
  deleteSurveyAndResponses,
  getSurveyResponseCount,
  listCreatorSurveys,
  listSurveyResponses,
  saveCreatorSurvey,
  setSurveyStatus,
  signInCreatorWithGoogle,
  signOutCreator,
} from '@/src/lib/surveyService';
import { SurveyRenderer } from '@/src/components/SurveyRenderer';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

type CreatorTab = 'surveys' | 'builder' | 'preview' | 'responses';

const QUESTION_TYPES_ORDER: QuestionType[] = [
  'multiple-choice',
  'checkboxes',
  'dropdown',
  'short-answer',
  'long-answer',
  'rating-scale',
  'linear-scale',
  'date',
];

export default function SurveyCreator() {
  const { lang, showToast } = useApp();

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);

  const [tab, setTab] = useState<CreatorTab>('builder');
  const [surveys, setSurveys] = useState<SurveyDocument[]>([]);
  const [responseCounts, setResponseCounts] = useState<Record<string, number>>({});
  const [loadingSurveys, setLoadingSurveys] = useState(false);

  const [draft, setDraft] = useState<SurveyDocument>(() =>
    createEmptySurveyDraft('local-draft', 'EverydayHub Creator', 'en')
  );
  const [saving, setSaving] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);
  const [confirmDeleteSurveyId, setConfirmDeleteSurveyId] = useState<string | null>(null);

  const [responses, setResponses] = useState<SurveyResponseDocument[]>([]);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [confirmDeleteResponseId, setConfirmDeleteResponseId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Startup connection validation & auth state subscription
  useEffect(() => {
    testFirestoreConnection().then((ok) => setDbConnected(ok));
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadMySurveys = useCallback(
    async (uid: string) => {
      setLoadingSurveys(true);
      try {
        const list = await listCreatorSurveys(uid);
        setSurveys(list);

        // Fetch authoritative response counts per survey in parallel
        const pairs = await Promise.all(
          list.map(async (item) => {
            try {
              const count = await getSurveyResponseCount(item.id);
              return [item.id, count] as const;
            } catch {
              return [item.id, 0] as const;
            }
          })
        );
        const countsMap: Record<string, number> = {};
        for (const [id, c] of pairs) countsMap[id] = c;
        setResponseCounts(countsMap);
      } catch {
        showToast(
          lang === 'ta'
            ? 'உங்கள் கருத்துக்கணிப்புகளை ஏற்ற முடியவில்லை.'
            : 'Could not load your saved surveys.',
          'error'
        );
      } finally {
        setLoadingSurveys(false);
      }
    },
    [lang, showToast]
  );

  useEffect(() => {
    if (!authReady || !user) {
      setSurveys([]);
      setResponseCounts({});
      return;
    }
    loadMySurveys(user.uid);
  }, [authReady, user, loadMySurveys]);

  const loadResponsesForDraft = useCallback(
    async (surveyId: string) => {
      if (!user) return;
      setLoadingResponses(true);
      try {
        const list = await listSurveyResponses(surveyId);
        setResponses(list);
        setResponseCounts((prev) => ({ ...prev, [surveyId]: list.length }));
      } catch {
        showToast(
          lang === 'ta'
            ? 'பதில்களை ஏற்றுவதில் பிழை ஏற்பட்டது.'
            : 'Failed to load survey responses.',
          'error'
        );
      } finally {
        setLoadingResponses(false);
      }
    },
    [user, lang, showToast]
  );

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInCreatorWithGoogle();
      showToast(
        lang === 'ta'
          ? 'Google கணக்குடன் வெற்றிகரமாக இணைக்கப்பட்டது.'
          : 'Signed in with Google successfully.',
        'success'
      );
    } catch {
      showToast(
        lang === 'ta'
          ? 'Google உள்நுழைவு ரத்து செய்யப்பட்டது அல்லது தோல்வியடைந்தது.'
          : 'Google sign-in was cancelled or blocked.',
        'error'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutCreator();
    setTab('builder');
    showToast(
      lang === 'ta' ? 'வெளியேறிவிட்டீர்கள்.' : 'Signed out.',
      'info'
    );
  };

  const handleCreateNewSurvey = () => {
    const fresh = createEmptySurveyDraft(
      user?.uid || 'local-draft',
      user?.displayName || 'EverydayHub Creator',
      lang
    );
    setDraft(fresh);
    setResponses([]);
    setTab('builder');
  };

  const handleSaveOrPublish = async (publishNow: boolean) => {
    const check = validateSurveyDraft(draft, lang);
    if (!check.valid) {
      showToast(check.errors[0], 'error');
      return;
    }

    if (!user) {
      showToast(
        lang === 'ta'
          ? 'வெளியிட மற்றும் இணைப்பைப் பெற Google மூலம் உள்நுழையவும்.'
          : 'Please sign in with Google above to save and publish your survey link.',
        'error'
      );
      return;
    }

    setSaving(true);
    try {
      const nextStatus = publishNow
        ? 'published'
        : draft.isPersisted
          ? draft.status
          : 'draft';

      const saved = await saveCreatorSurvey(
        draft,
        user.uid,
        user.displayName || 'EverydayHub Creator',
        nextStatus
      );
      setDraft(saved);
      setSurveys((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        const updated = exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
        return updated.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      });
      setResponseCounts((prev) => ({
        ...prev,
        [saved.id]: prev[saved.id] ?? 0,
      }));

      showToast(
        publishNow
          ? lang === 'ta'
            ? 'கருத்துக்கணிப்பு வெளியிடப்பட்டது! பகிரும் இணைப்பு தயார்.'
            : 'Survey published! Your shareable link is ready.'
          : lang === 'ta'
            ? 'மாற்றங்கள் பாதுகாப்பாகச் சேமிக்கப்பட்டன.'
            : 'Survey saved to your account.',
        'success'
      );
    } catch {
      showToast(
        lang === 'ta'
          ? 'சேமிப்பதில் பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
          : 'Could not save survey to database. Please try again.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSurveyStatus = async (survey: SurveyDocument) => {
    if (!user || !survey.isPersisted) return;
    const nextStatus = survey.status === 'closed' ? 'published' : 'closed';
    setStatusBusyId(survey.id);
    try {
      await setSurveyStatus(survey.id, nextStatus);
      setSurveys((prev) =>
        prev.map((s) =>
          s.id === survey.id ? { ...s, status: nextStatus, updatedAtMs: Date.now() } : s
        )
      );
      if (draft.id === survey.id) {
        setDraft((prev) => ({ ...prev, status: nextStatus, updatedAtMs: Date.now() }));
      }
      showToast(
        nextStatus === 'closed'
          ? lang === 'ta'
            ? 'கருத்துக்கணிப்பு மூடப்பட்டது.'
            : 'Survey closed — new submissions paused.'
          : lang === 'ta'
            ? 'கருத்துக்கணிப்பு மீண்டும் திறக்கப்பட்டது!'
            : 'Survey reopened and accepting responses!',
        'success'
      );
    } catch {
      showToast(
        lang === 'ta' ? 'நிலையை மாற்ற முடியவில்லை.' : 'Failed to update survey status.',
        'error'
      );
    } finally {
      setStatusBusyId(null);
    }
  };

  const handleDeleteSurvey = async (surveyId: string) => {
    setStatusBusyId(surveyId);
    try {
      await deleteSurveyAndResponses(surveyId);
      setSurveys((prev) => prev.filter((s) => s.id !== surveyId));
      setConfirmDeleteSurveyId(null);
      if (draft.id === surveyId) {
        handleCreateNewSurvey();
      }
      showToast(
        lang === 'ta' ? 'கருத்துக்கணிப்பு நீக்கப்பட்டது.' : 'Survey and its responses deleted.',
        'info'
      );
    } catch {
      showToast(
        lang === 'ta' ? 'நீக்குவதில் பிழை ஏற்பட்டது.' : 'Could not delete survey.',
        'error'
      );
    } finally {
      setStatusBusyId(null);
    }
  };

  const handleCopyShareLink = async (surveyId: string) => {
    const url = buildShareableSurveyUrl(surveyId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(surveyId);
      window.setTimeout(() => setCopiedId((prev) => (prev === surveyId ? null : prev)), 2000);
      showToast(
        lang === 'ta' ? 'பகிர்வு இணைப்பு நகலெடுக்கப்பட்டது!' : 'Shareable survey link copied!',
        'success'
      );
    } catch {
      showToast(url, 'info');
    }
  };

  const handleOpenLiveLink = (surveyId: string) => {
    window.location.hash = `#survey/${surveyId}`;
  };

  // Builder Question Mutators
  const addQuestion = (type: QuestionType) => {
    if (draft.questions.length >= SURVEY_LIMITS.MAX_QUESTIONS) {
      showToast(
        lang === 'ta'
          ? `அதிகபட்சம் ${SURVEY_LIMITS.MAX_QUESTIONS} கேள்விகள் மட்டுமே சேர்க்க முடியும்.`
          : `Maximum ${SURVEY_LIMITS.MAX_QUESTIONS} questions per survey reached.`,
        'error'
      );
      return;
    }
    setDraft((prev) => ({
      ...prev,
      questions: [...prev.questions, createQuestionTemplate(type, lang)],
    }));
  };

  const updateQuestion = (index: number, patch: Partial<SurveyQuestion>) => {
    setDraft((prev) => {
      const next = [...prev.questions];
      next[index] = { ...next[index], ...patch };
      return { ...prev, questions: next };
    });
  };

  const changeQuestionType = (index: number, newType: QuestionType) => {
    setDraft((prev) => {
      const current = prev.questions[index];
      const template = createQuestionTemplate(newType, lang);
      const nextQ: SurveyQuestion = {
        ...template,
        id: current.id,
        title: current.title || template.title,
        description: current.description || '',
        required: current.required,
        options: QUESTION_TYPE_META[newType].hasOptions
          ? current.options && current.options.length >= 2
            ? current.options
            : template.options
          : undefined,
      };
      const next = [...prev.questions];
      next[index] = nextQ;
      return { ...prev, questions: next };
    });
  };

  const deleteQuestion = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const moveQuestion = (index: number, dir: -1 | 1) => {
    setDraft((prev) => ({
      ...prev,
      questions: reorderQuestions(prev.questions, index, index + dir),
    }));
  };

  const handleDuplicateQuestion = (index: number) => {
    if (draft.questions.length >= SURVEY_LIMITS.MAX_QUESTIONS) {
      showToast(
        lang === 'ta'
          ? `அதிகபட்சம் ${SURVEY_LIMITS.MAX_QUESTIONS} கேள்விகள்.`
          : `Question limit (${SURVEY_LIMITS.MAX_QUESTIONS}) reached.`,
        'error'
      );
      return;
    }
    setDraft((prev) => ({
      ...prev,
      questions: duplicateQuestion(prev.questions, index),
    }));
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      await exportSurveyResponsesPdf(draft, responses, lang);
      showToast(
        lang === 'ta' ? 'PDF அறிக்கை உருவாக்கப்பட்டது!' : 'PDF report ready for download!',
        'success'
      );
    } catch {
      showToast(
        lang === 'ta' ? 'PDF உருவாக்கத்தில் பிழை.' : 'Could not generate PDF report.',
        'error'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDeleteResponse = async (responseId: string) => {
    try {
      await deleteSingleSurveyResponse(draft.id, responseId);
      setResponses((prev) => prev.filter((r) => r.id !== responseId));
      setResponseCounts((prev) => ({
        ...prev,
        [draft.id]: Math.max(0, (prev[draft.id] || 1) - 1),
      }));
      setConfirmDeleteResponseId(null);
      showToast(
        lang === 'ta' ? 'பதில் நீக்கப்பட்டது.' : 'Response deleted.',
        'info'
      );
    } catch {
      showToast(
        lang === 'ta' ? 'பதிலை நீக்க முடியவில்லை.' : 'Failed to delete response.',
        'error'
      );
    }
  };

  const shareUrl = useMemo(() => buildShareableSurveyUrl(draft.id), [draft.id]);
  const accent = SURVEY_ACCENTS[draft.theme.accent] || SURVEY_ACCENTS.ocean;

  return (
    <div className="space-y-6">
      {/* Database / Creator Auth Bar */}
      <Card>
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>
                {user
                  ? lang === 'ta'
                    ? `கருத்துக்கணிப்பு கணக்கு: ${user.displayName || 'Creator'}`
                    : `Creator Account: ${user.displayName || 'Signed In'}`
                  : lang === 'ta'
                    ? 'கருத்துக்கணிப்பை உருவாக்கிப் பகிர Google மூலம் உள்நுழையவும்'
                    : 'Sign in with Google to Publish & Store Surveys'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {!dbConnected
                ? lang === 'ta'
                  ? 'இணைய இணைப்பு அல்லது Firebase அமைப்பைச் சரிபார்க்கவும்.'
                  : 'Offline or database unreachable — check connection.'
                : user
                  ? lang === 'ta'
                    ? 'உங்கள் கருத்துக்கணிப்புகள், பகிர்வு இணைப்புகள் மற்றும் பதில்கள் பாதுகாப்பாகச் சேமிக்கப்படுகின்றன. பதிலளிப்பவர்களுக்கு கணக்குத் தேவையில்லை.'
                    : 'Your surveys, share links, and responses sync to cloud storage. Respondents never need an account to submit.'
                  : lang === 'ta'
                    ? 'நீங்கள் இப்போதே கேள்விகளை உருவாக்கி முன்னோட்டம் பார்க்கலாம்; வெளியிட்டுப் பதில்களைச் சேகரிக்க உள்நுழையவும்.'
                    : 'Build and preview questions right away. Sign in when ready to publish a shareable link and collect responses.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!authReady ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
            ) : user ? (
              <>
                <Button type="button" variant="outline" size="sm" onClick={handleCreateNewSurvey}>
                  <Plus className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'புதியது' : 'New Survey'}</span>
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'வெளியேறு' : 'Sign Out'}</span>
                </Button>
              </>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={handleSignIn}
                disabled={authBusy}
              >
                {authBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{lang === 'ta' ? 'Google உள்நுழைவு' : 'Sign In with Google'}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Primary Workspace Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('surveys')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95',
              tab === 'surveys'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200'
            )}
          >
            <FolderOpen className="h-4 w-4" />
            <span>
              {lang === 'ta'
                ? `என் கருத்துக்கணிப்புகள் (${surveys.length})`
                : `My Surveys (${surveys.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('builder')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95',
              tab === 'builder'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200'
            )}
          >
            <FileText className="h-4 w-4" />
            <span>{lang === 'ta' ? 'உருவாக்கி' : 'Builder'}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('preview')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95',
              tab === 'preview'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200'
            )}
          >
            <Eye className="h-4 w-4" />
            <span>{lang === 'ta' ? 'முன்னோட்டம்' : 'Preview'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('responses');
              if (draft.isPersisted && user) {
                loadResponsesForDraft(draft.id);
              }
            }}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95',
              tab === 'responses'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-200'
            )}
          >
            <BarChart3 className="h-4 w-4" />
            <span>
              {lang === 'ta'
                ? `பதில்கள் (${responseCounts[draft.id] ?? responses.length})`
                : `Responses (${responseCounts[draft.id] ?? responses.length})`}
            </span>
          </button>
        </div>

        {/* Status Indicator for Active Draft */}
        <div className="flex items-center gap-2 text-xs font-medium">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1',
              draft.status === 'published'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : draft.status === 'closed'
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            )}
          >
            {draft.status === 'published'
              ? lang === 'ta'
                ? 'வெளியிடப்பட்டது'
                : 'Published'
              : draft.status === 'closed'
                ? lang === 'ta'
                  ? 'மூடப்பட்டது'
                  : 'Closed'
                : lang === 'ta'
                  ? 'வரைவு'
                  : 'Draft'}
          </span>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            {draft.questions.length}/{SURVEY_LIMITS.MAX_QUESTIONS}{' '}
            {lang === 'ta' ? 'கேள்விகள்' : 'questions'}
          </span>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: MY SURVEYS DASHBOARD
      ==================================================================== */}
      {tab === 'surveys' && (
        <div className="space-y-4">
          {!user ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {lang === 'ta'
                    ? 'நீங்கள் உருவாக்கிய கருத்துக்கணிப்புகள் மற்றும் பதில்களைப் பார்க்க Google மூலம் உள்நுழையவும்.'
                    : 'Sign in with Google to view, reopen, close, or manage your published surveys.'}
                </p>
                <Button type="button" onClick={handleSignIn} disabled={authBusy}>
                  <LogIn className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'Google உள்நுழைவு' : 'Sign In with Google'}</span>
                </Button>
              </CardContent>
            </Card>
          ) : loadingSurveys ? (
            <Card>
              <CardContent className="p-10 flex items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                <span>{lang === 'ta' ? 'கருத்துக்கணிப்புகள் ஏற்றப்படுகின்றன...' : 'Loading your surveys...'}</span>
              </CardContent>
            </Card>
          ) : surveys.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center space-y-3">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta' ? 'இன்னும் கருத்துக்கணிப்புகள் இல்லை' : 'No Saved Surveys Yet'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  {lang === 'ta'
                    ? 'உருவாக்கித் தாவலில் உங்கள் முதல் கருத்துக்கணிப்பை வடிவமைத்து வெளியிடுங்கள்.'
                    : 'Design your first survey in the Builder tab and publish it to get a shareable link.'}
                </p>
                <Button type="button" onClick={handleCreateNewSurvey}>
                  <Plus className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'புதிய கருத்துக்கணிப்பு' : 'Create Survey'}</span>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {surveys.map((item) => {
                const count = responseCounts[item.id] ?? 0;
                const itemAccent = SURVEY_ACCENTS[item.theme.accent] || SURVEY_ACCENTS.ocean;
                const busy = statusBusyId === item.id;

                return (
                  <Card key={item.id} className="overflow-hidden">
                    <div className={cn('h-1.5 w-full bg-gradient-to-r', itemAccent.gradientClass)} />
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {item.description || (lang === 'ta' ? 'விளக்கம் இல்லை' : 'No description')}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'rounded-md px-2 py-0.5 text-[11px] font-semibold shrink-0',
                            item.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : item.status === 'closed'
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          )}
                        >
                          {item.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        <span>
                          {item.questions.length} {lang === 'ta' ? 'கேள்விகள்' : 'questions'}
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {count} {lang === 'ta' ? 'பதில்கள்' : 'responses'}
                        </span>
                        <span>·</span>
                        <span>{new Date(item.updatedAtMs).toLocaleDateString()}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDraft(item);
                            setTab('builder');
                          }}
                        >
                          {lang === 'ta' ? 'திருத்து' : 'Edit'}
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDraft(item);
                            setTab('responses');
                            loadResponsesForDraft(item.id);
                          }}
                        >
                          <BarChart3 className="h-3.5 w-3.5" />
                          <span>{lang === 'ta' ? 'பதில்கள்' : 'Responses'}</span>
                        </Button>

                        {item.status !== 'draft' && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => handleCopyShareLink(item.id)}
                            >
                              {copiedId === item.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>{lang === 'ta' ? 'இணைப்பு' : 'Copy Link'}</span>
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => handleToggleSurveyStatus(item)}
                            >
                              {item.status === 'closed' ? (
                                <Unlock className="h-3.5 w-3.5" />
                              ) : (
                                <Lock className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {item.status === 'closed'
                                  ? lang === 'ta'
                                    ? 'மீண்டும் திற'
                                    : 'Reopen'
                                  : lang === 'ta'
                                    ? 'மூடு'
                                    : 'Close'}
                              </span>
                            </Button>
                          </>
                        )}

                        {confirmDeleteSurveyId === item.id ? (
                          <div className="flex items-center gap-1.5 ml-auto">
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => handleDeleteSurvey(item.id)}
                            >
                              {lang === 'ta' ? 'உறுதி செய்' : 'Confirm Delete'}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteSurveyId(null)}
                            >
                              {lang === 'ta' ? 'ரத்து' : 'Cancel'}
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="ml-auto text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                            onClick={() => setConfirmDeleteSurveyId(item.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: SURVEY BUILDER
      ==================================================================== */}
      {tab === 'builder' && (
        <div className="space-y-6">
          {/* Shareable Link Banner when Published / Closed */}
          {draft.isPersisted && draft.status !== 'draft' && (
            <Card className="overflow-hidden border-emerald-300/80 dark:border-emerald-700/60">
              <div className={cn('h-1.5 w-full bg-gradient-to-r', accent.gradientClass)} />
              <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                    {draft.status === 'published'
                      ? lang === 'ta'
                        ? 'பகிரத் தயாரான இணைப்பு'
                        : 'Live Shareable Survey Link'
                      : lang === 'ta'
                        ? 'கருத்துக்கணிப்பு தற்போது மூடப்பட்டுள்ளது'
                        : 'Survey Link (Currently Closed)'}
                  </div>
                  <div className="truncate font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 px-3 py-1.5 rounded-lg">
                    {shareUrl}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyShareLink(draft.id)}
                  >
                    {copiedId === draft.id ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>{lang === 'ta' ? 'இணைப்பை நகலெடு' : 'Copy Link'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => handleOpenLiveLink(draft.id)}
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{lang === 'ta' ? 'படிவத்தைத் திற' : 'Open Form'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={statusBusyId === draft.id}
                    onClick={() => handleToggleSurveyStatus(draft)}
                  >
                    {draft.status === 'closed' ? (
                      <Unlock className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    <span>
                      {draft.status === 'closed'
                        ? lang === 'ta'
                          ? 'மீண்டும் திற'
                          : 'Reopen'
                        : lang === 'ta'
                          ? 'மூடு'
                          : 'Close'}
                    </span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Survey Details & Theme Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {lang === 'ta' ? 'கருத்துக்கணிப்பு விவரங்கள்' : 'Survey Setup & Welcome'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'ta' ? 'தலைப்பு *' : 'Survey Title *'}
                  </label>
                  <Input
                    maxLength={SURVEY_LIMITS.MAX_TITLE_LEN}
                    value={draft.title}
                    onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder={lang === 'ta' ? 'எ.கா: வாடிக்கையாளர் திருப்தி கருத்துக்கணிப்பு' : 'e.g., Customer Satisfaction & Feedback Survey'}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'ta' ? 'விளக்கம்' : 'Description'}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={SURVEY_LIMITS.MAX_DESC_LEN}
                    value={draft.description}
                    onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder={lang === 'ta' ? 'இந்தக் கருத்துக்கணிப்பின் நோக்கம்...' : 'Briefly explain the purpose of this survey...'}
                    className="w-full rounded-lg border border-slate-300 bg-white/80 p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {lang === 'ta' ? 'வரவேற்புச் செய்தி' : 'Welcome Message'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={SURVEY_LIMITS.MAX_WELCOME_LEN}
                      value={draft.welcomeMessage}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, welcomeMessage: e.target.value }))
                      }
                      placeholder={lang === 'ta' ? 'பதிலளிப்பவர்களுக்கான வரவேற்பு...' : 'Friendly welcome greeting shown at the top...'}
                      className="w-full rounded-lg border border-slate-300 bg-white/80 p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {lang === 'ta' ? 'வழிமுறைகள்' : 'Instructions'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={SURVEY_LIMITS.MAX_INSTRUCTIONS_LEN}
                      value={draft.instructions}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, instructions: e.target.value }))
                      }
                      placeholder={lang === 'ta' ? 'நிரப்பும் முறை...' : 'Helpful completion guidelines...'}
                      className="w-full rounded-lg border border-slate-300 bg-white/80 p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Theme Customizer */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  <span>{lang === 'ta' ? 'வண்ணம் & தோற்றம்' : 'Colors & Theme'}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {lang === 'ta' ? 'முதன்மை நிறம்' : 'Accent Palette'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(SURVEY_ACCENTS) as SurveyAccentKey[]).map((key) => {
                      const item = SURVEY_ACCENTS[key];
                      const active = draft.theme.accent === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, accent: key },
                            }))
                          }
                          className={cn(
                            'flex items-center gap-2 rounded-lg border p-2 text-xs font-medium transition-all cursor-pointer',
                            active
                              ? 'border-blue-600 bg-blue-50/70 text-slate-900 dark:border-blue-400 dark:bg-blue-950/50 dark:text-white'
                              : 'border-slate-200 hover:border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                          )}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.hex }}
                          />
                          <span className="truncate">{t(item.label, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'ta' ? 'தலைப்பு வடிவம்' : 'Header Style'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'gradient', en: 'Banner', ta: 'வண்ணம்' },
                        { id: 'framed', en: 'Framed', ta: 'சட்டம்' },
                        { id: 'minimal', en: 'Minimal', ta: 'எளிய' },
                      ] as { id: SurveyHeaderStyle; en: string; ta: string }[]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, style: st.id },
                          }))
                        }
                        className={cn(
                          'rounded-lg border py-1.5 text-xs font-medium cursor-pointer',
                          draft.theme.style === st.id
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        )}
                      >
                        {lang === 'ta' ? st.ta : st.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'ta' ? 'பொத்தான் வடிவம்' : 'Button Shape'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'rounded', en: 'Rounded', ta: 'வளைவு' },
                        { id: 'pill', en: 'Pill', ta: 'மாத்திரை' },
                        { id: 'sharp', en: 'Crisp', ta: 'கூர்மை' },
                      ] as { id: SurveyButtonShape; en: string; ta: string }[]
                    ).map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, buttonShape: sh.id },
                          }))
                        }
                        className={cn(
                          'rounded-lg border py-1.5 text-xs font-medium cursor-pointer',
                          draft.theme.buttonShape === sh.id
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        )}
                      >
                        {lang === 'ta' ? sh.ta : sh.en}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Question Builder Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ta'
                  ? `கேள்விகள் (${draft.questions.length})`
                  : `Questions (${draft.questions.length})`}
              </h2>
            </div>

            {draft.questions.map((q, index) => {
              const typeMeta = QUESTION_TYPE_META[q.type];
              return (
                <Card key={q.id}>
                  <CardContent className="p-5 space-y-4">
                    {/* Question Header Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 tabular-nums">
                          {index + 1}
                        </span>
                        <select
                          value={q.type}
                          onChange={(e) => changeQuestionType(index, e.target.value as QuestionType)}
                          aria-label={lang === 'ta' ? 'கேள்வி வகை' : 'Question type'}
                          className="h-9 rounded-lg border border-slate-200 bg-white/80 px-2.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
                        >
                          {QUESTION_TYPES_ORDER.map((qt) => (
                            <option key={qt} value={qt}>
                              {t(QUESTION_TYPE_META[qt].label, lang)}
                            </option>
                          ))}
                        </select>

                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer ml-1">
                          <input
                            type="checkbox"
                            checked={q.required}
                            onChange={(e) =>
                              updateQuestion(index, { required: e.target.checked })
                            }
                            className="h-4 w-4 rounded accent-blue-600"
                          />
                          <span>{lang === 'ta' ? 'கட்டாயம்' : 'Required'}</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === 0}
                          onClick={() => moveQuestion(index, -1)}
                          aria-label={lang === 'ta' ? 'மேலே நகர்த்து' : 'Move up'}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === draft.questions.length - 1}
                          onClick={() => moveQuestion(index, 1)}
                          aria-label={lang === 'ta' ? 'கீழே நகர்த்து' : 'Move down'}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDuplicateQuestion(index)}
                          aria-label={lang === 'ta' ? 'நகலெடு' : 'Duplicate question'}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteQuestion(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                          aria-label={lang === 'ta' ? 'கேள்வியை நீக்கு' : 'Delete question'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Prompt & Helper Text */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <Input
                          maxLength={SURVEY_LIMITS.MAX_Q_TITLE_LEN}
                          value={q.title}
                          onChange={(e) => updateQuestion(index, { title: e.target.value })}
                          placeholder={lang === 'ta' ? 'உங்கள் கேள்வியை இங்கே எழுதுங்கள்...' : 'Enter your question prompt...'}
                          className="font-medium"
                        />
                      </div>
                      <div>
                        <Input
                          maxLength={SURVEY_LIMITS.MAX_Q_DESC_LEN}
                          value={q.description || ''}
                          onChange={(e) => updateQuestion(index, { description: e.target.value })}
                          placeholder={lang === 'ta' ? 'உதவி குறிப்பு (விருப்பம்)' : 'Helper hint (optional)'}
                          className="text-xs"
                        />
                      </div>
                    </div>

                    {/* Options Editor (Multiple Choice, Checkboxes, Dropdown) */}
                    {typeMeta.hasOptions && (
                      <div className="space-y-2 pl-2 border-l-2 border-slate-200 dark:border-slate-700">
                        {(q.options || []).map((opt, optIdx) => (
                          <div key={`${q.id}-opt-edit-${optIdx}`} className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 w-5 text-right tabular-nums">
                              {optIdx + 1}.
                            </span>
                            <Input
                              maxLength={SURVEY_LIMITS.MAX_OPTION_LEN}
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...(q.options || [])];
                                nextOpts[optIdx] = e.target.value;
                                updateQuestion(index, { options: nextOpts });
                              }}
                              placeholder={`Option ${optIdx + 1}`}
                              className="h-9 text-sm"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={(q.options?.length || 0) <= 2}
                              onClick={() => {
                                const nextOpts = (q.options || []).filter((_, i) => i !== optIdx);
                                updateQuestion(index, { options: nextOpts });
                              }}
                              aria-label="Remove option"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                            </Button>
                          </div>
                        ))}
                        {(q.options?.length || 0) < SURVEY_LIMITS.MAX_OPTIONS && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const nextOpts = [
                                ...(q.options || []),
                                lang === 'ta'
                                  ? `விருப்பம் ${(q.options?.length || 0) + 1}`
                                  : `Option ${(q.options?.length || 0) + 1}`,
                              ];
                              updateQuestion(index, { options: nextOpts });
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{lang === 'ta' ? 'விருப்பத்தைச் சேர்' : 'Add Option'}</span>
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Scale Configurator (Rating / Linear Scale) */}
                    {typeMeta.hasScale && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/70 dark:bg-slate-950/50 p-3 rounded-xl">
                        {q.type === 'linear-scale' ? (
                          <>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                {lang === 'ta' ? 'குறைந்தபட்சம்' : 'Min Value'}
                              </label>
                              <select
                                value={q.scaleMin ?? 1}
                                onChange={(e) =>
                                  updateQuestion(index, { scaleMin: Number(e.target.value) })
                                }
                                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                              >
                                <option value={0}>0</option>
                                <option value={1}>1</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                {lang === 'ta' ? 'அதிகபட்சம்' : 'Max Value'}
                              </label>
                              <select
                                value={q.scaleMax ?? 10}
                                onChange={(e) =>
                                  updateQuestion(index, { scaleMax: Number(e.target.value) })
                                }
                                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                              >
                                {[3, 4, 5, 7, 10].map((v) => (
                                  <option key={v} value={v}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </>
                        ) : (
                          <div className="col-span-2">
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              {lang === 'ta' ? 'நட்சத்திர எண்ணிக்கை' : 'Star Count'}
                            </label>
                            <select
                              value={q.scaleMax ?? 5}
                              onChange={(e) =>
                                updateQuestion(index, { scaleMin: 1, scaleMax: Number(e.target.value) })
                              }
                              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              {[3, 4, 5].map((v) => (
                                <option key={v} value={v}>
                                  {v} Stars
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {lang === 'ta' ? 'இடது குறிப்பு' : 'Min Label'}
                          </label>
                          <Input
                            maxLength={60}
                            value={q.scaleMinLabel || ''}
                            onChange={(e) =>
                              updateQuestion(index, { scaleMinLabel: e.target.value })
                            }
                            placeholder="Poor"
                            className="h-9 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {lang === 'ta' ? 'வலது குறிப்பு' : 'Max Label'}
                          </label>
                          <Input
                            maxLength={60}
                            value={q.scaleMaxLabel || ''}
                            onChange={(e) =>
                              updateQuestion(index, { scaleMaxLabel: e.target.value })
                            }
                            placeholder="Excellent"
                            className="h-9 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}

            {/* Add Question Palette */}
            <Card>
              <CardContent className="p-4 sm:p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'புதிய கேள்வி சேர்க்கவும்' : 'Add a Question'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUESTION_TYPES_ORDER.map((qt) => (
                    <Button
                      key={qt}
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => addQuestion(qt)}
                    >
                      <Plus className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      <span>{t(QUESTION_TYPE_META[qt].label, lang)}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Save / Preview / Publish Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => handleSaveOrPublish(false)}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>
                  {draft.isPersisted
                    ? lang === 'ta'
                      ? 'மாற்றங்களைச் சேமி'
                      : 'Save Changes'
                    : lang === 'ta'
                      ? 'வரைவாகச் சேமி'
                      : 'Save Draft'}
                </span>
              </Button>

              <Button type="button" variant="secondary" onClick={() => setTab('preview')}>
                <Eye className="h-4 w-4" />
                <span>{lang === 'ta' ? 'முழு முன்னோட்டம்' : 'Preview Survey'}</span>
              </Button>
            </div>

            <Button
              type="button"
              size="lg"
              disabled={saving}
              onClick={() => handleSaveOrPublish(true)}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="h-4 w-4" />
              )}
              <span>
                {draft.status === 'published'
                  ? lang === 'ta'
                    ? 'புதுப்பித்து வெளியிடு'
                    : 'Update Published Survey'
                  : lang === 'ta'
                    ? 'வெளியிட்டு இணைப்பைப் பெறு'
                    : 'Publish & Get Share Link'}
              </span>
            </Button>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 3: COMPLETE SURVEY PREVIEW
      ==================================================================== */}
      {tab === 'preview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="outline" size="sm" onClick={() => setTab('builder')}>
              {lang === 'ta' ? 'உருவாக்கிக்குத் திரும்பு' : 'Back to Editor'}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={() => handleSaveOrPublish(true)}
            >
              <Rocket className="h-4 w-4" />
              <span>
                {lang === 'ta' ? 'வெளியிட்டுப் பகிர்' : 'Publish Survey'}
              </span>
            </Button>
          </div>

          <div className="mx-auto max-w-3xl">
            <SurveyRenderer survey={draft} mode="preview" />
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 4: RESPONSES & EXPORTS (CSV / PDF)
      ==================================================================== */}
      {tab === 'responses' && (
        <div className="space-y-6">
          {!user || !draft.isPersisted ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta'
                    ? 'முதலில் கருத்துக்கணிப்பைச் சேமித்து வெளியிடுங்கள்'
                    : 'Save & Publish This Survey First'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  {lang === 'ta'
                    ? 'பதில்களைச் சேகரிக்கவும் CSV / PDF வடிவங்களில் பதிவிறக்கவும் Google மூலம் உள்நுழைந்து வெளியிடவும்.'
                    : 'Publish your survey with your Google account to start collecting real timestamped submissions and export CSV/PDF reports.'}
                </p>
                <div className="flex justify-center gap-2 pt-1">
                  <Button type="button" variant="outline" onClick={() => setTab('builder')}>
                    {lang === 'ta' ? 'உருவாக்கிக்குச் செல்' : 'Go to Builder'}
                  </Button>
                  {!user && (
                    <Button type="button" onClick={handleSignIn} disabled={authBusy}>
                      <LogIn className="h-4 w-4" />
                      <span>{lang === 'ta' ? 'Google உள்நுழைவு' : 'Sign In with Google'}</span>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Responses Summary & Export Bar */}
              <Card>
                <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {draft.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {responses.length} {lang === 'ta' ? 'பதில்கள்' : 'Responses'}
                      </span>
                      <span>·</span>
                      <span>
                        {lang === 'ta' ? 'நிலை: ' : 'Status: '}
                        <strong className="uppercase">{draft.status}</strong>
                      </span>
                      {responses[0] && (
                        <>
                          <span>·</span>
                          <span>
                            {lang === 'ta' ? 'கடைசி பதில்: ' : 'Latest: '}
                            {new Date(responses[0].submittedAtMs).toLocaleString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={loadingResponses}
                      onClick={() => loadResponsesForDraft(draft.id)}
                    >
                      <RefreshCw className={cn('h-4 w-4', loadingResponses && 'animate-spin')} />
                      <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
                    </Button>

                    {draft.status !== 'draft' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={statusBusyId === draft.id}
                        onClick={() => handleToggleSurveyStatus(draft)}
                      >
                        {draft.status === 'closed' ? (
                          <Unlock className="h-4 w-4" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                        <span>
                          {draft.status === 'closed'
                            ? lang === 'ta'
                              ? 'மீண்டும் திற'
                              : 'Reopen'
                            : lang === 'ta'
                              ? 'மூடு'
                              : 'Close'}
                        </span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={responses.length === 0}
                      onClick={() => downloadSurveyCsv(draft, responses, lang)}
                    >
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{lang === 'ta' ? 'CSV பதிவிறக்கம்' : 'Export CSV'}</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      disabled={exportingPdf || responses.length === 0}
                      onClick={handleExportPdf}
                    >
                      {exportingPdf ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      <span>{lang === 'ta' ? 'PDF பதிவிறக்கம்' : 'Export PDF'}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {loadingResponses ? (
                <Card>
                  <CardContent className="p-10 flex items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                    <span>{lang === 'ta' ? 'பதில்கள் ஏற்றப்படுகின்றன...' : 'Loading submitted responses...'}</span>
                  </CardContent>
                </Card>
              ) : responses.length === 0 ? (
                <Card>
                  <CardContent className="p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {lang === 'ta'
                        ? 'இன்னும் எந்தப் பதிலும் பெறப்படவில்லை. கீழே உள்ள இணைப்பைப் பகிருங்கள்:'
                        : 'No responses received yet. Share your link to start collecting answers:'}
                    </p>
                    <div className="mx-auto max-w-lg truncate font-mono text-xs bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200">
                      {shareUrl}
                    </div>
                    <div className="flex justify-center gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyShareLink(draft.id)}
                      >
                        <Copy className="h-4 w-4" />
                        <span>{lang === 'ta' ? 'இணைப்பை நகலெடு' : 'Copy Link'}</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleOpenLiveLink(draft.id)}
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>{lang === 'ta' ? 'படிவத்தைத் திற' : 'Open Form'}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Aggregated Question Summaries */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {draft.questions.map((q, qIdx) => {
                      const summary = summarizeQuestionResponses(q, responses);
                      const hasOpts = QUESTION_TYPE_META[q.type].hasOptions;
                      return (
                        <Card key={q.id}>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-semibold">
                              Q{qIdx + 1}. {q.title}
                            </CardTitle>
                            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {summary.answeredCount}/{responses.length}{' '}
                              {lang === 'ta' ? 'பதில்கள்' : 'answered'}
                              {summary.averageScore !== undefined &&
                                ` · Avg: ${summary.averageScore}`}
                            </p>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            {hasOpts || summary.averageScore !== undefined ? (
                              Object.entries(summary.optionCounts).map(([label, cnt]) => {
                                const pct =
                                  summary.answeredCount > 0
                                    ? Math.round((cnt / summary.answeredCount) * 100)
                                    : 0;
                                return (
                                  <div key={label} className="space-y-1 text-xs">
                                    <div className="flex justify-between gap-2">
                                      <span className="text-slate-700 dark:text-slate-200 truncate">
                                        {label}
                                      </span>
                                      <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                                        {cnt} ({pct}%)
                                      </span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })
                            ) : summary.textSamples.length > 0 ? (
                              <ul className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                                {summary.textSamples.map((txt, sIdx) => (
                                  <li
                                    key={sIdx}
                                    className="rounded-lg bg-slate-50 dark:bg-slate-950/70 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                                  >
                                    {txt}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-slate-400">
                                {lang === 'ta' ? 'பதில்கள் இல்லை' : 'No answers provided'}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Individual Submissions List */}
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {lang === 'ta'
                        ? 'சமர்ப்பிக்கப்பட்ட பதில்கள்'
                        : 'Individual Submissions'}
                    </h3>
                    {responses.map((resp, idx) => (
                      <Card key={resp.id}>
                        <CardContent className="p-4 sm:p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-800">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                                #{responses.length - idx}
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {resp.respondentLabel ||
                                  (lang === 'ta' ? 'அநாமதேயப் பயனர்' : 'Anonymous Respondent')}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                                {new Date(resp.submittedAtMs).toLocaleString()}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                                {resp.completionSeconds}s
                              </span>
                            </div>

                            {confirmDeleteResponseId === resp.id ? (
                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDeleteResponse(resp.id)}
                                >
                                  {lang === 'ta' ? 'நீக்கு' : 'Confirm'}
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setConfirmDeleteResponseId(null)}
                                >
                                  {lang === 'ta' ? 'ரத்து' : 'Cancel'}
                                </Button>
                              </div>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setConfirmDeleteResponseId(resp.id)}
                                className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            {draft.questions.map((q, qIdx) => {
                              const formatted = formatAnswerForDisplay(
                                resp.answers[q.id] as AnswerValue | undefined
                              );
                              return (
                                <div
                                  key={q.id}
                                  className="rounded-lg bg-slate-50/80 dark:bg-slate-950/60 p-2.5"
                                >
                                  <div className="font-medium text-slate-500 dark:text-slate-400 truncate">
                                    Q{qIdx + 1}. {q.title}
                                  </div>
                                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 break-words">
                                    {formatted || '—'}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
