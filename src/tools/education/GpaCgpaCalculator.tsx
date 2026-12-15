import { useState } from 'react';
import { Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

interface Course {
  id: string;
  name: string;
  credits: string;
  gradePoint: string;
}

export default function GpaCgpaCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [scale, setScale] = useState<'10' | '4'>('10');
  const [courses, setCourses] = useState<Course[]>([
    { id: '1', name: 'Mathematics', credits: '4', gradePoint: '9' },
    { id: '2', name: 'Physics', credits: '3', gradePoint: '8' },
    { id: '3', name: 'Computer Science', credits: '4', gradePoint: '10' },
  ]);

  const [cgpaInput, setCgpaInput] = useState('8.5');
  const [multiplier, setMultiplier] = useState('9.5');

  const maxScale = Number(scale);

  let totalCredits = 0;
  let weightedPoints = 0;
  let hasInvalid = false;

  for (const c of courses) {
    const cr = parseFloat(c.credits);
    const gp = parseFloat(c.gradePoint);
    if (Number.isNaN(cr) || Number.isNaN(gp) || cr <= 0 || gp < 0 || gp > maxScale) {
      hasInvalid = true;
    } else {
      totalCredits += cr;
      weightedPoints += cr * gp;
    }
  }

  const gpa = totalCredits > 0 && !hasInvalid ? (weightedPoints / totalCredits).toFixed(2) : '—';

  const cgpaVal = parseFloat(cgpaInput);
  const multVal = parseFloat(multiplier);
  const convertedPct =
    !Number.isNaN(cgpaVal) && !Number.isNaN(multVal) && cgpaVal >= 0 && cgpaVal <= 10
      ? (cgpaVal * multVal).toFixed(2)
      : '—';

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      { id: String(Date.now()), name: '', credits: '3', gradePoint: scale === '10' ? '8' : '3.5' },
    ]);
  };

  const updateCourse = (id: string, field: keyof Course, value: string) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const removeCourse = (id: string) => {
    if (courses.length <= 1) return;
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const reset = () => {
    setCourses([{ id: '1', name: '', credits: '3', gradePoint: scale === '10' ? '8' : '3' }]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'ta' ? 'பாட வாரியான GPA / CGPA கணிப்பான்' : 'Subject-Wise GPA / CGPA Calculator'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScale('10')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  scale === '10'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lang === 'ta' ? '10 புள்ளி (இந்தியா)' : '10-Point Scale (India)'}
              </button>
              <button
                type="button"
                onClick={() => setScale('4')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  scale === '4'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lang === 'ta' ? '4 புள்ளி அளவு' : '4-Point Scale'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {courses.map((course, idx) => (
              <div key={course.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-5">
                  <Label>{lang === 'ta' ? `பாடம் ${idx + 1}` : `Subject ${idx + 1}`}</Label>
                  <Input
                    value={course.name}
                    onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                    placeholder={lang === 'ta' ? 'பாடத்தின் பெயர்' : 'Subject name'}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Label>{lang === 'ta' ? 'கிரெடிட்' : 'Credits'}</Label>
                  <Input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={course.credits}
                    onChange={(e) => updateCourse(course.id, 'credits', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Label>{lang === 'ta' ? `கிரேடு (0-${scale})` : `Grade Point (0-${scale})`}</Label>
                  <Input
                    type="number"
                    min="0"
                    max={scale}
                    step="0.1"
                    value={course.gradePoint}
                    onChange={(e) => updateCourse(course.id, 'gradePoint', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCourse(course.id)}
                    disabled={courses.length <= 1}
                    aria-label="Remove subject"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {hasInvalid && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {lang === 'ta'
                ? `கிரெடிட் > 0 மற்றும் கிரேடு 0 முதல் ${scale} வரை இருக்க வேண்டும்.`
                : `Credits must be > 0 and Grade Points must be between 0 and ${scale}.`}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={addCourse}>
              <Plus className="h-4 w-4" />
              <span>{lang === 'ta' ? 'பாடம் சேர்' : 'Add Subject'}</span>
            </Button>
            <Button
              type="button"
              onClick={() => copyToClipboard(`GPA: ${gpa} / ${scale} (Total Credits: ${totalCredits})`)}
              disabled={gpa === '—'}
            >
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button type="button" variant="outline" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/40 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'உங்கள் GPA / CGPA' : 'Calculated GPA / CGPA'}
              </div>
              <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {gpa} <span className="text-base font-normal text-slate-500">/ {scale}</span>
              </div>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              {lang === 'ta' ? 'மொத்த கிரெடிட்கள்' : 'Total Credits'}: <strong>{totalCredits}</strong>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CGPA to Percentage Converter */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'ta' ? 'CGPA-விலிருந்து சதவீத மாற்றி' : 'CGPA to Percentage Converter'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <Label htmlFor="cgpa-val">{lang === 'ta' ? 'CGPA (0 - 10)' : 'CGPA (0 - 10)'}</Label>
              <Input
                id="cgpa-val"
                type="number"
                min="0"
                max="10"
                step="0.01"
                value={cgpaInput}
                onChange={(e) => setCgpaInput(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="cgpa-mult">
                {lang === 'ta' ? 'பெருக்கல் காரணி (CBSE: 9.5 / Anna: 10)' : 'Multiplier (CBSE: 9.5 / Anna Univ: 10)'}
              </Label>
              <Input
                id="cgpa-mult"
                type="number"
                step="0.1"
                value={multiplier}
                onChange={(e) => setMultiplier(e.target.value)}
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'சதவீதம்' : 'Percentage'}
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {convertedPct}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
