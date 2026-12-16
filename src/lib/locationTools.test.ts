import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGpxExport,
  calculateBearingDeg,
  compassDirection,
  computeRouteMetrics,
  encodeConsentedCheckInHash,
  haversineDistanceMeters,
  parseConsentedCheckInFromHash,
} from './geoTracker';
import { lookupPhoneNumber, parseSharedLocationText } from './phoneLookup';

test('calculates Haversine distance and bearing accurately', () => {
  // Chennai (13.0827, 80.2707) to Bengaluru (12.9716, 77.5946) ~ 290 km west
  const distM = haversineDistanceMeters(
    { lat: 13.0827, lng: 80.2707 },
    { lat: 12.9716, lng: 77.5946 }
  );
  assert.ok(distM > 280_000 && distM < 300_000, `Unexpected distance ${distM}`);
  assert.equal(haversineDistanceMeters({ lat: 13.08, lng: 80.27 }, { lat: 13.08, lng: 80.27 }), 0);

  const bearing = calculateBearingDeg(
    { lat: 13.0827, lng: 80.2707 },
    { lat: 12.9716, lng: 77.5946 }
  );
  assert.equal(compassDirection(bearing), 'W');
});

test('computes route metrics and escapes GPX XML safely', () => {
  const points = [
    {
      lat: 13.0827,
      lng: 80.2707,
      accuracyMeters: 12,
      altitudeMeters: 15,
      speedMps: 2,
      headingDeg: 90,
      timestamp: 1_700_000_000_000,
    },
    {
      lat: 13.0837,
      lng: 80.2707,
      accuracyMeters: 10,
      altitudeMeters: 16,
      speedMps: 3.5,
      headingDeg: 0,
      timestamp: 1_700_000_030_000,
    },
  ];

  const metrics = computeRouteMetrics(points);
  assert.equal(metrics.pointCount, 2);
  assert.ok(metrics.totalDistanceMeters > 100 && metrics.totalDistanceMeters < 120);
  assert.equal(metrics.elapsedMs, 30_000);
  assert.equal(metrics.maxSpeedMps, 3.5);

  const gpx = buildGpxExport(points, [
    {
      id: 'w1',
      label: 'Start & <Check>',
      lat: 13.0827,
      lng: 80.2707,
      timestamp: 1_700_000_000_000,
      source: 'gps',
    },
  ]);
  assert.ok(gpx.includes('Start &amp; &lt;Check&gt;'));
  assert.ok(gpx.includes('<trkpt lat="13.082700" lon="80.270700">'));
});

test('encodes and validates consented check-in hash payloads safely', () => {
  const hash = encodeConsentedCheckInHash({
    lat: 13.08268,
    lng: 80.27072,
    label: 'Office Gate',
    timestamp: 1_700_000_123_000,
    accuracyMeters: 14,
  });
  const parsed = parseConsentedCheckInFromHash(hash);
  assert.ok(parsed);
  assert.equal(parsed.lat, 13.08268);
  assert.equal(parsed.lng, 80.27072);
  assert.equal(parsed.label, 'Office Gate');
  assert.equal(parsed.accuracyMeters, 14);

  assert.equal(parseConsentedCheckInFromHash('#tool/gps-tracking-agent?lat=120&lng=80'), null);
  assert.equal(parseConsentedCheckInFromHash('#tool/gps-tracking-agent?lat=abc&lng=80'), null);
});

test('parses phone numbers accurately and parses shared coordinate snippets', () => {
  const inMobile = lookupPhoneNumber('98400 12345', 'IN', 'en');
  assert.equal(inMobile.validInput, true);
  assert.equal(inMobile.isValidNumber, true);
  assert.equal(inMobile.countryCode, 'IN');
  assert.equal(inMobile.callingCode, '+91');
  assert.equal(inMobile.e164, '+919840012345');
  assert.equal(inMobile.indiaCircle, 'Chennai Metro');

  const usNum = lookupPhoneNumber('+1 650 253 0000', 'IN', 'en');
  assert.equal(usNum.isValidNumber, true);
  assert.equal(usNum.countryCode, 'US');
  assert.equal(usNum.callingCode, '+1');

  const invalid = lookupPhoneNumber('123', 'IN', 'en');
  assert.equal(invalid.isValidNumber, false);

  const shared = parseSharedLocationText('Check-in: https://example.com/?q=12.9716,77.5946');
  assert.deepEqual(shared, { lat: 12.9716, lng: 77.5946 });
});
