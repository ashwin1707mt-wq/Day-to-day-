import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumberIN(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data = ''] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const isBase64 = header.includes(';base64');

  if (isBase64) {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  return new Blob([decodeURIComponent(data)], { type: mime });
}

export interface DownloadReadyDetail {
  id: string;
  filename: string;
  blobUrl: string;
  dataUrl?: string;
  size: number;
  mime: string;
}

export const DOWNLOAD_READY_EVENT = 'everydayhub-download';

export function downloadBlob(blob: Blob, filename: string) {
  const blobUrl = URL.createObjectURL(blob);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const triggerAnchor = (href: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      if (a.parentNode) {
        a.parentNode.removeChild(a);
      }
    }, 1500);
  };

  triggerAnchor(blobUrl);

  const dispatchReady = (dataUrl?: string) => {
    window.dispatchEvent(
      new CustomEvent<DownloadReadyDetail>(DOWNLOAD_READY_EVENT, {
        detail: {
          id,
          filename,
          blobUrl,
          dataUrl,
          size: blob.size,
          mime: blob.type || 'application/octet-stream',
        },
      })
    );
  };

  if (blob.size <= 3_500_000 && typeof FileReader !== 'undefined') {
    const reader = new FileReader();
    reader.onload = () => {
      dispatchReady(typeof reader.result === 'string' ? reader.result : undefined);
    };
    reader.onerror = () => {
      dispatchReady(undefined);
    };
    reader.readAsDataURL(blob);
  } else {
    dispatchReady(undefined);
  }

  // Keep blob URL alive long enough for save dialogs & fallback manual Save/Open links
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 300_000);
}

export function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  downloadBlob(blob, filename);
}
