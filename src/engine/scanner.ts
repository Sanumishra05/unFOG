import { HINGLISH_MARKERS, VAGUE_LEXICON } from './lexicon';
import type { PiiRedaction, ScanResult, VagueMatch } from './types';

interface RawRedaction {
  type: PiiRedaction['type'];
  originalValue: string;
  start: number;
  end: number;
}

// Order matters: emails before UPI handles, phones carefully bounded so budgets/dates don't collide.
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const UPI_REGEX =
  /\b[a-zA-Z0-9._-]{2,}@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|fbl|icici|hdfcbank|sbi)\b/gi;
const PHONE_REGEX =
  /(?:(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}\b|\+\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}\b|\(\d{3}\)\s?\d{3}[-\s]\d{4}\b)/g;

const DATE_PATTERNS = [
  /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{2,4})?\b/gi,
  /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/gi,
  /\b\d{4}-\d{2}-\d{2}\b/g,
  /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
  /\b(?:by|before|within|in)\s+(?:\d+\s+(?:days?|weeks?|months?)|next\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|week|month)|this\s+(?:Friday|Saturday|Sunday|weekend)|tomorrow|end\s+of\s+(?:the\s+)?(?:week|month))\b/gi,
  /\b(?:kal\s+tak|parso\s+tak|\d+\s+din\s+mein)\b/gi,
];

const BUDGET_PATTERNS = [
  /(?:₹|Rs\.?\s?|INR\s?|USD\s?|\$|€|£)\s?\d[\d,]*(?:\.\d+)?\s?(?:k|K|lakh|lakhs|L)?\b/gi,
  /\b\d[\d,]*(?:\.\d+)?\s?(?:k|K|lakh|lakhs)\b(?:\s*(?:budget|INR|rs|rupees|max|cap|around|tak))?/gi,
  /\bbudget(?:\s+is|\s+of|\s*:)?\s*(?:around|about|approx\.?|max|upto|up to)?\s*(?:₹|Rs\.?\s?|INR\s?|\$)?\d[\d,]*(?:\s?(?:k|K|lakh|lakhs))?\b/gi,
];

const PAGE_KEYWORDS = [
  'home',
  'menu',
  'contact',
  'about',
  'about us',
  'pricing',
  'services',
  'courses',
  'results',
  'gallery',
  'portfolio',
  'blog',
  'faq',
  'testimonials',
  'careers',
  'team',
  'checkout',
  'cart',
  'shop',
  'store',
  'catalog',
  'catalogue',
  'products',
  'booking',
  'appointments',
  'dashboard',
  'admin panel',
  'admin dashboard',
  'landing page',
  'login',
  'signup',
];

const FEATURE_PATTERNS: { label: string; pattern: RegExp }[] = [
  { label: 'WhatsApp button / chat', pattern: /\bwhatsapp\s*(?:button|chat|link|integration|order)?\b/i },
  { label: 'Contact / inquiry form', pattern: /\b(?:contact|inquiry|enquiry|lead|quote)\s+forms?\b/i },
  { label: 'Online ordering / cart', pattern: /\b(?:online\s+order(?:ing)?|e-?commerce|shopping\s+cart|checkout|add\s+to\s+cart)\b/i },
  { label: 'Payment gateway', pattern: /\b(?:razorpay|stripe|paypal|upi\s+payment|payment\s+gateway|online\s+payment|payments?)\b/i },
  { label: 'User login / authentication', pattern: /\b(?:login|sign[- ]?up|auth(?:entication)?|user\s+accounts?|member\s+portal)\b/i },
  { label: 'Booking / calendar scheduling', pattern: /\b(?:booking\s+(?:system|flow|calendar|app)|appointment\s+booking|calendar\s+booking|slot\s+booking)\b/i },
  { label: 'Admin dashboard / CMS', pattern: /\b(?:admin\s+(?:panel|dashboard)|cms|edit\s+(?:menu|content)\s+myself|self[- ]editable)\b/i },
  { label: 'Search & filters', pattern: /\b(?:search\s+(?:bar|and\s+filters?)|filter(?:ing|s)?)\b/i },
  { label: 'Google Maps / location embed', pattern: /\b(?:google\s+maps?|location\s+map|store\s+locator)\b/i },
  { label: 'SEO & analytics', pattern: /\b(?:seo|google\s+analytics|analytics)\b/i },
  { label: 'Newsletter / email capture', pattern: /\b(?:newsletter|email\s+capture|mailing\s+list)\b/i },
  { label: 'Dark mode', pattern: /\bdark\s+mode\b/i },
];

