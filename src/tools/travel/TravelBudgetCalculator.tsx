import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function TravelBudgetCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [days, setDays] = useState('4');
  const [people, setPeople] = useState('2');
  const [transport, setTransport] = useState('4000');
  const [hotelPerNight, setHotelPerNight] = useState('2500');
  const [foodPerDay, setFoodPerDay] = useState('1200');
  const [activities, setActivities] = useState('2000');

  const d = Math.max(1, parseInt(days, 10) || 1);
  const p = Math.max(1, parseInt(people, 10) || 1);
  const tr = Math.max(0, parseFloat(transport) || 0);
  const hotel = Math.max(0, parseFloat(hotelPerNight) || 0) * Math.max(0, d - 1);
  const food = Math.max(0, parseFloat(foodPerDay) || 0) * d;
  const act = Math.max(0, parseFloat(activities) || 0);

  const totalTrip = tr + hotel + food + act;
  const perPerson = totalTrip / p;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="tb-days">{lang === 'ta' ? 'பயண நாட்கள்' : 'Trip Days'}</Label>
            <Input id="tb-days" type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tb-ppl">{lang === 'ta' ? 'பயணிகள் எண்ணிக்கை' : 'Travellers'}</Label>
            <Input id="tb-ppl" type="number" min="1" value={people} onChange={(e) => setPeople(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tb-tr">{lang === 'ta' ? 'பயணச் செலவு (ரயில்/பஸ்/விமானம் ₹)' : 'Total Transport (₹)'}</Label>
            <Input id="tb-tr" type="number" min="0" value={transport} onChange={(e) => setTransport(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tb-hot">{lang === 'ta' ? 'தங்குமிடம் (ஒரு இரவு ₹)' : 'Stay per Night (₹)'}</Label>
            <Input id="tb-hot" type="number" min="0" value={hotelPerNight} onChange={(e) => setHotelPerNight(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tb-food">{lang === 'ta' ? 'உணவு (ஒரு நாள் ₹)' : 'Food per Day (₹)'}</Label>
            <Input id="tb-food" type="number" min="0" value={foodPerDay} onChange={(e) => setFoodPerDay(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tb-act">{lang === 'ta' ? 'சுற்றிப்பார்க்க & இதர செலவு (₹)' : 'Sightseeing & Shopping (₹)'}</Label>
            <Input id="tb-act" type="number" min="0" value={activities} onChange={(e) => setActivities(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
            <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
              {lang === 'ta' ? 'மொத்த பயணச் செலவு' : 'Total Trip Budget'}
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {formatINR(totalTrip)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'ஒரு நபருக்கான செலவு' : 'Cost Per Person'}
            </div>
            <div className="mt-1 text-2xl font-bold font-mono text-violet-600 dark:text-violet-400 tabular-nums">
              {formatINR(perPerson)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() =>
              copyToClipboard(
                `Total Trip (${d}d, ${p} people): ${formatINR(totalTrip)} | Per Person: ${formatINR(perPerson)}`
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
              setDays('1');
              setPeople('1');
              setTransport('0');
              setHotelPerNight('0');
              setFoodPerDay('0');
              setActivities('0');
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
