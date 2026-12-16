export interface GeoPoint {
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  altitudeMeters: number | null;
  speedMps: number | null;
  headingDeg: number | null;
  timestamp: number;
}

export interface TrackerWaypoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
  timestamp: number;
  source: 'gps' | 'checkin';
  note?: string;
}

export interface RouteMetrics {
  pointCount: number;
  totalDistanceMeters: number;
  elapsedMs: number;
  averageSpeedMps: number;
  maxSpeedMps: number;
}

export interface ConsentedCheckInPayload {
  lat: number;
  lng: number;
  label: string;
  timestamp: number;
  accuracyMeters?: number;
}

const EARTH_RADIUS_M = 6_371_000;

export function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function haversineDistanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  if (!isValidCoordinate(a.lat, a.lng) || !isValidCoordinate(b.lat, b.lng)) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function calculateBearingDeg(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const dLng = toRad(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function compassDirection(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function toDMS(value: number, isLat: boolean): string {
  const hemi = isLat ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = ((minFloat - min) * 60).toFixed(1);
  return `${deg}° ${min}' ${sec}" ${hemi}`;
}

export function computeRouteMetrics(points: GeoPoint[]): RouteMetrics {
  if (points.length === 0) {
    return {
      pointCount: 0,
      totalDistanceMeters: 0,
      elapsedMs: 0,
      averageSpeedMps: 0,
      maxSpeedMps: 0,
    };
  }

  let totalDistanceMeters = 0;
  let maxSpeedMps = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.speedMps !== null && Number.isFinite(p.speedMps) && p.speedMps > maxSpeedMps) {
      maxSpeedMps = p.speedMps;
    }
    if (i > 0) {
      const prev = points[i - 1];
      const segDist = haversineDistanceMeters(prev, p);
      totalDistanceMeters += segDist;
      const dtSec = (p.timestamp - prev.timestamp) / 1000;
      if (dtSec > 0.5 && segDist > 0.5 && p.speedMps === null) {
        const derivedSpeed = segDist / dtSec;
        if (derivedSpeed < 120 && derivedSpeed > maxSpeedMps) {
          maxSpeedMps = derivedSpeed;
        }
      }
    }
  }

  const elapsedMs = Math.max(0, points[points.length - 1].timestamp - points[0].timestamp);
  const averageSpeedMps = elapsedMs > 1000 ? totalDistanceMeters / (elapsedMs / 1000) : 0;

  return {
    pointCount: points.length,
    totalDistanceMeters,
    elapsedMs,
    averageSpeedMps,
    maxSpeedMps,
  };
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildGpxExport(points: GeoPoint[], waypoints: TrackerWaypoint[]): string {
  const wptXml = waypoints
    .filter((w) => isValidCoordinate(w.lat, w.lng))
    .map(
      (w) =>
        `  <wpt lat="${w.lat.toFixed(6)}" lon="${w.lng.toFixed(6)}">\n    <name>${escapeXml(
          w.label
        )}</name>\n    <time>${new Date(w.timestamp).toISOString()}</time>\n  </wpt>`
    )
    .join('\n');

  const trkptsXml = points
    .filter((p) => isValidCoordinate(p.lat, p.lng))
    .map((p) => {
      const eleLine =
        p.altitudeMeters !== null && Number.isFinite(p.altitudeMeters)
          ? `\n        <ele>${p.altitudeMeters.toFixed(1)}</ele>`
          : '';
      return `      <trkpt lat="${p.lat.toFixed(6)}" lon="${p.lng.toFixed(6)}">${eleLine}\n        <time>${new Date(
        p.timestamp
      ).toISOString()}</time>\n      </trkpt>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="EverydayHub GPS Tracking Agent">\n${wptXml ? `${wptXml}\n` : ''}  <trk>\n    <name>EverydayHub Track</name>\n    <trkseg>\n${trkptsXml}\n    </trkseg>\n  </trk>\n</gpx>\n`;
}

export function buildCsvExport(points: GeoPoint[]): string {
  const header = 'timestamp_iso,latitude,longitude,accuracy_m,altitude_m,speed_mps,heading_deg';
  const rows = points.map((p) =>
    [
      new Date(p.timestamp).toISOString(),
      p.lat.toFixed(6),
      p.lng.toFixed(6),
      p.accuracyMeters !== null ? p.accuracyMeters.toFixed(1) : '',
      p.altitudeMeters !== null ? p.altitudeMeters.toFixed(1) : '',
      p.speedMps !== null ? p.speedMps.toFixed(2) : '',
      p.headingDeg !== null ? p.headingDeg.toFixed(1) : '',
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function encodeConsentedCheckInHash(payload: ConsentedCheckInPayload): string {
  const params = new URLSearchParams();
  params.set('lat', payload.lat.toFixed(6));
  params.set('lng', payload.lng.toFixed(6));
  params.set('ts', String(Math.trunc(payload.timestamp)));
  if (payload.label.trim()) {
    params.set('label', payload.label.trim().slice(0, 60));
  }
  if (
    typeof payload.accuracyMeters === 'number' &&
    Number.isFinite(payload.accuracyMeters) &&
    payload.accuracyMeters >= 0
  ) {
    params.set('acc', String(Math.round(payload.accuracyMeters)));
  }
  return `#tool/gps-tracking-agent?${params.toString()}`;
}

export function parseConsentedCheckInFromHash(hash: string): ConsentedCheckInPayload | null {
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return null;
  const query = hash.slice(qIndex + 1);
  const params = new URLSearchParams(query);
  const latStr = params.get('lat');
  const lngStr = params.get('lng');
  if (!latStr || !lngStr) return null;
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!isValidCoordinate(lat, lng)) return null;

  const tsNum = Number(params.get('ts'));
  const timestamp = Number.isFinite(tsNum) && tsNum > 0 ? tsNum : Date.now();
  const label = (params.get('label') || 'Consented Check-In').trim().slice(0, 60);
  const accNum = Number(params.get('acc'));
  const accuracyMeters = Number.isFinite(accNum) && accNum >= 0 ? accNum : undefined;

  return { lat, lng, label, timestamp, accuracyMeters };
}
