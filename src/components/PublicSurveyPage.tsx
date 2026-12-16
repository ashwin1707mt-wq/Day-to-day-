import { useEffect, useState } from 'react';
import { ArrowLeft, ClipboardList, Loader2 } from 'lucide-react';
import { AppPage } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { SurveyDocument } from '@/src/lib/surveyTypes';
import { fetchSurveyById } from '@/src/lib/surveyService';
import { SurveyRenderer } from '@/src/components/SurveyRenderer';
import { Card, CardContent } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';

interface PublicSurveyPageProps {
  surveyId: string;
  onNavigate: (page: AppPage) => void;
}

export function PublicSurveyPage({ surveyId, onNavigate }: PublicSurveyPageProps) {
  const { lang } = useApp();
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<SurveyDocument | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    fetchSurveyById(surveyId)
      .then((doc) => {
        if (!active) return;
        setSurvey(doc);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(
          lang === 'ta'
            ? 'கருத்துக்கணிப்பை ஏற்றுவதில் சிக்கல் ஏற்பட்டது.'
            : 'Unable to load this survey right now. Please try again.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [surveyId, lang]);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'tool', toolId: 'survey-creator' })}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            {lang === 'ta' ? 'கருத்துக்கணிப்பு உருவாக்கிக்குத் திரும்பு' : 'Open Survey Creator'}
          </span>
        </button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-12 flex flex-col items-center justify-center text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'ta' ? 'கருத்துக்கணிப்பு ஏற்றப்படுகிறது...' : 'Loading survey...'}
            </p>
          </CardContent>
        </Card>
      ) : loadError || !survey ? (
        <Card>
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'ta' ? 'கருத்துக்கணிப்பு கிடைக்கவில்லை' : 'Survey Unavailable'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {loadError ||
                (lang === 'ta'
                  ? 'இந்த இணைப்பு தவறாக இருக்கலாம், அல்லது கருத்துக்கணிப்பு இன்னும் வெளியிடப்படாமல் / நீக்கப்பட்டிருக்கலாம்.'
                  : 'This survey link may be invalid, still in draft mode, or deleted by its creator.')}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => onNavigate({ view: 'tool', toolId: 'survey-creator' })}>
                {lang === 'ta' ? 'உங்கள் சொந்த கருத்துக்கணிப்பை உருவாக்குங்கள்' : 'Create Your Own Survey'}
              </Button>
              <Button type="button" variant="outline" onClick={() => onNavigate({ view: 'home' })}>
                {lang === 'ta' ? 'முகப்பிற்குச் செல்' : 'Go Home'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <SurveyRenderer survey={survey} mode="live" />
      )}
    </div>
  );
}
