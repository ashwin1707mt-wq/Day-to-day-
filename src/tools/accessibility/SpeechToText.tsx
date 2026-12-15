import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Mic, MicOff, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadText } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function SpeechToText() {
  const { lang, copyToClipboard } = useApp();
  const SpeechRec =
    typeof window !== 'undefined'
      ? (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition
      : undefined;

  const [recLang, setRecLang] = useState(lang === 'ta' ? 'ta-IN' : 'en-IN');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  const toggleListen = () => {
    if (!SpeechRec) return;
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    setError('');
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = recLang;

    rec.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript + ' ';
        } else {
          interimChunk += res[0].transcript;
        }
      }
      if (finalChunk) setTranscript((prev) => prev + finalChunk);
      setInterim(interimChunk);
    };

    rec.onerror = (e) => {
      setError(
        e.error === 'not-allowed'
          ? lang === 'ta'
            ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி வழங்கவும்.'
            : 'Microphone permission was denied. Please allow microphone access in your browser.'
          : `${lang === 'ta' ? 'பிழை' : 'Error'}: ${e.error}`
      );
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
      setInterim('');
    };

    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  if (!SpeechRec) {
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
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="sm:w-64">
            <Label htmlFor="stt-lang">{lang === 'ta' ? 'பேசும் மொழி' : 'Dictation Language'}</Label>
            <Select
              id="stt-lang"
              value={recLang}
              onChange={(e) => setRecLang(e.target.value)}
              disabled={listening}
            >
              <option value="en-IN">English (India)</option>
              <option value="ta-IN">தமிழ் (India)</option>
              <option value="en-US">English (US)</option>
            </Select>
          </div>
          <Button
            type="button"
            variant={listening ? 'destructive' : 'default'}
            onClick={toggleListen}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>
              {listening
                ? lang === 'ta'
                  ? 'கேட்பதை நிறுத்து'
                  : 'Stop Listening'
                : lang === 'ta'
                ? 'பேசத் தொடங்கு'
                : 'Start Listening'}
            </span>
          </Button>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <Textarea
          rows={7}
          value={transcript + interim}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={
            lang === 'ta'
              ? 'நீங்கள் பேசுவது இங்கே உரையாகத் தோன்றும்...'
              : 'Your spoken words will appear here...'
          }
        />

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(transcript)} disabled={!transcript}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => downloadText(transcript, 'transcript.txt')}
            disabled={!transcript}
          >
            <Download className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.download, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setTranscript('');
              setInterim('');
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
