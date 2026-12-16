/// <reference types="google.maps" />
import { useEffect, useRef, useState } from 'react';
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
import { AlertTriangle, MapPin } from 'lucide-react';
import { GeoPoint, TrackerWaypoint } from '@/src/lib/geoTracker';

export type MapLayerType = 'roadmap' | 'hybrid' | 'terrain';

interface GoogleLiveMapViewProps {
  lang: 'en' | 'ta';
  currentPoint: GeoPoint | null;
  trackPoints: GeoPoint[];
  waypoints: TrackerWaypoint[];
  followCurrent?: boolean;
  mapTypeId?: MapLayerType;
  heightClassName?: string;
}

const DEFAULT_CENTER = { lat: 13.0827, lng: 80.2707 }; // Chennai fallback until user consents/locates

function WaypointMarker({
  waypoint,
  lang,
}: {
  waypoint: TrackerWaypoint;
  lang: 'en' | 'ta';
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  const isCheckIn = waypoint.source === 'checkin';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: waypoint.lat, lng: waypoint.lng }}
        title={waypoint.label}
        onClick={() => setOpen(true)}
      >
        <Pin
          background={isCheckIn ? '#7c3aed' : '#e11d48'}
          borderColor={isCheckIn ? '#5b21b6' : '#9f1239'}
          glyphColor="#ffffff"
          scale={1.05}
        />
      </AdvancedMarker>

      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={() => setOpen(false)}>
          <div className="space-y-1 text-xs text-slate-800">
            <div className="font-semibold text-slate-900">{waypoint.label}</div>
            <div className="font-mono text-[11px] text-slate-600">
              {waypoint.lat.toFixed(6)}, {waypoint.lng.toFixed(6)}
            </div>
            <div className="text-[11px] text-slate-500">
              {new Date(waypoint.timestamp).toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN')}
            </div>
            {waypoint.note && <div className="text-[11px] text-slate-700">{waypoint.note}</div>}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function LiveVectorOverlays({
  currentPoint,
  trackPoints,
  followCurrent,
  focusCoord,
}: {
  currentPoint: GeoPoint | null;
  trackPoints: GeoPoint[];
  followCurrent: boolean;
  focusCoord: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const accuracyCircleRef = useRef<google.maps.Circle | null>(null);
  const hasCenteredOnceRef = useRef(false);

  // Sync polyline trail & accuracy radius imperatively in refs
  useEffect(() => {
    if (!map || !mapsLib) return;

    if (trackPoints.length >= 2) {
      const path = trackPoints.map((p) => ({ lat: p.lat, lng: p.lng }));
      if (!polylineRef.current) {
        polylineRef.current = new mapsLib.Polyline({
          path,
          geodesic: true,
          strokeColor: '#2563eb',
          strokeOpacity: 0.9,
          strokeWeight: 4,
          map,
        });
      } else {
        polylineRef.current.setPath(path);
        if (!polylineRef.current.getMap()) {
          polylineRef.current.setMap(map);
        }
      }
    } else if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    if (
      currentPoint &&
      currentPoint.accuracyMeters !== null &&
      Number.isFinite(currentPoint.accuracyMeters) &&
      currentPoint.accuracyMeters > 0
    ) {
      const center = { lat: currentPoint.lat, lng: currentPoint.lng };
      const radius = Math.min(currentPoint.accuracyMeters, 5000);
      if (!accuracyCircleRef.current) {
        accuracyCircleRef.current = new mapsLib.Circle({
          map,
          center,
          radius,
          strokeColor: '#2563eb',
          strokeOpacity: 0.55,
          strokeWeight: 1.5,
          fillColor: '#3b82f6',
          fillOpacity: 0.14,
          clickable: false,
        });
      } else {
        accuracyCircleRef.current.setCenter(center);
        accuracyCircleRef.current.setRadius(radius);
        if (!accuracyCircleRef.current.getMap()) {
          accuracyCircleRef.current.setMap(map);
        }
      }
    } else if (accuracyCircleRef.current) {
      accuracyCircleRef.current.setMap(null);
      accuracyCircleRef.current = null;
    }
  }, [map, mapsLib, trackPoints, currentPoint]);

  // Cleanup overlays on unmount
  useEffect(() => {
    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setMap(null);
        accuracyCircleRef.current = null;
      }
    };
  }, []);

  const currentLat = currentPoint?.lat ?? null;
  const currentLng = currentPoint?.lng ?? null;
  const focusLat = focusCoord?.lat ?? null;
  const focusLng = focusCoord?.lng ?? null;

  useEffect(() => {
    if (!map) return;
    if (currentLat !== null && currentLng !== null && (followCurrent || !hasCenteredOnceRef.current)) {
      map.panTo({ lat: currentLat, lng: currentLng });
      if (!hasCenteredOnceRef.current) {
        map.setZoom(16);
        hasCenteredOnceRef.current = true;
      }
    } else if (focusLat !== null && focusLng !== null && !hasCenteredOnceRef.current) {
      map.panTo({ lat: focusLat, lng: focusLng });
      map.setZoom(15);
      hasCenteredOnceRef.current = true;
    }
  }, [map, currentLat, currentLng, followCurrent, focusLat, focusLng]);

  return null;
}

