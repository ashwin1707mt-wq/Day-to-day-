import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Copy,
  Download,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { GoogleLiveMapView, MapLayerType } from '@/src/components/GoogleLiveMapView';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';
import {
  buildCsvExport,
  buildGpxExport,
  compassDirection,
  computeRouteMetrics,
  encodeConsentedCheckInHash,
  formatDurationMs,
  GeoPoint,
  haversineDistanceMeters,
  parseConsentedCheckInFromHash,
  toDMS,
  TrackerWaypoint,
} from '@/src/lib/geoTracker';
import { parseSharedLocationText } from '@/src/lib/phoneLookup';
import { downloadText } from '@/src/lib/utils';

const STORAGE_KEY = 'eh_gps_agent_v1';

interface StoredGpsState {
  consentToStore: boolean;
  trackPoints: GeoPoint[];
  waypoints: TrackerWaypoint[];
}

function readStoredGpsState(): StoredGpsState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredGpsState>;
    if (!parsed || parsed.consentToStore !== true) return null;
    return {
      consentToStore: true,
      trackPoints: Array.isArray(parsed.trackPoints) ? parsed.trackPoints.slice(-500) : [],
      waypoints: Array.isArray(parsed.waypoints) ? parsed.waypoints.slice(-100) : [],
    };
  } catch {
    return null;
  }
}

