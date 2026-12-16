import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { dataUrlToBlob, downloadBlob, downloadText } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

type QrMode = 'text' | 'upi' | 'wifi';

export default function QrCodeGenerator() {
  const { lang, copyToClipboard, showToast } = useApp();
  const [mode, setMode] = useState<QrMode>('text');
  const [text, setText] = useState('https://everydayhub.in');

  // UPI fields
  const [upiId, setUpiId] = useState('');
  const [payeeName, setPayeeName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');

  // WiFi fields
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState('WPA');

  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [dataUrl, setDataUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');

  const payload =
    mode === 'text'
      ? text.trim()
      : mode === 'upi'
      ? upiId.trim()
        ? `upi://pay?pa=${encodeURIComponent(upiId.trim())}${
            payeeName.trim() ? `&pn=${encodeURIComponent(payeeName.trim())}` : ''
          }${upiAmount ? `&am=${encodeURIComponent(upiAmount)}` : ''}&cu=INR`
        : ''
      : ssid.trim()
      ? `WIFI:T:${wifiEnc};S:${ssid.trim()};P:${wifiPass};;`
      : '';

  useEffect(() => {
    if (!payload) {
      setDataUrl('');
      setSvgStr('');
      return;
    }
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));

    QRCode.toString(payload, {
      type: 'svg',
      width: 320,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setSvgStr)
      .catch(() => setSvgStr(''));
  }, [payload, fgColor, bgColor]);

  const downloadPng = () => {
    if (!dataUrl) return;
    const blob = dataUrlToBlob(dataUrl);
    downloadBlob(blob, 'everydayhub-qr.png');
    showToast(lang === 'ta' ? 'QR PNG பதிவிறக்கத்திற்குத் தயார்!' : 'QR PNG ready to download!', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'text', en: 'URL / Text', ta: 'URL / உரை' },
              { id: 'upi', en: 'UPI Payment QR (India)', ta: 'UPI பணம் QR' },
              { id: 'wifi', en: 'Wi-Fi Network', ta: 'Wi-Fi இணைப்பு' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id as QrMode)}
                className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                  mode === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lang === 'ta' ? tab.ta : tab.en}
              </button>
            ))}
          </div>

          {mode === 'text' && (
            <div>
              <Label htmlFor="qr-text">{lang === 'ta' ? 'இணைய முகவரி அல்லது உரை' : 'Website URL or Text'}</Label>
              <Textarea
                id="qr-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://example.com or any message"
              />
            </div>
          )}

          {mode === 'upi' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="qr-upi">{lang === 'ta' ? 'UPI ID (அவசியம்)' : 'UPI ID (Required)'}</Label>
                <Input
                  id="qr-upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okaxis"
                />
              </div>
              <div>
                <Label htmlFor="qr-pn">{lang === 'ta' ? 'பெயர் / கடை' : 'Payee / Shop Name'}</Label>
                <Input
                  id="qr-pn"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="Sri Murugan Stores"
                />
              </div>
              <div>
                <Label htmlFor="qr-am">{lang === 'ta' ? 'தொகை ₹ (விருப்பம்)' : 'Amount ₹ (Optional)'}</Label>
                <Input
                  id="qr-am"
                  type="number"
                  min="1"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  placeholder="250"
                />
              </div>
            </div>
          )}

          {mode === 'wifi' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="qr-ssid">{lang === 'ta' ? 'Wi-Fi பெயர் (SSID)' : 'Network Name (SSID)'}</Label>
                <Input id="qr-ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="HomeWiFi" />
              </div>
              <div>
                <Label htmlFor="qr-wpass">{lang === 'ta' ? 'கடவுச்சொல்' : 'Password'}</Label>
                <Input id="qr-wpass" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="qr-wenc">{lang === 'ta' ? 'பாதுகாப்பு' : 'Security'}</Label>
                <Select id="qr-wenc" value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value)}>
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open)</option>
                </Select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 max-w-xs">
            <div>
              <Label>{lang === 'ta' ? 'QR நிறம்' : 'QR Colour'}</Label>
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"
              />
            </div>
            <div>
              <Label>{lang === 'ta' ? 'பின்னணி' : 'Background'}</Label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={downloadPng} disabled={!dataUrl}>
              <Download className="h-4 w-4" />
              <span>PNG</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => svgStr && downloadText(svgStr, 'everydayhub-qr.svg', 'image/svg+xml')}
              disabled={!svgStr}
            >
              <Download className="h-4 w-4" />
              <span>SVG</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => copyToClipboard(payload)} disabled={!payload}>
              <Copy className="h-4 w-4" />
              <span>{lang === 'ta' ? 'உள்ளடக்கத்தை நகலெடு' : 'Copy Data'}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setText('');
                setUpiId('');
                setPayeeName('');
                setUpiAmount('');
                setSsid('');
                setWifiPass('');
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 flex flex-col items-center justify-center min-h-[280px]">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt="Generated QR Code"
              className="w-60 h-60 rounded-xl border border-slate-200 p-2 bg-white dark:border-slate-700"
            />
          ) : (
            <p className="text-sm text-slate-500 text-center">
              {lang === 'ta'
                ? 'QR குறியீட்டைப் பார்க்க விவரங்களை உள்ளிடவும்.'
                : 'Enter details on the left to generate your QR code.'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
