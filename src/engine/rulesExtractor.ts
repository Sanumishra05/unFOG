import { VAGUE_LEXICON } from './lexicon';
import type { ProjectPack, RawExtractedItem, ScanResult } from './types';

function splitClauses(text: string): string[] {
  return text
    .split(/(?<=[.!?;\n])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function findMatchingClause(clauses: string[], regex: RegExp): string | null {
  for (const clause of clauses) {
    regex.lastIndex = 0;
    if (regex.test(clause)) {
      return clause;
    }
  }
  return null;
}

function extractRegexSnippet(text: string, regex: RegExp): string | null {
  regex.lastIndex = 0;
  const match = regex.exec(text);
  return match ? match[0].trim() : null;
}

/**
 * Deterministic in-browser Rules Extractor (English + Hinglish).
 * Produces strict RawExtractedItem[] with exact verbatim substrings from `text`.
 * Every item still passes through the Receipt Verifier before entering the brief.
 */
export function extractWithRules(
  text: string,
  scan: ScanResult,
  pack: ProjectPack = 'website'
): RawExtractedItem[] {
  const items: RawExtractedItem[] = [];
  const clauses = splitClauses(text);
  let seq = 0;
  const nextId = (prefix: string) => `rule-${prefix}-${++seq}`;

  // 1. Project / Domain Context (e.g., "website for my bakery", "for my boutique shop", "coaching centre ke liye")
  const contextRegex =
    /(?:(?:website|site|web\s*app|mobile\s*app|app|landing\s*page|portfolio|store|shop|logo|brand\s*identity|redesign|copy)\s+(?:for|of)\s+[^.!?\n,;]{2,60}|for\s+(?:my|our)\s+[^.!?\n,;]{2,45}|[^.!?\n,;]{2,50}\s+ke\s+liye)/i;
  const contextMatch = extractRegexSnippet(text, contextRegex);
  if (contextMatch) {
    // Strip vague words from the quote if we want a clean factual subject, OR keep exact sub-phrase
    const cleanSubject = contextMatch.replace(/\b(modern|simple|basic|premium|clean|fast|asap)\s+/gi, '').trim();
    const quoteInSource = text.toLowerCase().includes(cleanSubject.toLowerCase())
      ? extractRegexSnippet(
          text,
          new RegExp(cleanSubject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        )
      : null;

    if (quoteInSource) {
      items.push({
        id: nextId('ctx'),
        label: 'CONFIRMED',
        category: 'deliverables',
        title: 'Project Type & Subject',
        summary: `Project scope centers on: ${quoteInSource}.`,
        quote: quoteInSource,
        blocking: false,
        source: 'rule',
      });
    }
  }

  // 2. Explicit Pages / Deliverables List
  // Look for explicit page enumerations like "Home, Menu, Contact pages" or "Home, Courses, Results aur Contact page"
  const pageListRegex =
    /(?:(?:home|menu|contact|about(?:\s+us)?|pricing|services|courses|results|gallery|portfolio|blog|faq|testimonials|shop|store|cart|checkout|catalog(?:ue)?|products|booking|dashboard|admin(?:\s+panel|\s+dashboard)?|login|signup|careers|team|landing\s+page)(?:\s*(?:,|\/|\+|&|\band\b|\baur\b)\s*(?:home|menu|contact|about(?:\s+us)?|pricing|services|courses|results|gallery|portfolio|blog|faq|testimonials|shop|store|cart|checkout|catalog(?:ue)?|products|booking|dashboard|admin(?:\s+panel|\s+dashboard)?|login|signup|careers|team|landing\s+page))+(?:\s*(?:pages?|screens?|sections?))?)/i;
  const pageListQuote = extractRegexSnippet(text, pageListRegex);

  if (pageListQuote) {
    items.push({
      id: nextId('pages'),
      label: 'CONFIRMED',
      category: 'deliverables',
      slotId: 'pages_scope',
      title: 'Explicit Pages / Screens Named',
      summary: `Client explicitly requested: ${pageListQuote}.`,
      quote: pageListQuote,
      blocking: false,
      source: 'rule',
    });
  } else if (scan.detectedPages.length >= 2) {
    const pageClause = findMatchingClause(
      clauses,
      /\b(home|menu|contact|about|pricing|services|courses|results|gallery|portfolio|blog|dashboard|landing\s+page|checkout|shop)\b/i
    );
    if (pageClause) {
      items.push({
        id: nextId('pages'),
        label: 'CONFIRMED',
        category: 'deliverables',
        slotId: 'pages_scope',
        title: 'Pages / Sections Mentioned',
        summary: `Requested sections include: ${scan.detectedPages.join(', ')}.`,
        quote: pageClause,
        blocking: false,
        source: 'rule',
      });
    }
  } else {
    // Check for numeric page count e.g. "5-page website", "single landing page", "3 screens"
    const countQuote = extractRegexSnippet(
      text,
      /\b(?:\d+[- ]?(?:page|pages|screen|screens|section|sections)|single[- ]?(?:page|landing\s+page)|one[- ]?page(?:r)?)\b/i
    );
    if (countQuote) {
      items.push({
        id: nextId('pagecount'),
        label: 'CONFIRMED',
        category: 'deliverables',
        slotId: 'pages_scope',
        title: 'Deliverable Count Stated',
        summary: `Deliverable footprint specified as "${countQuote}".`,
        quote: countQuote,
        blocking: false,
        source: 'rule',
      });
    }
  }

  // 3. Explicit Features (forms, WhatsApp, ordering, payments, login, booking, CMS, etc.)
  const featureChecks: { title: string; regex: RegExp; summaryFn: (q: string) => string }[] = [
    {
      title: 'WhatsApp Integration',
      regex: /(?:whatsapp\s+(?:button|chat|link|integration|order(?:ing)?)\b(?:\s+dal\s+dena)?|click[- ]to[- ]whatsapp)/i,
      summaryFn: (q) => `Include WhatsApp interaction (${q}).`,
    },
    {
      title: 'Contact / Inquiry Form',
      regex: /\b(?:contact|inquiry|enquiry|lead|quote)\s+forms?(?:\s+(?:to|sending\s+to)\s+[a-z0-9\s._@-]{2,30})?/i,
      summaryFn: (q) => `Include form functionality: ${q}.`,
    },
    {
      title: 'No Online Ordering / Display Only',
      regex: /\b(?:no\s+(?:online\s+)?order(?:ing)?|no\s+payments?|no\s+login|display\s+only|static\s+(?:site|pages?)\s+only)\b/i,
      summaryFn: (q) => `Explicit scope boundary: ${q}.`,
    },
    {
      title: 'Online Ordering / E-commerce',
      regex: /\b(?:online\s+order(?:ing)?|shopping\s+cart|checkout\s+flow|add\s+to\s+cart|e-?commerce(?:\s+store)?)\b/i,
      summaryFn: (q) => `Requires ordering / commerce flow: ${q}.`,
    },
    {
      title: 'Payment Integration',
      regex: /\b(?:razorpay|stripe|paypal|upi\s+payments?|payment\s+gateway|online\s+payments?)\b/i,
      summaryFn: (q) => `Payment integration requested: ${q}.`,
    },
    {
      title: 'User Authentication / Login',
      regex: /\b(?:user\s+login|login\s+(?:and\s+signup|system|flow)?|sign[- ]?up|authentication|member\s+portal)\b/i,
      summaryFn: (q) => `Authentication required: ${q}.`,
    },
    {
      title: 'Booking / Calendar Flow',
      regex: /\b(?:calendar\s+booking|appointment\s+booking|slot\s+booking|booking\s+(?:system|flow|app|calendar))\b/i,
      summaryFn: (q) => `Booking workflow requested: ${q}.`,
    },
    {
      title: 'Admin Dashboard / CMS',
      regex: /\b(?:admin\s+(?:panel|dashboard)|cms|self[- ]editable|edit\s+(?:menu|content|posts)\s+myself)\b/i,
      summaryFn: (q) => `Admin / content management required: ${q}.`,
    },
    {
      title: 'Maps / Analytics / SEO',
      regex: /\b(?:google\s+maps?(?:\s+embed)?|google\s+analytics|basic\s+seo|seo\s+setup)\b/i,
      summaryFn: (q) => `Supporting feature requested: ${q}.`,
    },
  ];

  let featureSlotCovered = false;
  for (const fc of featureChecks) {
    const q = extractRegexSnippet(text, fc.regex);
    if (q) {
      // Avoid matching "no online ordering" twice as positive ordering
      if (
        fc.title === 'Online Ordering / E-commerce' &&
        /\bno\s+(?:online\s+)?order/i.test(text)
      ) {
        continue;
      }
      if (fc.title === 'User Authentication / Login' && /\bno\s+login\b/i.test(text)) {
        continue;
      }
      items.push({
        id: nextId('feat'),
        label: 'CONFIRMED',
        category: 'features',
        slotId: !featureSlotCovered ? 'core_features' : undefined,
        title: fc.title,
        summary: fc.summaryFn(q),
        quote: q,
        blocking: false,
        source: 'rule',
      });
      featureSlotCovered = true;
    }
  }

  // 4. Content & Media Supply (Photos, Text, Copy, Logo — EN + Hinglish)
  const photoSupplyRegex =
    /(?:i['’]?ll\s+(?:send|share|provide)\s+(?:the\s+)?(?:all\s+)?(?:photos?|images?|pictures?|assets?|logo|content|copy|text|menu\s+text)[^.!?\n]*|i\s+will\s+(?:send|share|provide)\s+(?:the\s+)?(?:all\s+)?(?:photos?|images?|logo|content|copy|text)[^.!?\n]*|we\s+(?:have|will\s+provide)\s+(?:the\s+)?(?:photos?|logo|copy|text|content)[^.!?\n]*|(?:photos?|images?|content|text|logo)\s+(?:main|hum|i)\s+(?:bhej|de)\s+(?:dunga|dungi|denge)[^.!?\n]*|client\s+(?:provides?|supplies?|will\s+send)\s+[^.!?\n]+)/i;
  const contentQuote = extractRegexSnippet(text, photoSupplyRegex);
  if (contentQuote) {
    const coversText = /\b(text|copy|content|write|menu\s+text|copywriting)\b/i.test(contentQuote);
    const coversPhotos = /\b(photos?|images?|pictures?|logo|assets?)\b/i.test(contentQuote);
    items.push({
      id: nextId('content'),
      label: 'CONFIRMED',
      category: 'content',
      // Only fully closes the content_supply slot if text/copy is covered (photos alone still leaves text copy open!)
      slotId: coversText ? 'content_supply' : undefined,
      title: coversText && coversPhotos
        ? 'Client Supplies Copy & Visuals'
        : coversText
          ? 'Client Supplies Written Copy'
          : 'Client Supplies Photos / Media (Text Copy Still Unconfirmed)',
      summary: coversText
        ? `Client confirmed content supply: "${contentQuote}".`
        : `Client confirmed supplying photos/assets ("${contentQuote}"), but who writes the page text is still unconfirmed.`,
      quote: contentQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // Also detect if builder is explicitly asked to write copy
  const builderWritesRegex =
    /\b(?:you\s+(?:can\s+)?write\s+(?:the\s+)?(?:copy|text|content)|need\s+copywriting\s+from\s+you|please\s+write\s+(?:the\s+)?(?:copy|text|content))\b/i;
  const builderWritesQuote = extractRegexSnippet(text, builderWritesRegex);
  if (builderWritesQuote) {
    items.push({
      id: nextId('copy'),
      label: 'CONFIRMED',
      category: 'content',
      slotId: 'content_supply',
      title: 'Builder Responsible for Copywriting',
      summary: `Copywriting explicitly assigned to builder ("${builderWritesQuote}").`,
      quote: builderWritesQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 5. Concrete Visual / Design References (brand colours, hex codes, Figma link, reference URLs)
  const designRefRegex =
    /(?:brand\s+(?:colors?|colours?|guidelines?|kit)[^.!?\n,;]*|#[0-9a-f]{3,6}\b[^.!?\n,;]*|figma\s+(?:file|link|design)[^.!?\n,;]*|reference\s+(?:site|link|url)s?\s*[:=-]?\s*[^\s,!?\n]+|like\s+(?:https?:\/\/)?[a-z0-9-]+\.[a-z]{2,}[^.!?\n,;]*|(?:minimal|editorial|dark|warm|playful)\s+(?:style|theme|palette|look)\s+(?:with|using)\s+[^.!?\n,;]+)/i;
  const designRefQuote = extractRegexSnippet(text, designRefRegex);
  if (designRefQuote) {
    items.push({
      id: nextId('design'),
      label: 'CONFIRMED',
      category: 'design',
      slotId: 'visual_direction',
      title: 'Visual Direction / Brand Reference',
      summary: `Concrete design input provided: "${designRefQuote}".`,
      quote: designRefQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 6. Concrete Timeline / Calendar Date
  if (scan.detectedDates.length > 0) {
    const dateQuote = scan.detectedDates[0];
    items.push({
      id: nextId('date'),
      label: 'CONFIRMED',
      category: 'timeline',
      slotId: 'target_date',
      title: 'Target Deadline Stated',
      summary: `Concrete timeline mentioned: "${dateQuote}".`,
      quote: dateQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 7. Concrete Budget & Revisions
  const revisionsQuote = extractRegexSnippet(
    text,
    /\b(?:\d+|one|two|three)\s+(?:rounds?\s+of\s+)?(?:revisions?|edits?|changes?|iterations?)\b/i
  );
  if (scan.detectedBudgets.length > 0) {
    const budgetQuote = scan.detectedBudgets[0];
    items.push({
      id: nextId('budget'),
      label: 'CONFIRMED',
      category: 'budget',
      slotId: 'budget_revisions',
      title: 'Budget Stated',
      summary: `Budget specified as "${budgetQuote}"${revisionsQuote ? ` with "${revisionsQuote}"` : ''}.`,
      quote: budgetQuote,
      blocking: false,
      source: 'rule',
    });
  }
  if (revisionsQuote) {
    items.push({
      id: nextId('rev'),
      label: 'CONFIRMED',
      category: 'budget',
      title: 'Revision Limit Stated',
      summary: `Revision scope explicitly mentioned: "${revisionsQuote}".`,
      quote: revisionsQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 8. Sign-off / Responsibilities
  const signoffRegex =
    /(?:(?:i|founder|owner|ceo|cto|manager|team\s+lead|[A-Z][a-z]+)\s+will\s+(?:approve|sign\s*off|review)(?:\s+within\s+[^.!?\n,;]+)?|final\s+(?:approval|sign[- ]?off)\s+(?:by|from)\s+[^.!?\n,;]+)/i;
  const signoffQuote = extractRegexSnippet(text, signoffRegex);
  if (signoffQuote) {
    items.push({
      id: nextId('signoff'),
      label: 'CONFIRMED',
      category: 'responsibilities',
      slotId: 'signoff_owner',
      title: 'Sign-off Owner Named',
      summary: `Final approval responsibility confirmed: "${signoffQuote}".`,
      quote: signoffQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 9. Domain, Hosting & Launch
  const hostingRegex =
    /(?:(?:already\s+)?(?:have|own)\s+(?:a\s+)?domain(?:\s+on\s+[a-z0-9.-]+)?|(?:host|deploy|hosting)\s+(?:on|via|with)\s+(?:vercel|netlify|cloudflare|aws|hostinger|godaddy|namecheap|cpanel|firebase|render|fly\.io|github\s+pages)[^.!?\n,;]*|(?:godaddy|namecheap|vercel|netlify|hostinger|cloudflare)\b[^.!?\n,;]*|need\s+domain\s+and\s+hosting)/i;
  const hostingQuote = extractRegexSnippet(text, hostingRegex);
  if (hostingQuote) {
    items.push({
      id: nextId('launch'),
      label: 'CONFIRMED',
      category: 'launch',
      slotId: 'domain_hosting',
      title: 'Domain / Hosting Plan Stated',
      summary: `Deployment / domain info provided: "${hostingQuote}".`,
      quote: hostingQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 10. Explicit Tech / Platform Constraints
  const constraintRegex =
    /\b(?:react|next\.?js|wordpress|shopify|webflow|wix|flutter|react\s+native|ios\s+and\s+android|android\s+only|mobile[- ]first|wcag|hindi\s+and\s+english|bilingual|figma)\b/i;
  const constraintQuote = extractRegexSnippet(text, constraintRegex);
  if (constraintQuote && pack !== 'design') {
    items.push({
      id: nextId('constraint'),
      label: 'CONFIRMED',
      category: 'constraints',
      title: 'Platform / Technical Preference',
      summary: `Client specified constraint or tool: "${constraintQuote}".`,
      quote: constraintQuote,
      blocking: false,
      source: 'rule',
    });
  }

  // 11. Flag all Vague / Foggy Phrases as UNCLEAR (English + Hinglish)
  const seenTerms = new Set<string>();
  for (const vm of scan.vagueMatches) {
    const key = `${vm.category}:${vm.matchedText.toLowerCase()}`;
    if (seenTerms.has(key)) continue;
    seenTerms.add(key);

    const lexEntry = VAGUE_LEXICON.find((e) => e.term === vm.term);
    // If a concrete date was already provided, reduce blocking on vague urgency; otherwise keep blocking per lexicon
    const alreadyHasDate = vm.category === 'timeline' && scan.detectedDates.length > 0;
    const alreadyHasBudget = vm.category === 'budget' && scan.detectedBudgets.length > 0;

    items.push({
      id: nextId('vague'),
      label: 'UNCLEAR',
      category: vm.category,
      title: `Foggy ${vm.lang === 'hinglish' ? 'Hinglish' : 'Scope'} Term: "${vm.matchedText}"`,
      summary: vm.whyFoggy,
      quote: vm.matchedText,
      vagueTerm: vm.term,
      blocking: alreadyHasDate || alreadyHasBudget ? false : (lexEntry?.blocking ?? false),
      source: 'rule',
    });
  }

  return items;
}