export function maskPiiInBrowser(text: string): {
  maskedText: string;
  redactions: PiiRedaction[];
} {
  const candidates: RawRedaction[] = [];

  const collect = (regex: RegExp, type: PiiRedaction['type']) => {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      candidates.push({
        type,
        originalValue: match[0],
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  };

  collect(EMAIL_REGEX, 'email');
  collect(UPI_REGEX, 'upi');
  collect(PHONE_REGEX, 'phone');

  // Sort by start offset, prefer longer matches if overlapping
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);

  const nonOverlapping: RawRedaction[] = [];
  let lastEnd = -1;
  for (const c of candidates) {
    if (c.start >= lastEnd) {
      nonOverlapping.push(c);
      lastEnd = c.end;
    }
  }

  const counters: Record<PiiRedaction['type'], number> = {
    email: 0,
    phone: 0,
    upi: 0,
  };

  const redactions: PiiRedaction[] = [];
  let cursor = 0;
  let masked = '';

  for (const item of nonOverlapping) {
    counters[item.type] += 1;
    const tag = `${item.type.toUpperCase()}_${counters[item.type]}`;
    const placeholder = `[${tag}]`;
    masked += text.slice(cursor, item.start) + placeholder;
    redactions.push({
      id: `pii-${tag.toLowerCase()}`,
      type: item.type,
      placeholder,
      originalValue: item.originalValue,
      start: item.start,
      end: item.end,
    });
    cursor = item.end;
  }
  masked += text.slice(cursor);

  return { maskedText: masked, redactions };
}

export function findVagueMatches(text: string): VagueMatch[] {
  const matches: VagueMatch[] = [];

  for (const entry of VAGUE_LEXICON) {
    entry.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = entry.pattern.exec(text)) !== null) {
      matches.push({
        term: entry.term,
        matchedText: match[0],
        lang: entry.lang,
        category: entry.category,
        whyFoggy: entry.whyFoggy,
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }

  // Deduplicate overlapping spans (prefer longer phrase match e.g. "thoda modern" over "modern")
  matches.sort((a, b) => a.start - b.start || b.end - a.end);
  const filtered: VagueMatch[] = [];
  let lastEnd = -1;
  for (const m of matches) {
    if (m.start >= lastEnd) {
      filtered.push(m);
      lastEnd = m.end;
    }
  }
  return filtered;
}

export function detectHinglish(text: string): {
  hasHinglish: boolean;
  tokens: string[];
} {
  const tokens: string[] = [];
  for (const pattern of HINGLISH_MARKERS) {
    const match = text.match(pattern);
    if (match) {
      tokens.push(match[0]);
    }
  }
  return {
    hasHinglish: tokens.length > 0,
    tokens: Array.from(new Set(tokens.map((t) => t.toLowerCase()))),
  };
}

function collectPatternMatches(text: string, patterns: RegExp[]): string[] {
  const found: string[] = [];
  for (const p of patterns) {
    p.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = p.exec(text)) !== null) {
      const val = m[0].trim();
      if (val && !found.some((existing) => existing.toLowerCase() === val.toLowerCase())) {
        found.push(val);
      }
    }
  }
  return found;
}

export function scanRequest(rawText: string, enablePiiMask = true): ScanResult {
  const originalText = rawText.trim();
  const { maskedText, redactions } = enablePiiMask
    ? maskPiiInBrowser(originalText)
    : { maskedText: originalText, redactions: [] };

  const activeText = maskedText;
  const vagueMatches = findVagueMatches(activeText);
  const { hasHinglish, tokens: hinglishTokens } = detectHinglish(activeText);

  const detectedDates = collectPatternMatches(activeText, DATE_PATTERNS);
  const detectedBudgets = collectPatternMatches(activeText, BUDGET_PATTERNS).filter(
    (b) => !/^\[PHONE_\d+\]$/.test(b)
  );

  const detectedPages: string[] = [];
  const lower = activeText.toLowerCase();
  for (const page of PAGE_KEYWORDS) {
    const escaped = page.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower)) {
      detectedPages.push(page);
    }
  }

  const detectedFeatures: string[] = [];
  for (const feat of FEATURE_PATTERNS) {
    if (feat.pattern.test(activeText)) {
      detectedFeatures.push(feat.label);
    }
  }

  return {
    originalText,
    maskedText,
    redactions,
    vagueMatches,
    hasHinglish,
    hinglishTokens,
    detectedDates,
    detectedBudgets,
    detectedPages,
    detectedFeatures,
  };
}
