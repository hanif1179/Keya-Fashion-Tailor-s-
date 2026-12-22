import { MeasurementUnit } from '../types';

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function currentMonthPrefix(): string {
  return todayISO().slice(0, 7);
}

export function currentYearPrefix(): string {
  return todayISO().slice(0, 4);
}

export function formatCurrency(amount: number, symbol = '৳'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${symbol} ${safe.toLocaleString('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatOrderId(num: number): string {
  return `KEYA-${String(num).padStart(6, '0')}`;
}

export function formatCustomerId(num: number): string {
  return `CUST-${String(num).padStart(4, '0')}`;
}

/**
 * Parse decimal or fractional inch input like "38.5", "38 1/2", "3/4", "14-1/4"
 */
export function parseMeasurementInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '.').replace(/-/g, ' ');
  if (!cleaned) return null;

  // Whole + fraction: "38 1/2"
  const mixed = cleaned.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = parseFloat(mixed[1]);
    const num = parseFloat(mixed[2]);
    const den = parseFloat(mixed[3]);
    if (den === 0) return null;
    return round2(whole + num / den);
  }

  // Simple fraction: "3/4"
  const frac = cleaned.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = parseFloat(frac[1]);
    const den = parseFloat(frac[2]);
    if (den === 0) return null;
    return round2(num / den);
  }

  const dec = Number(cleaned);
  if (!Number.isFinite(dec) || dec < 0) return null;
  return round2(dec);
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function inchToCm(inch: number): number {
  return round2(inch * 2.54);
}

export function cmToInch(cm: number): number {
  return round2(cm / 2.54);
}

export function convertUnit(value: number, from: MeasurementUnit, to: MeasurementUnit): number {
  if (from === to) return round2(value);
  return from === 'inch' ? inchToCm(value) : cmToInch(value);
}

export function toFractionLabel(inch: number): string {
  const whole = Math.floor(inch);
  const rem = inch - whole;
  const eighths = Math.round(rem * 8);
  if (eighths === 0) return `${whole}"`;
  if (eighths === 8) return `${whole + 1}"`;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(eighths, 8);
  const num = eighths / g;
  const den = 8 / g;
  return whole > 0 ? `${whole} ${num}/${den}"` : `${num}/${den}"`;
}

export function formatDateDisplay(iso: string): string {
  if (!iso) return '—';
  const parts = iso.slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function generateUid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Compress an uploaded image file to a manageable base64 DataURL for IndexedDB storage.
 */
export function compressImageFile(file: File, maxDim = 800, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context unavailable'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(content: string, filename: string, mime = 'application/json;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
