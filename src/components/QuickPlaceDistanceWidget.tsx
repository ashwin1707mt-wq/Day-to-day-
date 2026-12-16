/// <reference types="google.maps" />
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  Car,
  Clock,
  Footprints,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
  TrainFront,
  X,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';
import { haversineDistanceMeters } from '@/src/lib/geoTracker';

interface ResolvedPlace {
  name: string;
  address?: string;
  lat: number;
  lng: number;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

type SupportedTravelMode = 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

const DEFAULT_CENTER = { lat: 13.0827, lng: 80.2707 };

function checkQuotaError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function formatDistanceLabel(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0 m';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters >= 100_000 ? 0 : 1)} km`;
}

function formatDurationLabel(ms: number, lang: 'en' | 'ta'): string {
  if (!Number.isFinite(ms) || ms <= 0) return lang === 'ta' ? '< 1 நிமி' : '< 1 min';
  const totalMins = Math.round(ms / 60_000);
  if (totalMins < 60) {
    return lang === 'ta' ? `${totalMins} நிமிடங்கள்` : `${totalMins} min${totalMins === 1 ? '' : 's'}`;
  }
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (lang === 'ta') {
    return mins > 0 ? `${hrs} மணி ${mins} நிமி` : `${hrs} மணி`;
  }
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

function usePlaceAutocompleteInput(
  query: string,
  enabled: boolean,
  lang: 'en' | 'ta'
) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = query.trim();

  useEffect(() => {
    if (!placesLib || !enabled) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${lang}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsLoading(true);
      setError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        sessionToken: sessionTokenRef.current,
        language: lang === 'ta' ? 'ta' : 'en',
      })
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions || []);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          checkQuotaError(err);
          setSuggestions([]);
          setIsLoading(false);
          setError(err instanceof Error ? err.message : 'Autocomplete failed');
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastFetchedKeyRef.current === requestKey) {
        lastFetchedKeyRef.current = null;
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, enabled, lang]);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setSuggestions([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return { suggestions, isLoading, error, resetSession };
}

function PlaceSearchInput({
  id,
  label,
  placeholder,
  value,
  onChangeText,
  onSelectPlace,
  lang,
  disabled,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  onSelectPlace: (place: ResolvedPlace) => void;
  lang: 'en' | 'ta';
  disabled?: boolean;
}) {
  const placesLib = useMapsLibrary('places');
  const [focused, setFocused] = useState(false);
  const [resolving, setResolving] = useState(false);

  const { suggestions, isLoading, resetSession } = usePlaceAutocompleteInput(
    value,
    focused && !disabled,
    lang
  );

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!suggestion.placePrediction) return;
    setResolving(true);
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      if (place.location) {
        const name =
          place.displayName ||
          suggestion.placePrediction.text.text ||
          value;
        onChangeText(name);
        onSelectPlace({
          name,
          address: place.formattedAddress || undefined,
          lat: place.location.lat(),
          lng: place.location.lng(),
        });
      }
      resetSession();
      setFocused(false);
    } catch (err) {
      checkQuotaError(err);
    } finally {
      setResolving(false);
    }
  };

  const handleManualResolve = async () => {
    if (!placesLib || !value.trim()) return;
    setResolving(true);
    try {
      const { places } = await placesLib.Place.searchByText({
        textQuery: value.trim(),
        fields: ['displayName', 'formattedAddress', 'location'],
        maxResultCount: 1,
        language: lang === 'ta' ? 'ta' : 'en',
        internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
      });
      const first = places?.[0];
      const loc = first?.location;
      if (first && loc) {
        const name = first.displayName || value.trim();
        onChangeText(name);
        onSelectPlace({
          name,
          address: first.formattedAddress || undefined,
          lat: loc.lat(),
          lng: loc.lng(),
        });
        resetSession();
        setFocused(false);
      }
    } catch (err) {
      checkQuotaError(err);
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="relative">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <Input
          id={id}
          type="text"
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Delay close so click on suggestion fires cleanly
            window.setTimeout(() => setFocused(false), 180);
          }}
          onChange={(e) => onChangeText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void handleManualResolve();
            }
          }}
          className="pl-9 pr-16"
        />
        <div className="absolute right-1.5 flex items-center gap-1">
          {(isLoading || resolving) && (
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          )}
          {value && (
            <button
              type="button"
              onClick={() => {
                onChangeText('');
                resetSession();
              }}
              aria-label="Clear place"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {focused && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {suggestions.map((suggestion) => {
            const pred = suggestion.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void handleSelectSuggestion(suggestion);
                  }}
                  className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-800 hover:bg-blue-50 dark:text-slate-100 dark:hover:bg-blue-950/50 cursor-pointer"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span className="line-clamp-2">{pred.text.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function RoutePolylineOverlay({
  origin,
  destination,
  travelMode,
  onRouteResult,
  onRouteError,
  onRouteLoading,
}: {
  origin: ResolvedPlace | null;
  destination: ResolvedPlace | null;
  travelMode: SupportedTravelMode;
  onRouteResult: (summary: RouteSummary | null) => void;
  onRouteError: (msg: string | null) => void;
  onRouteLoading: (loading: boolean) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);

  const onRouteResultRef = useRef(onRouteResult);
  const onRouteErrorRef = useRef(onRouteError);
  const onRouteLoadingRef = useRef(onRouteLoading);

  useEffect(() => {
    onRouteResultRef.current = onRouteResult;
    onRouteErrorRef.current = onRouteError;
    onRouteLoadingRef.current = onRouteLoading;
  });

  const originLat = origin?.lat ?? null;
  const originLng = origin?.lng ?? null;
  const destLat = destination?.lat ?? null;
  const destLng = destination?.lng ?? null;

  // Pan to single destination if origin isn't set yet
  useEffect(() => {
    if (!map) return;
    if (destLat !== null && destLng !== null && (originLat === null || originLng === null)) {
      map.panTo({ lat: destLat, lng: destLng });
      map.setZoom(14);
    } else if (originLat !== null && originLng !== null && (destLat === null || destLng === null)) {
      map.panTo({ lat: originLat, lng: originLng });
      map.setZoom(14);
    }
  }, [map, originLat, originLng, destLat, destLng]);

  useEffect(() => {
    if (
      originLat === null ||
      originLng === null ||
      destLat === null ||
      destLng === null
    ) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onRouteResultRef.current(null);
      onRouteErrorRef.current(null);
      onRouteLoadingRef.current(false);
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      onRouteLoadingRef.current(false);
      return;
    }

    const requestKey = `${originLat},${originLng}->${destLat},${destLng}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      activePromise = routesLib.Route.computeRoutes({
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      });
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onRouteLoadingRef.current(true);
    onRouteErrorRef.current(null);

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onRouteLoadingRef.current(false);

        if (!routes || routes.length === 0) {
          onRouteResultRef.current(null);
          onRouteErrorRef.current('No road route found between these points.');
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#2563eb',
            strokeOpacity: 0.92,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        onRouteResultRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onRouteLoadingRef.current(false);
        onRouteResultRef.current(null);
        checkQuotaError(err);
        onRouteErrorRef.current(
          err instanceof Error ? err.message : 'Unable to compute route.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originLat, originLng, destLat, destLng, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function EndpointMarker({
  place,
  badge,
  bgColor,
  borderColor,
}: {
  place: ResolvedPlace;
  badge: string;
  bgColor: string;
  borderColor: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        title={place.name}
        onClick={() => setOpen(true)}
      >
        <Pin
          background={bgColor}
          borderColor={borderColor}
          glyphColor="#ffffff"
          glyphText={badge}
          scale={1.1}
        />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={230} onCloseClick={() => setOpen(false)}>
          <div className="space-y-1 text-xs text-slate-800">
            <div className="font-semibold text-slate-900">{place.name}</div>
            {place.address && <div className="text-[11px] text-slate-600">{place.address}</div>}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function QuickDistanceInner({ compact = false }: { compact?: boolean }) {
  const { lang, showToast } = useApp();
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [originText, setOriginText] = useState('');
  const [destText, setDestText] = useState('');
  const [originPlace, setOriginPlace] = useState<ResolvedPlace | null>(null);
  const [destPlace, setDestPlace] = useState<ResolvedPlace | null>(null);
  const [travelMode, setTravelMode] = useState<SupportedTravelMode>('DRIVING');
  const [locating, setLocating] = useState(false);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const handleUseMyLocation = () => {
    if (!('geolocation' in navigator)) {
      showToast(
        lang === 'ta'
          ? 'இந்த உலாவி GPS-ஐ ஆதரிக்கவில்லை.'
          : 'Geolocation is not supported in this browser.',
        'error'
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const label = lang === 'ta' ? 'என் தற்போதைய இடம்' : 'My Current Location';
        setOriginText(label);
        setOriginPlace({
          name: label,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setLocating(false);
        showToast(
          err.code === err.PERMISSION_DENIED
            ? lang === 'ta'
              ? 'உலாவி இருப்பிட அனுமதி மறுக்கப்பட்டது.'
              : 'Location permission denied. You can still type any starting place.'
            : err.message,
          'error'
        );
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
    );
  };

  const handleQuickFind = async () => {
    if (!placesLib) return;
    if (!destText.trim()) {
      showToast(
        lang === 'ta'
          ? 'நீங்கள் செல்ல வேண்டிய இடத்தை உள்ளிடவும்.'
          : 'Enter a destination place name.',
        'info'
      );
      return;
    }

    // Resolve destination if user typed without selecting dropdown
    if (!destPlace || destPlace.name !== destText.trim()) {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: destText.trim(),
          fields: ['displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
          language: lang === 'ta' ? 'ta' : 'en',
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });
        const firstDest = places?.[0];
        const destLoc = firstDest?.location;
        if (firstDest && destLoc) {
          const name = firstDest.displayName || destText.trim();
          setDestText(name);
          setDestPlace({
            name,
            address: firstDest.formattedAddress || undefined,
            lat: destLoc.lat(),
            lng: destLoc.lng(),
          });
        } else {
          showToast(
            lang === 'ta' ? 'அந்த இடத்தைக் கண்டறிய முடியவில்லை.' : 'Could not find that place.',
            'error'
          );
          return;
        }
      } catch (err) {
        checkQuotaError(err);
        showToast(
          lang === 'ta' ? 'இடத் தேடலில் பிழை ஏற்பட்டது.' : 'Failed to look up destination.',
          'error'
        );
        return;
      }
    }

    // If origin is empty, gently try GPS (after user clicked Show Distance) or prompt
    if (!originPlace && originText.trim()) {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: originText.trim(),
          fields: ['displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
          language: lang === 'ta' ? 'ta' : 'en',
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });
        const firstOrigin = places?.[0];
        const originLoc = firstOrigin?.location;
        if (firstOrigin && originLoc) {
          const name = firstOrigin.displayName || originText.trim();
          setOriginText(name);
          setOriginPlace({
            name,
            address: firstOrigin.formattedAddress || undefined,
            lat: originLoc.lat(),
            lng: originLoc.lng(),
          });
        }
      } catch (err) {
        checkQuotaError(err);
      }
    } else if (!originPlace && !originText.trim()) {
      handleUseMyLocation();
    }
  };

  const straightLineMeters =
    originPlace && destPlace ? haversineDistanceMeters(originPlace, destPlace) : null;

  const mapHeightClass = compact ? 'h-[280px] sm:h-[320px]' : 'h-[360px] sm:h-[420px]';

  if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center dark:border-amber-900/50 dark:bg-amber-950/30">
        <AlertTriangle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
          {lang === 'ta'
            ? 'Google Maps இப்போது ஏற்றப்படவில்லை'
            : 'Unable to load Google Maps'}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {lang === 'ta'
            ? 'நெட்வொர்க் அல்லது API quota-ஐ சரிபார்க்கவும்.'
            : 'Please check your network or Google Maps API quota.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Input Controls */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'ta' ? 'தொடங்கும் இடம் (From)' : 'Starting Point (From)'}
            </span>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              {locating ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <LocateFixed className="h-3 w-3" />
              )}
              <span>{lang === 'ta' ? 'என் இடம்' : 'Use My Location'}</span>
            </button>
          </div>
          <PlaceSearchInput
            id="qpd-origin"
            label=""
            placeholder={
              lang === 'ta'
                ? 'தொடங்கும் நகரம் அல்லது முகவரி (அல்லது "என் இடம்" தட்டவும்)'
                : 'Type start place or click Use My Location'
            }
            value={originText}
            onChangeText={(txt) => {
              setOriginText(txt);
              if (!txt.trim()) setOriginPlace(null);
            }}
            onSelectPlace={(p) => setOriginPlace(p)}
            lang={lang}
          />
        </div>

        <div className="lg:col-span-5">
          <PlaceSearchInput
            id="qpd-destination"
            label={lang === 'ta' ? 'செல்ல வேண்டிய இடம் (To)' : 'Destination Place (To)'}
            placeholder={
              lang === 'ta'
                ? 'எந்த இடத்திற்கும் தூரம் அறிய தட்டச்சு செய்யவும்...'
                : 'Enter a place (e.g. Marina Beach, Airport, Madurai)...'
            }
            value={destText}
            onChangeText={(txt) => {
              setDestText(txt);
              if (!txt.trim()) setDestPlace(null);
            }}
            onSelectPlace={(p) => setDestPlace(p)}
            lang={lang}
          />
        </div>

        <div className="lg:col-span-2">
          <Button
            type="button"
            onClick={() => void handleQuickFind()}
            className="w-full"
          >
            <Navigation className="h-4 w-4" />
            <span>{lang === 'ta' ? 'தூரம் காட்டு' : 'Show Distance'}</span>
          </Button>
        </div>
      </div>

      {/* Travel Mode Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'DRIVING' as const, icon: Car, en: 'Drive', ta: 'கார்' },
            { id: 'WALKING' as const, icon: Footprints, en: 'Walk', ta: 'நடை' },
            { id: 'BICYCLING' as const, icon: Bike, en: 'Cycle', ta: 'சைக்கிள்' },
            { id: 'TRANSIT' as const, icon: TrainFront, en: 'Transit', ta: 'பஸ் / ரயில்' },
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTravelMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  travelMode === mode.id
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? mode.ta : mode.en}</span>
              </button>
            );
          })}
        </div>

        {originPlace && destPlace && (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium truncate max-w-[140px]">{originPlace.name}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span className="font-medium truncate max-w-[140px]">{destPlace.name}</span>
          </div>
        )}
      </div>

      {/* Short & Sweet Distance / Time Result Strip */}
      {(routeLoading || routeSummary || straightLineMeters !== null || routeError) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-blue-200 bg-blue-50/75 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/35">
            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-300">
              <RouteIcon className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'மொத்த தூரம்' : 'Distance to Reach'}</span>
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {routeLoading ? (
                <span className="text-sm font-medium text-slate-500">
                  {lang === 'ta' ? 'கணக்கிடுகிறது...' : 'Calculating...'}
                </span>
              ) : routeSummary ? (
                formatDistanceLabel(routeSummary.distanceMeters)
              ) : straightLineMeters !== null ? (
                formatDistanceLabel(straightLineMeters)
              ) : (
                '—'
              )}
            </div>
          </div>

          <div className="rounded-xl border border-violet-200 bg-violet-50/75 px-4 py-3 dark:border-violet-900/60 dark:bg-violet-950/35">
            <div className="flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-300">
              <Clock className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'மதிப்பீட்டுப் பயண நேரம்' : 'Estimated Travel Time'}</span>
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {routeLoading ? (
                <span className="text-sm font-medium text-slate-500">...</span>
              ) : routeSummary ? (
                formatDurationLabel(routeSummary.durationMillis, lang)
              ) : (
                '—'
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'நேர்க்கோட்டு தூரம்' : 'Straight-Line Distance'}
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {straightLineMeters !== null ? formatDistanceLabel(straightLineMeters) : '—'}
            </div>
            {routeError && (
              <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300 truncate">
                {routeError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Interactive Google Map */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${mapHeightClass}`}
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={11}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <RoutePolylineOverlay
            origin={originPlace}
            destination={destPlace}
            travelMode={travelMode}
            onRouteResult={setRouteSummary}
            onRouteError={setRouteError}
            onRouteLoading={setRouteLoading}
          />

          {originPlace && (
            <EndpointMarker
              place={originPlace}
              badge="A"
              bgColor="#059669"
              borderColor="#065f46"
            />
          )}

          {destPlace && (
            <EndpointMarker
              place={destPlace}
              badge="B"
              bgColor="#2563eb"
              borderColor="#1d4ed8"
            />
          )}
        </GoogleMap>
      </div>
    </div>
  );
}

export function QuickPlaceDistanceWidget({ compact = false }: { compact?: boolean }) {
  const { lang } = useApp();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100/80 p-6 text-center dark:border-slate-800 dark:bg-slate-900/70">
        <MapPin className="h-7 w-7 text-blue-600 dark:text-blue-400" />
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
          {lang === 'ta'
            ? 'Google Maps API விசை அமைக்கப்படவில்லை'
            : 'Google Maps API Key Not Configured'}
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['places', 'routes', 'marker']}
      language={lang === 'ta' ? 'ta' : 'en'}
      region="IN"
    >
      <QuickDistanceInner compact={compact} />
    </APIProvider>
  );
}