function InnerGoogleMap({
  lang,
  currentPoint,
  trackPoints,
  waypoints,
  followCurrent = true,
  mapTypeId = 'roadmap',
  heightClassName = 'h-[380px] sm:h-[460px]',
}: GoogleLiveMapViewProps) {
  const status = useApiLoadingStatus();
  const [liveMarkerRef, liveMarker] = useAdvancedMarkerRef();
  const [liveInfoOpen, setLiveInfoOpen] = useState(false);

  const startPoint = trackPoints.length > 0 ? trackPoints[0] : null;
  const focusCoord =
    currentPoint
      ? { lat: currentPoint.lat, lng: currentPoint.lng }
      : waypoints.length > 0
      ? { lat: waypoints[waypoints.length - 1].lat, lng: waypoints[waypoints.length - 1].lng }
      : null;

  const initialCenter = focusCoord || DEFAULT_CENTER;
  const initialZoom = focusCoord ? 15 : 6;

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div
        className={`flex ${heightClassName} w-full flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center dark:border-amber-900/60 dark:bg-amber-950/30`}
      >
        <AlertTriangle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
          {lang === 'ta'
            ? 'Google Maps இப்போது ஏற்றப்படவில்லை'
            : 'Unable to load Google Maps'}
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-300">
          {lang === 'ta'
            ? 'நெட்வொர்க் அல்லது API quota-ஐ சரிபார்க்கவும். GPS ஆயத்தொலைவுகள் மற்றும் பாதைப் பதிவு தொடர்ந்து செயல்படும்.'
            : 'Please check your network or Maps API quota. Live GPS coordinate telemetry and GPX/CSV exports continue working normally.'}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${heightClassName}`}>
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={initialCenter}
        defaultZoom={initialZoom}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <LiveVectorOverlays
          currentPoint={currentPoint}
          trackPoints={trackPoints}
          followCurrent={followCurrent}
          focusCoord={focusCoord}
        />

        {startPoint && trackPoints.length > 1 && (
          <AdvancedMarker
            position={{ lat: startPoint.lat, lng: startPoint.lng }}
            title={lang === 'ta' ? 'தொடக்க இடம்' : 'Track Start'}
          >
            <Pin background="#059669" borderColor="#065f46" glyphColor="#ffffff" scale={0.9} />
          </AdvancedMarker>
        )}

        {waypoints.map((wp) => (
          <WaypointMarker key={wp.id} waypoint={wp} lang={lang} />
        ))}

        {currentPoint && (
          <>
            <AdvancedMarker
              ref={liveMarkerRef}
              position={{ lat: currentPoint.lat, lng: currentPoint.lng }}
              title={lang === 'ta' ? 'தற்போதைய GPS நிலை' : 'Current GPS Position'}
              onClick={() => setLiveInfoOpen(true)}
            >
              <div className="relative flex h-6 w-6 items-center justify-center">
                <span className="absolute inline-flex h-6 w-6 animate-ping rounded-full bg-blue-500/45" />
                <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow-md" />
              </div>
            </AdvancedMarker>

            {liveInfoOpen && liveMarker && (
              <InfoWindow anchor={liveMarker} maxWidth={220} onCloseClick={() => setLiveInfoOpen(false)}>
                <div className="space-y-1 text-xs text-slate-800">
                  <div className="font-semibold text-blue-700">
                    {lang === 'ta' ? 'தற்போதைய GPS நிலை' : 'Live Device GPS'}
                  </div>
                  <div className="font-mono text-[11px]">
                    {currentPoint.lat.toFixed(6)}, {currentPoint.lng.toFixed(6)}
                  </div>
                  {currentPoint.accuracyMeters !== null && (
                    <div className="text-[11px] text-slate-500">
                      {lang === 'ta' ? 'துல்லியம்' : 'Accuracy'}: ±
                      {Math.round(currentPoint.accuracyMeters)} m
                    </div>
                  )}
                </div>
              </InfoWindow>
            )}
          </>
        )}
      </GoogleMap>
    </div>
  );
}

export function GoogleLiveMapView(props: GoogleLiveMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const heightClass = props.heightClassName || 'h-[380px] sm:h-[460px]';

  if (!apiKey) {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100/80 p-6 text-center dark:border-slate-800 dark:bg-slate-900/70`}
      >
        <MapPin className="h-8 w-8 text-blue-600 dark:text-blue-400" />
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
          {props.lang === 'ta'
            ? 'வரைபட API விசை அமைக்கப்படவில்லை'
            : 'Google Maps API Key Not Configured'}
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
          {props.lang === 'ta'
            ? 'வரைபடத்தைக் காண VITE_GOOGLE_MAPS_API_KEY அமைக்கவும். GPS ஆயத்தொலைவுப் பதிவு தொடர்ந்து இயங்கும்.'
            : 'Configure VITE_GOOGLE_MAPS_API_KEY to view the interactive map. GPS coordinate logging remains active.'}
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker']}
      language={props.lang === 'ta' ? 'ta' : 'en'}
      region="IN"
    >
      <InnerGoogleMap {...props} />
    </APIProvider>
  );
}
