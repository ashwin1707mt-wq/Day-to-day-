import { ShieldCheck, HeartHandshake, Mail, Layers } from 'lucide-react';
import { AppPage } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

interface InfoPageProps {
  onNavigate: (page: AppPage) => void;
}

export function AboutPage({ onNavigate }: InfoPageProps) {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {lang === 'ta' ? 'EverydayHub பற்றி' : 'About EverydayHub'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t(UI_TEXT.brand.tagline, lang)}
              </p>
            </div>
          </div>

          <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {lang === 'ta'
              ? 'EverydayHub என்பது இந்தியாவில் உள்ள மாணவர்கள், கல்லூரி மாணவர்கள், அலுவலக ஊழியர்கள், சிறு வணிகர்கள், ஆசிரியர்கள் மற்றும் குடும்பங்களுக்காக உருவாக்கப்பட்ட 100% இலவச அன்றாடக் கருவித் தளமாகும். சந்தா கட்டணம், விளம்பரங்கள் அல்லது கணக்குப் பதிவு எதுவுமின்றி அனைத்துக் கருவிகளையும் எளிதாகப் பயன்படுத்தலாம்.'
              : 'EverydayHub is a 100% free, all-in-one utility platform built for students, college learners, working professionals, small business owners, teachers, and families across India. Every tool works cleanly in English and Tamil with no subscriptions, ads, or mandatory sign-ups.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'ta' ? 'என்றும் இலவசம்' : 'Completely Free'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ta'
                  ? 'மறைமுகக் கட்டணங்கள் அல்லது பிரீமியம் திட்டங்கள் இல்லை.'
                  : 'No paywalls, no premium tiers, and no hidden charges.'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'ta' ? 'இரு மொழி வசதி' : 'English & தமிழ்'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ta'
                  ? 'எளிய, இயல்பான தமிழ் மற்றும் ஆங்கிலத்தில் முழுப் பயன்பாடு.'
                  : 'Natural, easy-to-read Tamil and English across every screen.'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'ta' ? 'உங்கள் சாதனத்திலேயே' : 'Local First'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ta'
                  ? 'PDF மற்றும் படங்கள் உங்கள் உலாவியிலேயே செயலாக்கப்படுகின்றன.'
                  : 'Files and calculations run directly in your browser.'}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Button type="button" onClick={() => onNavigate({ view: 'all-tools' })}>
              {t(UI_TEXT.hero.ctaPrimary, lang)}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PrivacyPage() {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t(UI_TEXT.nav.privacy, lang)}
            </h1>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            <p>
              {lang === 'ta'
                ? 'உங்கள் தனியுரிமை மிக முக்கியமானது. EverydayHub எந்தவொரு தனிப்பட்ட தகவலையும் சேகரிக்கவோ மூன்றாம் தரப்பினருக்கு விற்கவோ செய்யாது.'
                : 'EverydayHub is designed with privacy first. We do not collect unnecessary personal details, run third-party ad networks, or include tracking scripts.'}
            </p>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-1">
                {lang === 'ta' ? '1. கோப்புகள் உலாவியிலேயே செயலாக்கப்படுகின்றன' : '1. Local File Processing'}
              </h2>
              <p>
                {lang === 'ta'
                  ? 'நீங்கள் தேர்ந்தெடுக்கும் PDF கோப்புகள், படங்கள் மற்றும் ஆவணங்கள் எந்த வெளி சர்வருக்கும் பதிவேற்றப்படுவதில்லை. அனைத்தும் உங்கள் உலாவியின் நினைவகத்திலேயே செயல்படுகின்றன.'
                  : 'All PDF merging, splitting, image compression, cropping, and text formatting run locally inside your browser. Your files are never uploaded to external servers.'}
              </p>
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-1">
                {lang === 'ta' ? '2. உலாவி சேமிப்பு (localStorage) பற்றி வெளிப்படையான தகவல்' : '2. How Browser Storage (localStorage) Works'}
              </h2>
              <p>
                {lang === 'ta'
                  ? 'உங்கள் மொழித் தேர்வு, இருள்/ஒளி முறை, விருப்பக் கருவிகள், குறிப்புகள், வேலைப் பட்டியல் மற்றும் செலவுக் கணக்குகள் உங்கள் சாதனத்தின் localStorage-இல் சாதாரணமாகச் சேமிக்கப்படுகின்றன. இது என்க்ரிப்ட் செய்யப்பட்ட கிளவுட் காப்புப்பிரதி (backup) அல்ல — எனவே உலாவித் தரவை அழித்தால் இவை நீக்கப்படும். முக்கியமான கடவுச்சொற்கள் அல்லது ரகசிய வங்கித் தகவல்களை இதில் சேமிக்க வேண்டாம்.'
                  : 'Preferences (language, theme, font size, favourites) and productivity items (notes, to-do lists, expenses, habits, shopping lists) are saved only in your browser’s localStorage on this device. Please note that localStorage is plain browser storage—it is not encrypted or backed up to a cloud server. Clearing your browser data will remove these saved items, so please avoid storing sensitive passwords or banking credentials.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ContactPage() {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <Card>
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t(UI_TEXT.nav.contact, lang)}
            </h1>
          </div>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {lang === 'ta'
              ? 'புதிய கருவிகளுக்கான பரிந்துரைகள், தமிழ் மொழிபெயர்ப்பு மேம்பாடுகள் அல்லது பிழைகள் குறித்துத் தெரிவிக்க எங்களைத் தொடர்பு கொள்ளலாம்.'
              : 'Have a suggestion for a new everyday tool, a Tamil translation improvement, or feedback on an existing calculator? We welcome community feedback from users across India.'}
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {lang === 'ta' ? 'பயனர் கருத்து & ஆதரவு' : 'Community Feedback & Support'}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  support@everydayhub.in
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t(UI_TEXT.brand.madeForIndia, lang)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
