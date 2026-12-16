import { useApp } from '@/src/context/AppContext';
import { QuickPlaceDistanceWidget } from '@/src/components/QuickPlaceDistanceWidget';
import { Card, CardContent } from '@/src/components/ui/card';

export default function QuickPlaceDistance() {
  const { lang } = useApp();

  return (
    <Card>
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {lang === 'ta'
              ? 'எந்த இடத்திற்கும் Google Maps தூரம் & பயண நேரம்'
              : 'Quick Place Distance & Travel Time Finder'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ta'
              ? 'நீங்கள் செல்ல வேண்டிய இடத்தை மட்டும் உள்ளிட்டு (உங்கள் தற்போதைய இடம் அல்லது வேறு தொடக்க இடத்திலிருந்து) தூரத்தையும் பயண நேரத்தையும் உடனே பாருங்கள்.'
              : 'Enter any destination place (and pick your current location or another starting point) to see how far it is and how long it takes to reach on Google Maps.'}
          </p>
        </div>

        <QuickPlaceDistanceWidget />
      </CardContent>
    </Card>
  );
}
