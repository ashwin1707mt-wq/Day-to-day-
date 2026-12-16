import {
  CountryCode,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/max';

export interface PhoneLookupResult {
  validInput: boolean;
  isValidNumber: boolean;
  isPossibleNumber: boolean;
  rawInput: string;
  countryCode?: CountryCode;
  countryName?: string;
  callingCode?: string;
  e164?: string;
  international?: string;
  national?: string;
  rfc3966?: string;
  numberType?: string;
  indiaCircle?: string;
  indiaOperatorHint?: string;
  timezones: string[];
  errorReason?: 'empty' | 'unparseable';
}

export interface ParsedSharedCoordinates {
  lat: number;
  lng: number;
  label?: string;
  timestamp?: number;
}

const COUNTRY_TIMEZONES: Partial<Record<string, string[]>> = {
  IN: ['Asia/Kolkata (UTC+05:30)'],
  US: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles'],
  GB: ['Europe/London (UTC+00:00 / BST)'],
  AE: ['Asia/Dubai (UTC+04:00)'],
  SG: ['Asia/Singapore (UTC+08:00)'],
  MY: ['Asia/Kuala_Lumpur (UTC+08:00)'],
  AU: ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Perth'],
  CA: ['America/Toronto', 'America/Vancouver'],
  DE: ['Europe/Berlin (UTC+01:00 / CEST)'],
  FR: ['Europe/Paris (UTC+01:00 / CEST)'],
  JP: ['Asia/Tokyo (UTC+09:00)'],
  SA: ['Asia/Riyadh (UTC+03:00)'],
  QA: ['Asia/Qatar (UTC+03:00)'],
  LK: ['Asia/Colombo (UTC+05:30)'],
};

// Public DoT numbering-plan prefix hints (original allotment only; MNP allows porting across operators/circles)
const INDIA_PREFIX_HINTS: Array<{ prefix: string; operator: string; circle: string }> = [
  { prefix: '9840', operator: 'Airtel', circle: 'Chennai Metro' },
  { prefix: '9841', operator: 'Aircel / Ported Series', circle: 'Chennai Metro' },
  { prefix: '9842', operator: 'Airtel / Vodafone Series', circle: 'Tamil Nadu' },
  { prefix: '9843', operator: 'Vodafone Idea', circle: 'Tamil Nadu' },
  { prefix: '9844', operator: 'Vodafone Idea / Airtel', circle: 'Karnataka' },
  { prefix: '9845', operator: 'Airtel', circle: 'Karnataka' },
  { prefix: '9848', operator: 'Vodafone Idea', circle: 'Andhra Pradesh & Telangana' },
  { prefix: '9849', operator: 'Airtel', circle: 'Andhra Pradesh & Telangana' },
  { prefix: '9810', operator: 'Airtel', circle: 'Delhi NCR' },
  { prefix: '9811', operator: 'Vodafone Idea', circle: 'Delhi NCR' },
  { prefix: '9820', operator: 'Vodafone Idea', circle: 'Mumbai' },
  { prefix: '9821', operator: 'Airtel / MTNL Series', circle: 'Mumbai' },
  { prefix: '9822', operator: 'Vodafone Idea', circle: 'Maharashtra & Goa' },
  { prefix: '9823', operator: 'Vodafone Idea', circle: 'Maharashtra & Goa' },
  { prefix: '9830', operator: 'Vodafone Idea', circle: 'Kolkata' },
  { prefix: '9831', operator: 'Airtel', circle: 'Kolkata' },
  { prefix: '9846', operator: 'Vodafone Idea', circle: 'Kerala' },
  { prefix: '9847', operator: 'Vodafone Idea', circle: 'Kerala' },
  { prefix: '9894', operator: 'Airtel', circle: 'Tamil Nadu' },
  { prefix: '9895', operator: 'Airtel', circle: 'Kerala' },
  { prefix: '9444', operator: 'BSNL Mobile', circle: 'Chennai Metro' },
  { prefix: '9443', operator: 'BSNL Mobile', circle: 'Tamil Nadu' },
  { prefix: '9442', operator: 'BSNL Mobile', circle: 'Tamil Nadu' },
  { prefix: '9445', operator: 'BSNL Mobile', circle: 'Chennai Metro' },
  { prefix: '9448', operator: 'BSNL Mobile', circle: 'Karnataka' },
  { prefix: '9447', operator: 'BSNL Mobile', circle: 'Kerala' },
  { prefix: '9440', operator: 'BSNL Mobile', circle: 'Andhra Pradesh & Telangana' },
  { prefix: '7010', operator: 'Jio', circle: 'Tamil Nadu' },
  { prefix: '6380', operator: 'Jio / Airtel Series', circle: 'Tamil Nadu' },
  { prefix: '9380', operator: 'Reliance / Jio Series', circle: 'Karnataka / Tamil Nadu' },
  { prefix: '9003', operator: 'Airtel', circle: 'Tamil Nadu' },
];

export const POPULAR_COUNTRIES: Array<{ code: CountryCode; name: string; dial: string }> = [
  { code: 'IN', name: 'India', dial: '+91' },
  { code: 'US', name: 'United States', dial: '+1' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971' },
  { code: 'SG', name: 'Singapore', dial: '+65' },
  { code: 'MY', name: 'Malaysia', dial: '+60' },
  { code: 'AU', name: 'Australia', dial: '+61' },
  { code: 'CA', name: 'Canada', dial: '+1' },
  { code: 'LK', name: 'Sri Lanka', dial: '+94' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966' },
];

export function getCountryDisplayName(code: CountryCode | undefined, lang: 'en' | 'ta'): string {
  if (!code) return 'Unknown';
  try {
    const dn = new Intl.DisplayNames([lang === 'ta' ? 'ta' : 'en'], { type: 'region' });
    return dn.of(code) || code;
  } catch {
    return code;
  }
}

export function getAllCountryOptions(lang: 'en' | 'ta'): Array<{
  code: CountryCode;
  name: string;
  dial: string;
}> {
  const popularSet = new Set<string>(POPULAR_COUNTRIES.map((c) => c.code));
  const rest = getCountries()
    .filter((c) => !popularSet.has(c))
    .map((code) => ({
      code,
      name: getCountryDisplayName(code, lang),
      dial: `+${getCountryCallingCode(code)}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return [
    ...POPULAR_COUNTRIES.map((p) => ({
      code: p.code,
      name: getCountryDisplayName(p.code, lang),
      dial: p.dial,
    })),
    ...rest,
  ];
}

export function lookupPhoneNumber(
  rawInput: string,
  defaultCountry: CountryCode = 'IN',
  lang: 'en' | 'ta' = 'en'
): PhoneLookupResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      validInput: false,
      isValidNumber: false,
      isPossibleNumber: false,
      rawInput,
      timezones: [],
      errorReason: 'empty',
    };
  }

  const parsed = parsePhoneNumberFromString(trimmed, defaultCountry);
  if (!parsed) {
    return {
      validInput: false,
      isValidNumber: false,
      isPossibleNumber: false,
      rawInput,
      timezones: [],
      errorReason: 'unparseable',
    };
  }

  const country = parsed.country;
  const nationalNum = parsed.nationalNumber || '';
  let indiaCircle: string | undefined;
  let indiaOperatorHint: string | undefined;

  if (country === 'IN' && nationalNum.length >= 4) {
    const prefix4 = nationalNum.slice(0, 4);
    const hint = INDIA_PREFIX_HINTS.find((h) => h.prefix === prefix4);
    if (hint) {
      indiaCircle = hint.circle;
      indiaOperatorHint = hint.operator;
    } else if (/^[6-9]/.test(nationalNum)) {
      indiaCircle = 'India National Mobile Series (DoT)';
    }
  }

  return {
    validInput: true,
    isValidNumber: parsed.isValid(),
    isPossibleNumber: parsed.isPossible(),
    rawInput,
    countryCode: country,
    countryName: getCountryDisplayName(country, lang),
    callingCode: `+${parsed.countryCallingCode}`,
    e164: parsed.number,
    international: parsed.formatInternational(),
    national: parsed.formatNational(),
    rfc3966: parsed.getURI(),
    numberType: parsed.getType() || 'UNKNOWN',
    indiaCircle,
    indiaOperatorHint,
    timezones: (country && COUNTRY_TIMEZONES[country]) || [],
  };
}

export function parseSharedLocationText(input: string): ParsedSharedCoordinates | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // 1. Check EverydayHub check-in URL/hash params (?lat=...&lng=...)
  if (trimmed.includes('lat=') && trimmed.includes('lng=')) {
    const queryPart = trimmed.slice(trimmed.indexOf('?') + 1);
    const params = new URLSearchParams(queryPart);
    const lat = Number(params.get('lat'));
    const lng = Number(params.get('lng'));
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      const tsNum = Number(params.get('ts'));
      return {
        lat,
        lng,
        label: params.get('label')?.trim() || undefined,
        timestamp: Number.isFinite(tsNum) && tsNum > 0 ? tsNum : undefined,
      };
    }
  }

  // 2. Check Google Maps ?q=lat,lng or @lat,lng or plain "lat, lng"
  const coordMatch = trimmed.match(/(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lng = Number(coordMatch[2]);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      return { lat, lng };
    }
  }

  return null;
}
