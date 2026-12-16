import { useMemo, useState } from 'react';
import { CountryCode } from 'libphonenumber-js/max';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe2,
  Info,
  LocateFixed,
  MapPin,
  Phone,
  Search,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { GoogleLiveMapView } from '@/src/components/GoogleLiveMapView';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';
import {
  encodeConsentedCheckInHash,
  GeoPoint,
  haversineDistanceMeters,
  TrackerWaypoint,
} from '@/src/lib/geoTracker';
import {
  getAllCountryOptions,
  lookupPhoneNumber,
  parseSharedLocationText,
} from '@/src/lib/phoneLookup';

const SAMPLE_NUMBERS = [
  { label: 'India Sample', value: '+91 98400 12345', country: 'IN' as CountryCode },
  { label: 'US Sample', value: '+1 650 253 0000', country: 'US' as CountryCode },
  { label: 'UK Sample', value: '+44 20 7946 0018', country: 'GB' as CountryCode },
];

export default function PhoneNumberTracker() {
  const { lang, copyToClipboard, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'lookup' | 'checkin'>('lookup');

  // Phone Lookup state
  const [defaultCountry, setDefaultCountry] = useState<CountryCode>('IN');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [submittedQuery, setSubmittedQuery] = useState<{
    raw: string;
    country: CountryCode;
  } | null>(null);

  // Consented Check-In Map state
  const [contactLabel, setContactLabel] = useState<string>('');
  const [sharedPayloadInput, setSharedPayloadInput] = useState<string>('');
  const [plottedPin, setPlottedPin] = useState<TrackerWaypoint | null>(null);
  const [myDeviceFix, setMyDeviceFix] = useState<GeoPoint | null>(null);
  const [generatedCheckInUrl, setGeneratedCheckInUrl] = useState<string>('');
  const [locError, setLocError] = useState<string | null>(null);

  const countryOptions = useMemo(() => getAllCountryOptions(lang), [lang]);

  const lookupResult = useMemo(() => {
    if (!submittedQuery) return null;
    return lookupPhoneNumber(submittedQuery.raw, submittedQuery.country, lang);
  }, [submittedQuery, lang]);

  const handleAnalyzeNumber = (e?: React.FormEvent) => {
    e?.preventDefault();
    setSubmittedQuery({ raw: phoneInput, country: defaultCountry });
  };

  const handlePlotConsentedLocation = () => {
    const parsed = parseSharedLocationText(sharedPayloadInput);
    if (!parsed) {
      showToast(
        lang === 'ta'
          ? 'சரியான ஆயத்தொலைவுகள் (எ.கா. 13.0827, 80.2707) அல்லது பகிரப்பட்ட Check-In இணைப்பை உள்ளிடவும்.'
          : 'Paste a valid consented check-in link or coordinates (e.g. 13.0827, 80.2707).',
        'error'
      );
      return;
    }
    setPlottedPin({
      id: `phone-checkin-${Date.now()}`,
      label:
        parsed.label ||
        contactLabel.trim() ||
        (lang === 'ta' ? 'சம்மத இருப்பிடப் புள்ளி' : 'Consented Contact Check-In'),
      lat: parsed.lat,
      lng: parsed.lng,
      timestamp: parsed.timestamp || Date.now(),
      source: 'checkin',
    });
    showToast(
      lang === 'ta' ? 'சம்மத இருப்பிடம் வரைபடத்தில் காட்டப்பட்டது.' : 'Consented location plotted on map.',
      'success'
    );
  };

  const handleCreateMyCheckIn = () => {
    setLocError(null);
    if (!('geolocation' in navigator)) {
      setLocError(
        lang === 'ta'
          ? 'இந்த உலாவி Geolocation-ஐ ஆதரிக்கவில்லை.'
          : 'Geolocation is not supported in this browser.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: GeoPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null,
          altitudeMeters: null,
          speedMps: null,
          headingDeg: null,
          timestamp: pos.timestamp || Date.now(),
        };
        setMyDeviceFix(pt);
        const hash = encodeConsentedCheckInHash({
          lat: pt.lat,
          lng: pt.lng,
          label: contactLabel.trim() || 'Phone Owner Check-In',
          timestamp: pt.timestamp,
          accuracyMeters: pt.accuracyMeters ?? undefined,
        });
        const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
        setGeneratedCheckInUrl(fullUrl);
        showToast(
          lang === 'ta'
            ? 'உங்கள் சம்மத Check-In இணைப்பு உருவாக்கப்பட்டது.'
            : 'Your consented check-in link is ready to copy.',
          'success'
        );
      },
      (err) => {
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? lang === 'ta'
              ? 'உலாவி இருப்பிட அனுமதி மறுக்கப்பட்டது.'
              : 'Location permission denied. Allow location access to create a check-in link.'
            : err.message
        );
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 }
    );
  };

  const distanceBetween = useMemo(() => {
    if (!myDeviceFix || !plottedPin) return null;
    return haversineDistanceMeters(myDeviceFix, plottedPin);
  }, [myDeviceFix, plottedPin]);

  return (
    <div className="space-y-6">
      {/* Honesty, Privacy & Legal Transparency Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-semibold">
            {lang === 'ta'
              ? 'முக்கிய தனியுரிமை & தொழில்நுட்பத் தகவல்'
              : 'Important Privacy & Accuracy Notice'}
          </p>
          <p>
            {lang === 'ta'
              ? 'எந்தவொரு வலைத்தளமும் டெலிகாம் அனுமதி அல்லது சாதன உரிமையாளரின் நேரடிச் சம்மதம் இன்றி பிறருடைய தொலைபேசி எண்ணின் நேரலை GPS இடத்தைக் கண்டறிய முடியாது. இக்கருவி (1) தொலைபேசி எண்ணின் நாடு, குறியீடு, வகை & இந்திய வட்டப் Prefix விவரங்களைச் சரிபார்க்கவும், (2) உரிமையாளர் சம்மதத்துடன் பகிர்ந்த GPS Check-In இணைப்பை வரைபடத்தில் பார்க்கவும் மட்டுமே உதவும்.'
              : 'No public website can silently track another person’s phone number to a live GPS coordinate without carrier/legal authorization or active owner consent. This tool provides (1) verified numbering-plan country, format, line type & India telecom circle prefix lookup, and (2) consented Check-In link plotting on Google Maps.'}
          </p>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('lookup')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'lookup'
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>
            {lang === 'ta'
              ? 'தொலைபேசி எண் & மண்டலத் தேடல்'
              : 'Number & Region Lookup'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('checkin')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'checkin'
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <MapPin className="h-4 w-4" />
          <span>
            {lang === 'ta'
              ? 'சம்மத GPS Check-In & தொலைந்த போன் உதவி'
              : 'Consented Check-In & Recovery Map'}
          </span>
        </button>
      </div>

      {activeTab === 'lookup' ? (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6 space-y-4">
              <form onSubmit={handleAnalyzeNumber} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <Label htmlFor="pnt-country">
                      {lang === 'ta' ? 'இயல்புநிலை நாடு' : 'Default Country'}
                    </Label>
                    <Select
                      id="pnt-country"
                      value={defaultCountry}
                      onChange={(e) => setDefaultCountry(e.target.value as CountryCode)}
                    >
                      {countryOptions.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name} ({c.dial})
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="sm:col-span-8">
                    <Label htmlFor="pnt-phone">
                      {lang === 'ta'
                        ? 'தொலைபேசி எண் (நாடு குறியீட்டுடன் அல்லது இல்லாமல்)'
                        : 'Phone Number (with or without country code)'}
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="pnt-phone"
                        type="tel"
                        placeholder="+91 98400 12345"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                      />
                      <Button type="submit">
                        <Phone className="h-4 w-4" />
                        <span>{lang === 'ta' ? 'பகுப்பாய்வு' : 'Analyze'}</span>
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    {lang === 'ta' ? 'மாதிரி எண்கள்:' : 'Format examples:'}
                  </span>
                  {SAMPLE_NUMBERS.map((sample) => (
                    <button
                      key={sample.value}
                      type="button"
                      onClick={() => {
                        setDefaultCountry(sample.country);
                        setPhoneInput(sample.value);
                        setSubmittedQuery({ raw: sample.value, country: sample.country });
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </form>
            </CardContent>
          </Card>

          {lookupResult && (
            <Card>
              <CardContent className="p-5 sm:p-6 space-y-5">
                {!lookupResult.validInput ? (
                  <div className="flex items-center gap-2 text-sm text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span>
                      {lookupResult.errorReason === 'empty'
                        ? lang === 'ta'
                          ? 'தயவுசெய்து ஒரு தொலைபேசி எண்ணை உள்ளிடவும்.'
                          : 'Please enter a phone number to analyze.'
                        : lang === 'ta'
                        ? 'இந்த எண்ணை நாடு/வடிவமைப்பு அடிப்படையில் படிக்க முடியவில்லை. நாட்டுக் குறியீட்டுடன் (+91 போன்றவை) முயற்சிக்கவும்.'
                        : 'Could not parse this number. Check digits or include the international country code (e.g. +91).'}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        {lookupResult.isValidNumber ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        )}
                        <div>
                          <div className="text-base font-bold text-slate-900 dark:text-white">
                            {lookupResult.international || lookupResult.rawInput}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {lookupResult.isValidNumber
                              ? lang === 'ta'
                                ? 'செல்லுபடியாகும் எண் வடிவமைப்பு'
                                : 'Valid ITU numbering-plan format'
                              : lookupResult.isPossibleNumber
                              ? lang === 'ta'
                                ? 'சாத்தியமான நீளம், ஆனால் செல்லுபடியாகாமல் இருக்கலாம்'
                                : 'Possible length, unconfirmed prefix'
                              : lang === 'ta'
                              ? 'செல்லாத எண் நீளம் / வடிவமைப்பு'
                              : 'Invalid length or pattern for region'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                        <Globe2 className="h-4 w-4" />
                        <span>
                          {lookupResult.countryName} ({lookupResult.countryCode || '—'}) •{' '}
                          {lookupResult.callingCode}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lang === 'ta' ? 'E.164 வடிவம்' : 'E.164 Format'}
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                          <span>{lookupResult.e164 || '—'}</span>
                          {lookupResult.e164 && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(lookupResult.e164!)}
                              aria-label="Copy E.164"
                              className="rounded p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lang === 'ta' ? 'தேசிய வடிவம்' : 'National Format'}
                        </div>
                        <div className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                          {lookupResult.national || '—'}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lang === 'ta' ? 'எண் வகை' : 'Line Type'}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                          {lookupResult.numberType || 'UNKNOWN'}
                        </div>
                      </div>

                      {lookupResult.indiaCircle && (
                        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 sm:col-span-2 dark:border-blue-900/50 dark:bg-blue-950/30">
                          <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                            {lang === 'ta'
                              ? 'இந்திய DoT அசல் வட்டம் & Prefix குறிப்பு (MNP மூலம் மாறியிருக்கலாம்)'
                              : 'India DoT Original Circle Hint (Subject to MNP Porting)'}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                            {lookupResult.indiaCircle}
                            {lookupResult.indiaOperatorHint
                              ? ` • ${lookupResult.indiaOperatorHint}`
                              : ''}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                            {lang === 'ta'
                              ? 'மொபைல் எண் மாற்றம் (MNP) காரணமாக தற்போதைய நெட்வொர்க் அல்லது மாநிலம் வேறுபடலாம்; இது நேரலை GPS இடம் அல்ல.'
                              : 'Reflects the original numbering series only. Subscribers may move circles/carriers via MNP, and this does not indicate real-time GPS location.'}
                          </p>
                        </div>
                      )}

                      {lookupResult.timezones.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {lang === 'ta' ? 'மண்டல நேரங்கள்' : 'Region Timezone(s)'}
                          </div>
                          <div className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                            {lookupResult.timezones.join(', ')}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Share your own consented check-in link */}
            <Card>
              <CardContent className="p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta'
                    ? '1. உங்கள் சம்மதத்துடன் Check-In இணைப்பை உருவாக்க'
                    : '1. Create a Consented Check-In Link'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {lang === 'ta'
                    ? 'நீங்கள் உங்கள் இருப்பிடத்தைக் குடும்பத்தினர் அல்லது மற்ற சாதனத்துடன் பகிர விரும்பினால், உங்கள் உலாவி GPS மூலம் ஒரு சம்மத இணைப்பை உருவாக்கலாம்.'
                    : 'Share your own browser GPS location voluntarily with a trusted contact or your second device.'}
                </p>

                <div>
                  <Label htmlFor="pnt-contact-label">
                    {lang === 'ta'
                      ? 'பெயர் / எண் குறிப்பு (விருப்பம்)'
                      : 'Contact or Device Label (optional)'}
                  </Label>
                  <Input
                    id="pnt-contact-label"
                    type="text"
                    maxLength={50}
                    placeholder={lang === 'ta' ? 'எ.கா. என் போன் Check-In' : 'e.g. Travel Check-In'}
                    value={contactLabel}
                    onChange={(e) => setContactLabel(e.target.value)}
                  />
                </div>

                <Button type="button" onClick={handleCreateMyCheckIn}>
                  <LocateFixed className="h-4 w-4" />
                  <span>
                    {lang === 'ta'
                      ? 'என் GPS-இல் Check-In இணைப்பு உருவாக்கு'
                      : 'Generate Check-In Link from My GPS'}
                  </span>
                </Button>

                {locError && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-300">{locError}</p>
                )}

                {generatedCheckInUrl && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      {lang === 'ta' ? 'பகிரத் தயார்:' : 'Ready to Share:'}
                    </div>
                    <div className="break-all font-mono text-[11px] text-slate-700 dark:text-slate-200">
                      {generatedCheckInUrl}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(generatedCheckInUrl)}
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{lang === 'ta' ? 'இணைப்பை நகலெடு' : 'Copy Check-In Link'}</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Plot a received consented check-in or coordinates */}
            <Card>
              <CardContent className="p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta'
                    ? '2. பகிரப்பட்ட Check-In இணைப்பை வரைபடத்தில் பார்க்க'
                    : '2. Plot a Received Consented Check-In'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {lang === 'ta'
                    ? 'பகிரப்பட்ட Check-In இணைப்பு அல்லது ஆயத்தொலைவுகளை (13.0827, 80.2707) இங்கே ஒட்டி வரைபடத்தில் காண்க.'
                    : 'Paste a check-in link or lat, lng coordinates voluntarily shared with you to view on Google Maps.'}
                </p>

                <div>
                  <Label htmlFor="pnt-shared-coords">
                    {lang === 'ta'
                      ? 'Check-In இணைப்பு அல்லது ஆயத்தொலைவுகள்'
                      : 'Shared Check-In Link or Coordinates'}
                  </Label>
                  <Input
                    id="pnt-shared-coords"
                    type="text"
                    placeholder="13.0827, 80.2707 or #tool/gps-tracking-agent?lat=..."
                    value={sharedPayloadInput}
                    onChange={(e) => setSharedPayloadInput(e.target.value)}
                  />
                </div>

                <Button type="button" onClick={handlePlotConsentedLocation}>
                  <MapPin className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'வரைபடத்தில் காட்டு' : 'Show on Map'}</span>
                </Button>

                {distanceBetween !== null && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                    {lang === 'ta' ? 'உங்கள் GPS-இலிருந்து தூரம்:' : 'Distance from your GPS:'}{' '}
                    <strong>
                      {distanceBetween >= 1000
                        ? `${(distanceBetween / 1000).toFixed(2)} km`
                        : `${Math.round(distanceBetween)} m`}
                    </strong>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <GoogleLiveMapView
            lang={lang}
            currentPoint={myDeviceFix}
            trackPoints={myDeviceFix ? [myDeviceFix] : []}
            waypoints={plottedPin ? [plottedPin] : []}
            followCurrent={false}
            heightClassName="h-[340px] sm:h-[400px]"
          />

          {/* Official Lost Device Recovery Portals */}
          <Card>
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>
                  {lang === 'ta'
                    ? 'தொலைந்த போனைக் கண்டறிய & தடுக்க அதிகாரப்பூர்வ இணையதளங்கள்'
                    : 'Official Lost-Phone Tracking & Blocking Portals'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <a
                  href="https://www.ceir.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Sanchar Saathi / CEIR (India)
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Block & trace lost IMEI officially
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                </a>

                <a
                  href="https://www.google.com/android/find/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Google Find Hub (Android)
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Locate your signed-in Android device
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                </a>

                <a
                  href="https://www.icloud.com/find"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Apple Find My (iPhone)
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Locate your signed-in Apple device
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
