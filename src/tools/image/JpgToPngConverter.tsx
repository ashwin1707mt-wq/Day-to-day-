import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

interface ConvertedItem {
  name: string;
  blob: Blob;
  previewUrl: string;
}

export default function JpgToPngConverter() {
  const { lang, showToast } = useApp();
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [error, setError] = useState('');

  const handleFiles = async (files: File[]) => {
    setError('');
    const jpgs = files.filter(
      (f) => f.type === 'image/jpeg' || /\.(jpe?g)$/i.test(f.name)
    );
    if (jpgs.length === 0) {
      setError(lang === 'ta' ? 'JPG / JPEG படங்களை மட்டும் தேர்ந்தெடுக்கவும்.' : 'Please select JPG or JPEG files.');
      return;
    }

    const converted: ConvertedItem[] = [];
    for (const file of jpgs) {
      const url = URL.createObjectURL(file);
      const blob = await new Promise<Blob | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0);
          canvas.toBlob((b) => {
            URL.revokeObjectURL(url);
            resolve(b);
          }, 'image/png');
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        img.src = url;
      });

      if (blob) {
        converted.push({
          name: file.name.replace(/\.(jpe?g)$/i, '.png'),
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }
    }
    setItems((prev) => [...prev, ...converted]);
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone
          accept=".jpg,.jpeg,image/jpeg"
          multiple
          onFilesSelected={handleFiles}
          hint={lang === 'ta' ? 'ஒன்று அல்லது பல JPG கோப்புகள்' : 'Select one or multiple JPG / JPEG files'}
        />

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {items.length > 0 && (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.name}</div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {(item.blob.size / 1024).toFixed(1)} KB · PNG
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    downloadBlob(item.blob, item.name);
                    showToast(
                      lang === 'ta'
                        ? 'PNG படம் பதிவிறக்கத்திற்குத் தயார்!'
                        : 'PNG image ready to download!',
                      'success'
                    );
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t(UI_TEXT.actions.download, lang)}</span>
                </Button>
              </div>
            ))}

            <Button type="button" variant="outline" onClick={() => setItems([])}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
