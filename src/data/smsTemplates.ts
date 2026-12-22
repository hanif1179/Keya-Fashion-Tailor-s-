import { SMSTemplate } from '../types';

export const DEFAULT_SMS_TEMPLATES: SMSTemplate[] = [
  {
    id: 'order_confirmation',
    titleEn: 'Order Confirmation',
    titleBn: 'অর্ডার কনফার্মেশন',
    bodyBn: `প্রিয় {customer_name},
আপনার অর্ডার গ্রহণ করা হয়েছে।
অর্ডার নং: {order_id}
ডেলিভারির তারিখ: {delivery_date}
মোট টাকা: {total_amount}
অগ্রিম: {advance}
বাকি: {due_amount}
ধন্যবাদ।
Keya Fashion & Tailor’s
Koloyala para, Barenda, Kashimpur, Gazipur.`,
    bodyEn: `Dear {customer_name},
Your order has been received.
Order ID: {order_id}
Delivery Date: {delivery_date}
Total: {total_amount}
Advance: {advance}
Due: {due_amount}
Thank you.
Keya Fashion & Tailor’s
Koloyala para, Barenda, Kashimpur, Gazipur.`,
  },
  {
    id: 'dress_ready',
    titleEn: 'Dress Ready',
    titleBn: 'পোশাক প্রস্তুত',
    bodyBn: `প্রিয় {customer_name},
আপনার পোশাকের সেলাই সম্পন্ন হয়েছে। অনুগ্রহ করে আপনার পোশাক সংগ্রহ করুন।
অর্ডার নং: {order_id}
ধন্যবাদান্তে,
Keya Fashion & Tailor’s`,
    bodyEn: `Dear {customer_name},
Your dress sewing is complete and ready for collection.
Order ID: {order_id}
With thanks,
Keya Fashion & Tailor’s`,
  },
  {
    id: 'delivery_reminder',
    titleEn: 'Delivery Reminder',
    titleBn: 'ডেলিভারি রিমাইন্ডার',
    bodyBn: `প্রিয় {customer_name},
আপনার পোশাকের ডেলিভারির তারিখ {delivery_date}।
অর্ডার নং: {order_id}
ধন্যবাদ।
Keya Fashion & Tailor’s`,
    bodyEn: `Dear {customer_name},
Reminder: your delivery date is {delivery_date}.
Order ID: {order_id}
Thank you.
Keya Fashion & Tailor’s`,
  },
  {
    id: 'due_reminder',
    titleEn: 'Due Payment Reminder',
    titleBn: 'বকেয়া পরিশোধের রিমাইন্ডার',
    bodyBn: `প্রিয় {customer_name},
আপনার অর্ডার নং {order_id} এর বকেয়া টাকা {due_amount} টাকা।
অনুগ্রহ করে বকেয়া পরিশোধ করুন।
ধন্যবাদ।
Keya Fashion & Tailor’s`,
    bodyEn: `Dear {customer_name},
Your due balance for Order {order_id} is {due_amount}.
Please settle the remaining amount.
Thank you.
Keya Fashion & Tailor’s`,
  },
  {
    id: 'delivery_completed',
    titleEn: 'Delivery Completed',
    titleBn: 'ডেলিভারি সম্পন্ন',
    bodyBn: `প্রিয় {customer_name},
আপনার পোশাক ডেলিভারি সম্পন্ন হয়েছে।
আমাদের প্রতিষ্ঠানে অর্ডার দেওয়ার জন্য ধন্যবাদ।
Keya Fashion & Tailor’s`,
    bodyEn: `Dear {customer_name},
Your order has been delivered.
Thank you for choosing Keya Fashion & Tailor’s.`,
  },
  {
    id: 'custom',
    titleEn: 'Custom Message',
    titleBn: 'কাস্টম মেসেজ',
    bodyBn: `প্রিয় {customer_name},\n\nধন্যবাদ,\nKeya Fashion & Tailor’s`,
    bodyEn: `Dear {customer_name},\n\nThank you,\nKeya Fashion & Tailor’s`,
  },
];

export interface SMSVars {
  customer_name?: string;
  order_id?: string;
  delivery_date?: string;
  total_amount?: string | number;
  advance?: string | number;
  due_amount?: string | number;
}

