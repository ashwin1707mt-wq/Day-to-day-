import { useEffect, useState } from 'react';
import { Copy, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

export default function TextToSpeech() {
  const { lang, copyToClipboard } = useApp();
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [text, setText] = useState(
    lang === 'ta'
      ? 'வணக்கம்! EverydayHub தளத்திற்கு உங்களை அன்புடன் வரவேற்கிறோம்.'
      : 'Welcome to EverydayHub. Your text is read aloud directly inside your browser.'
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !voiceURI) {
        const preferred =
          list.find((v) => v.lang.startsWith(lang === 'ta' ? 'ta' : 'en-IN')) ||
          list.find((v) => v.lang.startsWith('en')) ||
          list[0];
        if (preferred) setVoiceURI(preferred.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, lang, voiceURI]);

  const speak = () => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = voices.find((v) => v.voiceURI === voiceURI);
    if (chosen) utter.voice = chosen;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  if (!supported) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-amber-700 dark:text-amber-300">
          {t(UI_TEXT.errors.browserUnsupported, lang)}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <Textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={lang === 'ta' ? 'படிக்க வேண்டிய உரையை உள்ளிடவும்...' : 'Enter text to read aloud...'}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="tts-voice">{lang === 'ta' ? 'குரல் (Voice)' : 'Voice'}</Label>
            <Select id="tts-voice" value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)}>
              {voices.length === 0 && <option value="">Default System Voice</option>}
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="tts-rate">
              {lang === 'ta' ? 'வேகம்' : 'Speed'}: {rate.toFixed(1)}x
            </Label>
            <input
              id="tts-rate"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <Label htmlFor="tts-pitch">
              {lang === 'ta' ? 'குரல் சுருதி' : 'Pitch'}: {pitch.toFixed(1)}
            </Label>
            <input
              id="tts-pitch"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={speak} disabled={!text.trim()}>
            <Volume2 className="h-4 w-4" />
            <span>{speaking ? (lang === 'ta' ? 'மீண்டும் படி' : 'Replay') : lang === 'ta' ? 'பேசுக' : 'Speak'}</span>
          </Button>
          <Button type="button" variant="secondary" onClick={stop} disabled={!speaking}>
            <Square className="h-4 w-4" />
            <span>{lang === 'ta' ? 'நிறுத்து' : 'Stop'}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => copyToClipboard(text)} disabled={!text}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              stop();
              setText('');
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
