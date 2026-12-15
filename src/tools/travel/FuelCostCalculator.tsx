import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR, formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function FuelCostCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [distance, setDistance] = useState('340');
  const [mileage, setMileage] = useState('18');
  const [fuelPrice, setFuelPrice] = useState('102');
  const [passengers, setPassengers] = useState('2');
  const [roundTrip, setRoundTrip] = useState(false);

  const d = parseFloat(distance);
  const m = parseFloat(mileage);
  const p = parseFloat(fuelPrice);
  const ppl = Math.max(1, parseInt(passengers, 10) || 1);

  const valid = !Number.isNaN(d) && !Number.isNaN(m) && !Number.isNaN(p) && d > 0 && m > 0 && p >= 0;
  const effectiveDist = roundTrip ? d * 2 : d;
  const fuelNeeded = valid ? effectiveDist / m : 0;
  const totalCost = valid ? fuelNeeded * p : 0;
  const perPerson = valid ? totalCost / ppl : 0;
  const costPerKm = valid ? totalCost / effectiveDist : 0;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="fc-dist">{lang === 'ta' ? 'தூரம் (km)' : 'Trip Distance (km)'}</Label>
            <Input id="fc-dist" type="number" min="1" value={distance} onChange={(e) => setDistance(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="fc-mil">{lang === 'ta' ? 'மைலேஜ் (km/L)' : 'Vehicle Mileage (km/L)'}</Label>
            <Input id="fc-mil" type="number" min="1" step="0.5" value={mileage} onChange={(e) => setMileage(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="fc-price">{lang === 'ta' ? 'எரிபொருள் விலை (₹/L)' : 'Fuel Price (₹/L)'}</Label>
            <Input id="fc-price" type="number" min="0" step="0.5" value={fuelPrice} onChange={(e) => setFuelPrice(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="fc-ppl">{lang === 'ta' ? 'பயணிகள்' : 'Split Between (People)'}</Label>
            <Input id="fc-ppl" type="number" min="1" value={passengers} onChange={(e) => setPassengers(e.target.value)} />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={roundTrip}
            onChange={(e) => setRoundTrip(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>{lang === 'ta' ? 'சென்று திரும்பும் பயணம் (Round Trip × 2)' : 'Round trip (double distance)'}</span>
        </label>

        {!valid && (
          <p className="text-sm text-red-600 dark:text-red-400">{t(UI_TEXT.errors.positiveRequired, lang)}</p>
        )}

        {valid && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'மொத்த எரிபொருள் செலவு' : 'Total Fuel Cost'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums">
                {formatINR(totalCost)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'தேவையான எரிபொருள்' : 'Fuel Needed'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                {formatNumberIN(fuelNeeded, 2)} L
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'ஒரு நபருக்கு' : 'Per Person'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-violet-600 dark:text-violet-400 tabular-nums">
                {formatINR(perPerson)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'ஒரு கி.மீ செலவு' : 'Cost / km'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                {formatINR(costPerKm)}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!valid}
            onClick={() =>
              copyToClipboard(
                `Distance: ${effectiveDist} km | Fuel: ${formatNumberIN(fuelNeeded, 2)} L | Total: ${formatINR(totalCost)} (${formatINR(perPerson)}/person)`
              )
            }
          >
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDistance('100');
              setMileage('18');
              setFuelPrice('102');
              setPassengers('1');
              setRoundTrip(false);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