export function renderSMSTemplate(template: string, vars: SMSVars): string {
  return template
    .replace(/\{customer_name\}/g, vars.customer_name || '')
    .replace(/\{order_id\}/g, vars.order_id || '')
    .replace(/\{delivery_date\}/g, vars.delivery_date || '')
    .replace(/\{total_amount\}/g, String(vars.total_amount ?? ''))
    .replace(/\{advance\}/g, String(vars.advance ?? ''))
    .replace(/\{due_amount\}/g, String(vars.due_amount ?? ''));
}

/**
 * Validate and normalize Bangladesh mobile numbers.
 * Accepts 01XXXXXXXXX or +8801XXXXXXXXX or 8801XXXXXXXXX (with optional spaces/dashes).
 */
export function normalizeBDPhone(input: string): {
  valid: boolean;
  local: string;
  international: string;
  e164: string;
} {
  const digits = input.replace(/[^\d+]/g, '');
  let core = digits;
  if (core.startsWith('+880')) core = core.slice(3);
  else if (core.startsWith('880')) core = core.slice(2);
  else if (core.startsWith('+88')) core = core.slice(3);

  // Bangladesh mobile operator prefixes: 013-019
  const valid = /^01[3-9]\d{8}$/.test(core);
  return {
    valid,
    local: valid ? core : digits,
    international: valid ? `88${core}` : digits.replace(/\+/g, ''),
    e164: valid ? `+88${core}` : digits,
  };
}

// Standard GSM-7 basic character set regex
const GSM7_REGEX = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€]*$/;

export function calculateSMSSegments(text: string): {
  length: number;
  encoding: 'GSM-7' | 'Unicode';
  perSegment: number;
  segments: number;
} {
  const isGSM = GSM7_REGEX.test(text);
  const length = text.length;
  if (length === 0) {
    return { length: 0, encoding: isGSM ? 'GSM-7' : 'Unicode', perSegment: isGSM ? 160 : 70, segments: 0 };
  }
  if (isGSM) {
    const perSeg = length <= 160 ? 160 : 153;
    return { length, encoding: 'GSM-7', perSegment: perSeg, segments: Math.ceil(length / perSeg) };
  }
  const perSeg = length <= 70 ? 70 : 67;
  return { length, encoding: 'Unicode', perSegment: perSeg, segments: Math.ceil(length / perSeg) };
}

/**
 * Platform-aware SMS URI builder for mobile SIM SMS composer (no gateway!).
 */
export function buildSMSUri(phone: string, message: string): string {
  const normalized = normalizeBDPhone(phone);
  const target = normalized.valid ? normalized.local : phone.replace(/[^\d+]/g, '');
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const encoded = encodeURIComponent(message);
  return isIOS ? `sms:${target}&body=${encoded}` : `sms:${target}?body=${encoded}`;
}

export function buildWhatsAppUri(phone: string, message: string): string {
  const normalized = normalizeBDPhone(phone);
  const target = normalized.valid ? normalized.international : phone.replace(/[^\d]/g, '');
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

/**
 * Opens native Android Capacitor SMS intent if available, else opens standard sms: URI.
 */
export function openDeviceSMSComposer(phone: string, message: string): boolean {
  try {
    // Support optional Capacitor / Android WebView bridge
    const win = window as unknown as {
      AndroidSMS?: { openComposer?: (number: string, body: string) => void };
      Capacitor?: { Plugins?: { SmsComposer?: { open?: (opts: { number: string; body: string }) => void } } };
    };
    const normalized = normalizeBDPhone(phone);
    const num = normalized.valid ? normalized.local : phone;

    if (win.AndroidSMS?.openComposer) {
      win.AndroidSMS.openComposer(num, message);
      return true;
    }
    if (win.Capacitor?.Plugins?.SmsComposer?.open) {
      win.Capacitor.Plugins.SmsComposer.open({ number: num, body: message });
      return true;
    }

    const uri = buildSMSUri(phone, message);
    const link = document.createElement('a');
    link.href = uri;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export function openWhatsAppComposer(phone: string, message: string): boolean {
  try {
    const uri = buildWhatsAppUri(phone, message);
    const link = document.createElement('a');
    link.href = uri;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