export default function GpsTrackingAgent() {
  const { lang, showToast, copyToClipboard } = useApp();
  const saved = useMemo(() => readStoredGpsState(), []);

  const [locationConsent, setLocationConsent] = useState<boolean>(false);
  const [consentToStore, setConsentToStore] = useState<boolean>(saved?.consentToStore ?? false);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [highAccuracy, setHighAccuracy] = useState<boolean>(true);
  const [followCurrent, setFollowCurrent] = useState<boolean>(true);
  const [mapTypeId, setMapTypeId] = useState<MapLayerType>('roadmap');

  const [trackPoints, setTrackPoints] = useState<GeoPoint[]>(saved?.trackPoints ?? []);
  const [waypoints, setWaypoints] = useState<TrackerWaypoint[]>(saved?.waypoints ?? []);
  const [currentPoint, setCurrentPoint] = useState<GeoPoint | null>(
    saved?.trackPoints && saved.trackPoints.length > 0
      ? saved.trackPoints[saved.trackPoints.length - 1]
      : null
  );

  const [waypointLabel, setWaypointLabel] = useState<string>('');
  const [sharedInput, setSharedInput] = useState<string>('');
  const [geoError, setGeoError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const watchIdRef = useRef<number | null>(null);

  // Persist route locally only when explicitly consented
  useEffect(() => {
    try {
      if (consentToStore) {
        const payload: StoredGpsState = {
          consentToStore: true,
          trackPoints: trackPoints.slice(-500),
          waypoints: waypoints.slice(-100),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage quota limits
    }
  }, [consentToStore, trackPoints, waypoints]);

  // Detect consented check-in payload passed via URL hash
  useEffect(() => {
    const checkHash = () => {
      const checkIn = parseConsentedCheckInFromHash(window.location.hash);
      if (!checkIn) return;
      setWaypoints((prev) => {
        const alreadyExists = prev.some(
          (w) =>
            w.source === 'checkin' &&
            Math.abs(w.lat - checkIn.lat) < 0.00001 &&
            Math.abs(w.lng - checkIn.lng) < 0.00001 &&
            w.timestamp === checkIn.timestamp
        );
        if (alreadyExists) return prev;
        return [
          ...prev,
          {
            id: `checkin-${checkIn.timestamp}`,
            label: checkIn.label,
            lat: checkIn.lat,
            lng: checkIn.lng,
            timestamp: checkIn.timestamp,
            source: 'checkin',
            note:
              typeof checkIn.accuracyMeters === 'number'
                ? `±${checkIn.accuracyMeters} m`
                : undefined,
          },
        ];
      });
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const recordPosition = useCallback((pos: GeolocationPosition) => {
    const nextPoint: GeoPoint = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracyMeters: Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null,
      altitudeMeters:
        pos.coords.altitude !== null && Number.isFinite(pos.coords.altitude)
          ? pos.coords.altitude
          : null,
      speedMps:
        pos.coords.speed !== null && Number.isFinite(pos.coords.speed)
          ? pos.coords.speed
          : null,
      headingDeg:
        pos.coords.heading !== null && Number.isFinite(pos.coords.heading)
          ? pos.coords.heading
          : null,
      timestamp: pos.timestamp || Date.now(),
    };

    setGeoError(null);
    setCurrentPoint(nextPoint);
    setTrackPoints((prev) => {
      if (prev.length === 0) return [nextPoint];
      const last = prev[prev.length - 1];
      const movedMeters = haversineDistanceMeters(last, nextPoint);
      const dtMs = nextPoint.timestamp - last.timestamp;
      // Record breadcrumb if moved >= 2m or 10 seconds elapsed to avoid noisy jitter
      if (movedMeters >= 2 || dtMs >= 10_000) {
        return [...prev.slice(-999), nextPoint];
      }
      return prev;
    });
  }, []);

  const mapGeoError = useCallback(
    (err: GeolocationPositionError): string => {
      if (err.code === err.PERMISSION_DENIED) {
        return lang === 'ta'
          ? 'உலாவி இருப்பிட அனுமதி மறுக்கப்பட்டது. அமைப்புகளில் அனுமதி வழங்கிய பிறகு மீண்டும் முயற்சிக்கவும்.'
          : 'Location permission was denied. Allow location access in your browser site settings and try again.';
      }
      if (err.code === err.POSITION_UNAVAILABLE) {
        return lang === 'ta'
          ? 'GPS சிக்னல் அல்லது சாதன இருப்பிடம் இப்போது கிடைக்கவில்லை.'
          : 'Location information is currently unavailable on this device.';
      }
      if (err.code === err.TIMEOUT) {
        return lang === 'ta'
          ? 'இருப்பிடம் பெற நேரம் முடிந்தது. திறந்த பகுதியில் மீண்டும் முயற்சிக்கவும்.'
          : 'Location request timed out. Try again or toggle high-accuracy mode.';
      }
      return err.message || 'Unable to acquire GPS fix.';
    },
    [lang]
  );

  const handleGetSingleFix = () => {
    if (!locationConsent) {
      setGeoError(
        lang === 'ta'
          ? 'தொடர முதலில் மேலே உள்ள இருப்பிட ஒப்புதலைத் தேர்ந்தெடுக்கவும்.'
          : 'Please check the device location consent box above before accessing GPS.'
      );
      return;
    }
    if (!('geolocation' in navigator)) {
      setGeoError(
        lang === 'ta'
          ? 'இந்த உலாவி Geolocation API-ஐ ஆதரிக்கவில்லை.'
          : 'Geolocation is not supported by this browser.'
      );
      return;
    }
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        recordPosition(pos);
        showToast(
          lang === 'ta' ? 'தற்போதைய GPS நிலை பெறப்பட்டது!' : 'Current GPS fix acquired!',
          'success'
        );
      },
      (err) => {
        setGeoError(mapGeoError(err));
      },
      { enableHighAccuracy: highAccuracy, timeout: 12_000, maximumAge: 0 }
    );
  };

  const handleToggleAgent = () => {
    if (isTracking) {
      stopWatch();
      showToast(
        lang === 'ta' ? 'நேரலை GPS முகவர் நிறுத்தப்பட்டது.' : 'Live GPS agent paused.',
        'info'
      );
      return;
    }
    if (!locationConsent) {
      setGeoError(
        lang === 'ta'
          ? 'நேரலை கண்காணிப்பைத் தொடங்க முதலில் ஒப்புதல் அளிக்கவும்.'
          : 'Please confirm device location consent above to start live tracking.'
      );
      return;
    }
    if (!('geolocation' in navigator)) {
      setGeoError(
        lang === 'ta'
          ? 'இந்த உலாவி Geolocation API-ஐ ஆதரிக்கவில்லை.'
          : 'Geolocation is not supported by this browser.'
      );
      return;
    }

    setGeoError(null);
    const id = navigator.geolocation.watchPosition(
      (pos) => recordPosition(pos),
      (err) => {
        setGeoError(mapGeoError(err));
        if (err.code === err.PERMISSION_DENIED) {
          stopWatch();
        }
      },
      { enableHighAccuracy: highAccuracy, timeout: 15_000, maximumAge: 2_000 }
    );
    watchIdRef.current = id;
    setIsTracking(true);
    showToast(
      lang === 'ta' ? 'நேரலை GPS கண்காணிப்பு தொடங்கப்பட்டது.' : 'Live GPS tracking agent started.',
      'success'
    );
  };

  const handleDropWaypoint = () => {
    if (!currentPoint) {
      showToast(
        lang === 'ta' ? 'முதலில் GPS நிலையைப் பெறவும்.' : 'Acquire a GPS fix first to drop a pin.',
        'info'
      );
      return;
    }
    const label =
      waypointLabel.trim() ||
      (lang === 'ta' ? `நிறுத்தம் #${waypoints.length + 1}` : `Waypoint #${waypoints.length + 1}`);
    setWaypoints((prev) => [
      ...prev,
      {
        id: `wp-${Date.now()}`,
        label,
        lat: currentPoint.lat,
        lng: currentPoint.lng,
        timestamp: Date.now(),
        source: 'gps',
      },
    ]);
    setWaypointLabel('');
    showToast(
      lang === 'ta' ? `"${label}" வரைபடத்தில் சேர்க்கப்பட்டது.` : `Pinned "${label}" on map.`,
      'success'
    );
  };

  const handlePlotSharedLocation = () => {
    const parsed = parseSharedLocationText(sharedInput);
    if (!parsed) {
      showToast(
        lang === 'ta'
          ? 'சரியான ஆயத்தொலைவுகள் (எ.கா. 13.0827, 80.2707) அல்லது check-in இணைப்பை உள்ளிடவும்.'
          : 'Enter valid coordinates (e.g. 13.0827, 80.2707) or a shared check-in link.',
        'error'
      );
      return;
    }
    const label =
      parsed.label || (lang === 'ta' ? 'பகிரப்பட்ட இருப்பிடம்' : 'Consented Check-In Pin');
    setWaypoints((prev) => [
      ...prev,
      {
        id: `shared-${Date.now()}`,
        label,
        lat: parsed.lat,
        lng: parsed.lng,
        timestamp: parsed.timestamp || Date.now(),
        source: 'checkin',
      },
    ]);
    setSharedInput('');
    showToast(
      lang === 'ta' ? 'பகிரப்பட்ட இடம் வரைபடத்தில் காட்டப்பட்டது.' : 'Shared check-in plotted on map.',
      'success'
    );
  };

  const handleCopyCheckInLink = () => {
    if (!currentPoint) {
      showToast(
        lang === 'ta' ? 'பகிர முதலில் உங்கள் GPS நிலையைப் பெறவும்.' : 'Get a GPS fix first to create a check-in link.',
        'info'
      );
      return;
    }
    const hash = encodeConsentedCheckInHash({
      lat: currentPoint.lat,
      lng: currentPoint.lng,
      label: waypointLabel.trim() || 'Live GPS Check-In',
      timestamp: currentPoint.timestamp,
      accuracyMeters: currentPoint.accuracyMeters ?? undefined,
    });
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    void copyToClipboard(
      fullUrl,
      lang === 'ta' ? 'சம்மத இருப்பிட இணைப்பு நகலெடுக்கப்பட்டது!' : 'Consented check-in link copied!'
    );
  };

  const handleClearAll = () => {
    stopWatch();
    setTrackPoints([]);
    setWaypoints([]);
    setCurrentPoint(null);
    setGeoError(null);
    setConfirmClear(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(
      lang === 'ta' ? 'அனைத்து பாதை மற்றும் இடத் தரவும் அழிக்கப்பட்டது.' : 'All route and location data cleared.',
      'info'
    );
  };

  const metrics = useMemo(() => computeRouteMetrics(trackPoints), [trackPoints]);
  const speedKmh =
    currentPoint?.speedMps !== null && currentPoint?.speedMps !== undefined
      ? (currentPoint.speedMps * 3.6).toFixed(1)
      : '0.0';
  const distanceLabel =
    metrics.totalDistanceMeters >= 1000
      ? `${(metrics.totalDistanceMeters / 1000).toFixed(2)} km`
      : `${Math.round(metrics.totalDistanceMeters)} m`;

  return (
    <div className="space-y-6">
      {/* Consent & Agent Controls Header */}
      <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-white to-slate-50 p-4 sm:p-5 dark:border-blue-900/50 dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-950">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Navigation className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {lang === 'ta'
                  ? 'நேரலை GPS இருப்பிடம் & பாதைக் கண்காணிப்பு முகவர்'
                  : 'Live GPS Location & Route Tracking Agent'}
              </h2>
              <span
                className={`text-xs font-semibold ${
                  isTracking
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isTracking
                  ? lang === 'ta'
                    ? '• நேரலையில் இயங்குகிறது'
                    : '• Live Agent Active'
                  : lang === 'ta'
                  ? '• காத்திருப்பில்'
                  : '• Standby'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'ta'
                ? 'உங்கள் சாதனத்தின் GPS/உலாவி இருப்பிடத்தை உங்கள் தெளிவான ஒப்புதலுடன் மட்டுமே அணுகும். எங்கும் தானாகப் பகிரப்படாது.'
                : 'Uses this device’s browser Geolocation API only with your explicit, revocable consent. Coordinates stay private on your device unless you export or share a check-in link.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleGetSingleFix}
            >
              <LocateFixed className="h-4 w-4" />
              <span>{lang === 'ta' ? 'தற்போதைய நிலை' : 'Get Current Fix'}</span>
            </Button>

            <Button
              type="button"
              onClick={handleToggleAgent}
              className={
                isTracking
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }
            >
              {isTracking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>
                {isTracking
                  ? lang === 'ta'
                    ? 'முகவரை நிறுத்து'
                    : 'Stop Tracking Agent'
                  : lang === 'ta'
                  ? 'நேரலை முகவரைத் தொடங்கு'
                  : 'Start Tracking Agent'}
              </span>
            </Button>
          </div>
        </div>

        {/* Explicit Consent & Options Row */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between border-t border-blue-100 pt-3.5 dark:border-slate-800">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={locationConsent}
                onChange={(e) => {
                  const next = e.target.checked;
                  setLocationConsent(next);
                  if (!next && isTracking) {
                    stopWatch();
                  }
                }}
                className="h-4 w-4 rounded border-blue-300 text-blue-600"
              />
              <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>
                {lang === 'ta'
                  ? 'இந்தச் சாதனத்தின் GPS இருப்பிடத்தைக் கண்காணிக்க ஒப்புக்கொள்கிறேன்'
                  : 'I consent to track this device’s GPS location'}
              </span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={consentToStore}
                onChange={(e) => setConsentToStore(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>
                {lang === 'ta'
                  ? 'பாதையை உலாவியில் சேமி'
                  : 'Remember track in browser'}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={highAccuracy}
                onChange={(e) => setHighAccuracy(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-blue-600"
              />
              <span>{lang === 'ta' ? 'உயர் GPS துல்லியம்' : 'High Accuracy'}</span>
            </label>

            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={followCurrent}
                onChange={(e) => setFollowCurrent(e.target.checked)}
                className="h-3.5 w-3.5 rounded text-blue-600"
              />
              <span>{lang === 'ta' ? 'வரைபடம் பின்தொடர்' : 'Auto-Follow'}</span>
            </label>
          </div>
        </div>

        {geoError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{geoError}</span>
          </div>
        )}
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'அட்சரேகை / தீர்க்கரேகை' : 'Coordinates'}
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              {currentPoint
                ? `${currentPoint.lat.toFixed(5)}, ${currentPoint.lng.toFixed(5)}`
                : '—'}
            </div>
            <div className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {currentPoint
                ? `${toDMS(currentPoint.lat, true)}`
                : lang === 'ta'
                ? 'GPS நிலை காத்திருக்கிறது'
                : 'Waiting for GPS fix'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'துல்லியம் & உயரம்' : 'Accuracy & Altitude'}
            </div>
            <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {currentPoint?.accuracyMeters !== null && currentPoint?.accuracyMeters !== undefined
                ? `±${Math.round(currentPoint.accuracyMeters)} m`
                : '—'}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'உயரம்' : 'Alt'}:{' '}
              {currentPoint?.altitudeMeters !== null && currentPoint?.altitudeMeters !== undefined
                ? `${currentPoint.altitudeMeters.toFixed(1)} m`
                : '—'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{lang === 'ta' ? 'வேகம் & திசை' : 'Speed & Heading'}</span>
              <Compass className="h-3.5 w-3.5 text-blue-500" />
            </div>
            <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {speedKmh} <span className="text-xs font-medium text-slate-500">km/h</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {currentPoint?.headingDeg !== null && currentPoint?.headingDeg !== undefined
                ? `${Math.round(currentPoint.headingDeg)}° (${compassDirection(currentPoint.headingDeg)})`
                : lang === 'ta'
                ? 'திசை: நகரும்போது தெரியும்'
                : 'Heading updates while moving'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'மொத்த தூரம் & நேரம்' : 'Route Distance & Time'}
            </div>
            <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {distanceLabel}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {formatDurationMs(metrics.elapsedMs)} • {metrics.pointCount}{' '}
              {lang === 'ta' ? 'புள்ளிகள்' : 'pts'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Google Map + Layer Controls */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'ta' ? 'நேரலை வரைபடக் காட்சி' : 'Interactive Live Map'}
            </div>

            <div className="flex items-center gap-1.5">
              {(['roadmap', 'hybrid', 'terrain'] as MapLayerType[]).map((layer) => (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setMapTypeId(layer)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                    mapTypeId === layer
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {layer}
                </button>
              ))}
            </div>
          </div>

          <GoogleLiveMapView
            lang={lang}
            currentPoint={currentPoint}
            trackPoints={trackPoints}
            waypoints={waypoints}
            followCurrent={followCurrent}
            mapTypeId={mapTypeId}
          />
        </CardContent>
      </Card>

      {/* Waypoints, Consented Check-In Sharing, and Exports */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'ta'
                ? 'நிறுத்தங்களைக் குறிக்க & சம்மத Check-In பகிர'
                : 'Waypoints & Consented Check-In'}
            </h3>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex-1">
                <Label htmlFor="gps-wp-label" className="sr-only">
                  Waypoint label
                </Label>
                <Input
                  id="gps-wp-label"
                  type="text"
                  maxLength={60}
                  placeholder={
                    lang === 'ta'
                      ? 'இடத்தின் பெயர் (எ.கா. வீடு / அலுவலகம்)'
                      : 'Pin label (e.g. Base Camp, Office Gate)'
                  }
                  value={waypointLabel}
                  onChange={(e) => setWaypointLabel(e.target.value)}
                />
              </div>
              <Button type="button" variant="outline" onClick={handleDropWaypoint}>
                <Plus className="h-4 w-4" />
                <span>{lang === 'ta' ? 'இடம் சேர்' : 'Drop Pin'}</span>
              </Button>
              <Button type="button" variant="outline" onClick={handleCopyCheckInLink}>
                <Share2 className="h-4 w-4" />
                <span>{lang === 'ta' ? 'பகிர்வு இணைப்பு' : 'Check-In Link'}</span>
              </Button>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2">
              <Label htmlFor="gps-shared-plot">
                {lang === 'ta'
                  ? 'மற்றவர் பகிர்ந்த Check-In இணைப்பு அல்லது ஆயத்தொலைவு (lat, lng)'
                  : 'Plot Received Check-In Link or Coordinates (lat, lng)'}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="gps-shared-plot"
                  type="text"
                  placeholder="13.0827, 80.2707"
                  value={sharedInput}
                  onChange={(e) => setSharedInput(e.target.value)}
                />
                <Button type="button" onClick={handlePlotSharedLocation}>
                  <MapPin className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'வரைபடத்தில் காட்டு' : 'Plot Pin'}</span>
                </Button>
              </div>
            </div>

            {waypoints.length > 0 && (
              <div className="max-h-44 space-y-2 overflow-y-auto pt-1">
                {waypoints.map((wp) => (
                  <div
                    key={wp.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        {wp.label}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {wp.lat.toFixed(5)}, {wp.lng.toFixed(5)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setWaypoints((prev) => prev.filter((item) => item.id !== wp.id))
                      }
                      aria-label="Remove waypoint"
                      className="rounded p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'ta' ? 'பாதை ஏற்றுமதி & தரவு கட்டுப்பாடு' : 'Export Track & Data Controls'}
            </h3>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!currentPoint}
                onClick={() =>
                  currentPoint &&
                  copyToClipboard(`${currentPoint.lat.toFixed(6)}, ${currentPoint.lng.toFixed(6)}`)
                }
              >
                <Copy className="h-4 w-4" />
                <span>{lang === 'ta' ? 'ஆயத்தொலைவு நகலெடு' : 'Copy Coordinates'}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={trackPoints.length === 0 && waypoints.length === 0}
                onClick={() => {
                  const gpx = buildGpxExport(trackPoints, waypoints);
                  downloadText(
                    gpx,
                    `everydayhub-track-${new Date().toISOString().slice(0, 10)}.gpx`,
                    'application/gpx+xml'
                  );
                }}
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'ta' ? 'GPX பதிவிறக்கு' : 'Download GPX'}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={trackPoints.length === 0}
                onClick={() => {
                  const csv = buildCsvExport(trackPoints);
                  downloadText(
                    csv,
                    `everydayhub-track-${new Date().toISOString().slice(0, 10)}.csv`,
                    'text/csv;charset=utf-8'
                  );
                }}
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'ta' ? 'CSV பதிவிறக்கு' : 'Download CSV'}</span>
              </Button>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta'
                  ? 'அவசர மீட்புப் பணிகளுக்கு இது மாற்றாகாது.'
                  : 'For personal route logging only — not for emergency dispatch or autonomous navigation.'}
              </p>

              {confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded px-2.5 py-1 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                  >
                    {lang === 'ta' ? 'ஆம், அழி' : 'Confirm Clear'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 cursor-pointer"
                  >
                    {lang === 'ta' ? 'ரத்து' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(true)}
                  className="text-rose-700 border-rose-200 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ta' ? 'தரவை அழி' : 'Clear Track'}</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
