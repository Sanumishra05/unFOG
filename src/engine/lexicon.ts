import type { CollapseOption, ProjectPack, ReviewCategory } from './types';

export interface VagueWordEntry {
  term: string;
  pattern: RegExp;
  lang: 'en' | 'hinglish';
  category: ReviewCategory;
  blocking: boolean;
  whyFoggy: string;
  questionEn: string;
  questionHinglish: string;
  options: [CollapseOption, CollapseOption, CollapseOption];
}

export const VAGUE_LEXICON: VagueWordEntry[] = [
  // Hinglish phrases first (longer multi-word matches take priority)
  {
    term: 'thoda modern',
    pattern: /\bthoda\s+modern\b/gi,
    lang: 'hinglish',
    category: 'design',
    blocking: false,
    whyFoggy: '"thoda modern" has dozens of visual interpretations without reference examples.',
    questionEn: 'When you say "thoda modern", which visual direction fits best?',
    questionHinglish: '"Thoda modern" look ke liye kaunsa style sabse sahi rahega?',
    options: [
      { key: 'A', label: 'Minimal & clean (lots of whitespace, simple fonts)' },
      { key: 'B', label: 'Bold & colourful (high contrast, standout visuals)' },
      { key: 'C', label: 'Classic / warm (photo-led, familiar layout) — I will share 1–2 links' },
    ],
  },
  {
    term: 'simple sa',
    pattern: /\bsimple\s+sa\b/gi,
    lang: 'hinglish',
    category: 'features',
    blocking: true,
    whyFoggy: '"simple sa" hides whether you need static info pages or interactive flows.',
    questionEn: 'For "simple sa", what level of interactivity do you actually need?',
    questionHinglish: '"Simple sa" matlab kitna basic chahiye?',
    options: [
      { key: 'A', label: 'Static showcase + WhatsApp/call button only' },
      { key: 'B', label: 'Static pages + inquiry contact form' },
      { key: 'C', label: 'Admin panel so I can edit text/items myself' },
    ],
  },
  {
    term: 'achha sa',
    pattern: /\bac?chh?a\s+sa\b/gi,
    lang: 'hinglish',
    category: 'design',
    blocking: false,
    whyFoggy: '"achha sa" is subjective — needs 1–2 reference links or a style choice.',
    questionEn: 'What does "achha sa" look like to you? Pick a visual style:',
    questionHinglish: '"Achha sa" look ke liye kaunsa reference style pasand hai?',
    options: [
      { key: 'A', label: 'Clean & minimal (Apple / Notion style)' },
      { key: 'B', label: 'Vibrant & playful (local brand / café vibe)' },
      { key: 'C', label: 'Corporate & formal — I will share 2 example links' },
    ],
  },
  {
    term: 'jaldi chahiye',
    pattern: /\bjaldi\s+chahiye\b/gi,
    lang: 'hinglish',
    category: 'timeline',
    blocking: true,
    whyFoggy: '"jaldi chahiye" could mean tomorrow, this weekend, or in 2 weeks.',
    questionEn: 'You mentioned "jaldi chahiye" — what is your exact target launch date?',
    questionHinglish: '"Jaldi chahiye" ke liye exact launch date kya rakhni hai?',
    options: [
      { key: 'A', label: 'Urgent: within 3–5 days (limited to core pages)' },
      { key: 'B', label: 'Standard: 1–2 weeks from content handover' },
      { key: 'C', label: 'Flexible: 3–4 weeks (full polish + revisions)' },
    ],
  },
  {
    term: 'kam budget',
    pattern: /\bkam\s+budget\b/gi,
    lang: 'hinglish',
    category: 'budget',
    blocking: true,
    whyFoggy: '"kam budget" means very different numbers to different clients.',
    questionEn: 'What specific budget range works for "kam budget"?',
    questionHinglish: '"Kam budget" mein aapka exact comfortable budget range kya hai?',
    options: [
      { key: 'A', label: 'Starter tier (basic static pages, 1 revision)' },
      { key: 'B', label: 'Mid tier (custom design + forms, 2 revisions)' },
      { key: 'C', label: 'Share your exact ceiling so I can trim scope to fit' },
    ],
  },
  {
    term: 'jaldi',
    pattern: /\b(jaldi|fatafat|turant)\b/gi,
    lang: 'hinglish',
    category: 'timeline',
    blocking: true,
    whyFoggy: 'Urgency words like "jaldi" or "fatafat" do not specify a calendar date.',
    questionEn: 'You asked for it urgently ("jaldi") — what exact date do you need it live?',
    questionHinglish: 'Exact kis date tak project live chahiye?',
    options: [
      { key: 'A', label: 'Within 5 days (MVP scope only)' },
      { key: 'B', label: 'Within 2 weeks (standard scope)' },
      { key: 'C', label: 'Specific date — I will reply with the exact date' },
    ],
  },
  {
    term: 'sasta',
    pattern: /\b(sasta|zyada\s+mehenga\s+nahi|affordable|cheap|reasonable)\b/gi,
    lang: 'hinglish',
    category: 'budget',
    blocking: true,
    whyFoggy: 'Price adjectives do not define a spend ceiling or included revision count.',
    questionEn: 'What concrete budget range and revision count should we lock in?',
    questionHinglish: 'Budget range aur kitne revisions include rakhne hain?',
    options: [
      { key: 'A', label: 'Fixed small budget (template-based, 1 revision)' },
      { key: 'B', label: 'Mid budget (custom layout, 2 revisions)' },
      { key: 'C', label: 'Reply with your exact number so scope matches it' },
    ],
  },
  {
    term: 'premium',
    pattern: /\b(premium|luxury|high[- ]end|classy|sleek)\b/gi,
    lang: 'en',
    category: 'design',
    blocking: false,
    whyFoggy: '"premium" could mean dark editorial, luxury serif, or ultra-minimal typography.',
    questionEn: 'What does "premium" look like for your brand? Pick a direction:',
    questionHinglish: '"Premium" look ke liye kaunsa design style best rahega?',
    options: [
      { key: 'A', label: 'Minimalist luxury (clean typography, neutral palette)' },
      { key: 'B', label: 'Dark & high-contrast editorial' },
      { key: 'C', label: 'I will share 1–2 websites whose look I want to match' },
    ],
  },
  {
    term: 'modern',
    pattern: /\b(modern|fresh|contemporary|trendy|updated)\b/gi,
    lang: 'en',
    category: 'design',
    blocking: false,
    whyFoggy: '"modern" is subjective — client and builder often picture totally different layouts.',
    questionEn: 'When you say "modern", which style direction matches what you have in mind?',
    questionHinglish: '"Modern" design ka matlab aapke hisaab se kya hai?',
    options: [
      { key: 'A', label: 'Clean & minimal (plenty of whitespace, crisp type)' },
      { key: 'B', label: 'Bold & graphic (strong colours, sharp borders)' },
      { key: 'C', label: 'Photo-rich & warm — I will send 1–2 reference links' },
    ],
  },
  {
    term: 'ASAP',
    pattern: /\b(asap|a\.s\.a\.p\.?|quickly|urgent|urgently|fast|soon|right\s+away)\b/gi,
    lang: 'en',
    category: 'timeline',
    blocking: true,
    whyFoggy: '"ASAP" / "quickly" has no calendar date — causes surprise deadline clashes.',
    questionEn: 'You wrote "ASAP" / "quickly" — what exact target date do you need this live?',
    questionHinglish: 'Aapne urgent/ASAP bola — exact kis date tak delivery chahiye?',
    options: [
      { key: 'A', label: 'Within 1 week (core scope only, fast feedback)' },
      { key: 'B', label: 'Within 2–3 weeks (full scope + 2 review rounds)' },
      { key: 'C', label: 'Specific hard date (reply with date & event)' },
    ],
  },
  {
    term: 'simple',
    pattern: /\b(simple|basic|clean|minimal|lightweight|normal\s+sa)\b/gi,
    lang: 'en',
    category: 'features',
    blocking: true,
    whyFoggy: '"simple" / "basic" hides whether logins, databases, or self-editing are expected.',
    questionEn: 'When you say "simple" / "basic", which functionality level do you need?',
    questionHinglish: '"Simple" mein kaunse features chahiye?',
    options: [
      { key: 'A', label: 'Information-only site + click-to-call / WhatsApp link' },
      { key: 'B', label: 'Information pages + contact / booking inquiry form' },
      { key: 'C', label: 'Dynamic features (CMS / login / online orders)' },
    ],
  },
  {
    term: 'wagera / etc',
    pattern: /\b(etc\.?|wagera|wagerah|vagera|and\s+more|and\s+all|stuff\s+like\s+that|baki\s+dekh\s+lena|apne\s+hisaab\s+se)\b/gi,
    lang: 'hinglish',
    category: 'deliverables',
    blocking: true,
    whyFoggy: 'Open-ended tails ("etc", "wagera", "apne hisaab se") leave scope unbounded.',
    questionEn: 'Your message mentions open-ended items ("etc" / "wagera") — should we freeze the exact list?',
    questionHinglish: '"Wagera / etc" mein aur koi specific page ya feature add karna hai?',
    options: [
      { key: 'A', label: 'Only the items explicitly named so far' },
      { key: 'B', label: 'Add 1–2 extra items (I will list them in this reply)' },
      { key: 'C', label: 'Keep extras for Phase 2 after initial launch' },
    ],
  },
  {
    term: 'good / nice / mast',
    pattern: /\b(nice|good[- ]looking|attractive|eye[- ]catching|cool|mast|badiya|badhiya|professional)\b/gi,
    lang: 'en',
    category: 'design',
    blocking: false,
    whyFoggy: 'Quality adjectives do not tell the builder colours, fonts, or layout preferences.',
    questionEn: 'Do you have brand colours, a logo, or 1–2 sites you like the feel of?',
    questionHinglish: 'Kya aapke paas logo/brand colours ya 1–2 pasandida website links hain?',
    options: [
      { key: 'A', label: 'Yes — I will send logo + brand colours' },
      { key: 'B', label: 'No brand kit yet — propose 1 clean palette for me' },
      { key: 'C', label: 'Match the vibe of a reference site I will paste' },
    ],
  },
];

export const HINGLISH_MARKERS = [
  /\bbhai\b/i,
  /\byaar\b/i,
  /\bsir\b/i,
  /\bbana\s+do\b/i,
  /\bkar\s+do\b/i,
  /\bkarwa\s+do\b/i,
  /\bchahiye\b/i,
  /\bjaldi\b/i,
  /\bthoda\b/i,
  /\bsimple\s+sa\b/i,
  /\bac?chh?a\s+sa\b/i,
  /\bwagera\b/i,
  /\bke\s+liye\b/i,
  /\bmain\s+bhej\b/i,
  /\bbhej\s+dunga\b/i,
  /\bdal\s+dena\b/i,
  /\brakhna\b/i,
  /\bho\s+jayega\b/i,
  /\bkitna\s+lagega\b/i,
  /\bkal\s+tak\b/i,
  /\bparso\b/i,
  /\bsasta\b/i,
  /\bkam\s+budget\b/i,
  /\bmast\b/i,
  /\bbadiya\b/i,
  /\bbadhiya\b/i,
  /\bhisaab\b/i,
  /\baur\b/i,
];

export interface DecisionSlot {
  slotId: string;
  category: ReviewCategory;
  title: string;
  blocking: boolean;
  missingSummary: string;
  questionEn: string;
  questionHinglish: string;
  options: [CollapseOption, CollapseOption, CollapseOption];
}

const WEBSITE_DECISION_SLOTS: DecisionSlot[] = [
  {
    slotId: 'pages_scope',
    category: 'deliverables',
    title: 'Exact Pages & Deliverables',
    blocking: true,
    missingSummary: 'Exact page list and deliverable count are not stated — To be confirmed.',
    questionEn: 'Which exact pages do we need to build for launch?',
    questionHinglish: 'Launch ke liye exact kaunse pages banane hain?',
    options: [
      { key: 'A', label: 'Single landing page (all key info on one scrollable page)' },
      { key: 'B', label: '3–5 core pages (e.g., Home, About/Menu, Services, Contact)' },
      { key: 'C', label: 'Custom list — I will list the exact page names' },
    ],
  },
  {
    slotId: 'core_features',
    category: 'features',
    title: 'Interactive Features (Forms, Ordering, Login)',
    blocking: true,
    missingSummary: 'Interactive features (contact form, online ordering, payments, login) are not specified — To be confirmed.',
    questionEn: 'Which interactive features do you need beyond displaying info?',
    questionHinglish: 'Info pages ke alawa kaunse features chahiye (form, ordering, login)?',
    options: [
      { key: 'A', label: 'Display only + click-to-WhatsApp / phone link (no backend)' },
      { key: 'B', label: 'Contact / inquiry form sent to email or WhatsApp' },
      { key: 'C', label: 'Online ordering, bookings, payments, or user accounts' },
    ],
  },
  {
    slotId: 'content_supply',
    category: 'content',
    title: 'Copywriting, Photos & Brand Assets',
    blocking: true,
    missingSummary: 'Who writes the text copy and supplies photos/logo is not confirmed — To be confirmed.',
    questionEn: 'Who will provide the written text, photos, and logo?',
    questionHinglish: 'Website ka text, photos aur logo kaun provide karega?',
    options: [
      { key: 'A', label: 'I (client) will send all final text, photos, and logo before build' },
      { key: 'B', label: 'I will send photos/logo; builder drafts short copy for my approval' },
      { key: 'C', label: 'Need help with both copywriting and sourcing visuals (extra scope)' },
    ],
  },
  {
    slotId: 'visual_direction',
    category: 'design',
    title: 'Visual Style & Reference Links',
    blocking: false,
    missingSummary: 'No visual references, colours, or brand guidelines provided — To be confirmed.',
    questionEn: 'Do you have brand colours or 1–2 reference sites whose style you like?',
    questionHinglish: 'Kya aapke paas brand colours ya 1–2 reference website links hain?',
    options: [
      { key: 'A', label: 'Yes — I will share 1–2 reference links and colours' },
      { key: 'B', label: 'No kit yet — pick a clean, readable palette for me to approve' },
      { key: 'C', label: 'Match my existing social media / print branding' },
    ],
  },
  {
    slotId: 'target_date',
    category: 'timeline',
    title: 'Exact Target Launch Date',
    blocking: true,
    missingSummary: 'No concrete calendar deadline or milestone date stated — To be confirmed.',
    questionEn: 'What is your exact target launch date (once content is received)?',
    questionHinglish: 'Content milne ke baad exact kis date tak site live chahiye?',
    options: [
      { key: 'A', label: 'Within 7 days (fast MVP launch)' },
      { key: 'B', label: 'Within 2–3 weeks (standard build + review)' },
      { key: 'C', label: 'Specific fixed date — I will reply with the calendar date' },
    ],
  },
  {
    slotId: 'budget_revisions',
    category: 'budget',
    title: 'Budget Ceiling & Revision Rounds',
    blocking: true,
    missingSummary: 'Budget range and included revision rounds are missing — To be confirmed.',
    questionEn: 'What budget range are you targeting, and are 2 revision rounds fine?',
    questionHinglish: 'Aapka budget range kya hai, aur kya 2 revision rounds theek rahenge?',
    options: [
      { key: 'A', label: 'Starter budget with 1 round of revisions' },
      { key: 'B', label: 'Standard budget with 2 rounds of revisions' },
      { key: 'C', label: 'I will reply with my exact budget cap to match scope' },
    ],
  },
  {
    slotId: 'signoff_owner',
    category: 'responsibilities',
    title: 'Final Sign-off & "Done" Criteria',
    blocking: false,
    missingSummary: 'Decision-maker for final approval and sign-off criteria are unstated — To be confirmed.',
    questionEn: 'Who gives final sign-off so we know when the project is officially done?',
    questionHinglish: 'Final approval / sign-off kaun dega jab site ready hogi?',
    options: [
      { key: 'A', label: 'Only me — I can approve within 24–48 hours' },
      { key: 'B', label: 'Co-founder / team stakeholder also reviews before launch' },
      { key: 'C', label: 'Approve in 2 checkpoints: design preview, then final live link' },
    ],
  },
  {
    slotId: 'domain_hosting',
    category: 'launch',
    title: 'Domain, Hosting & Launch Ownership',
    blocking: true,
    missingSummary: 'Domain ownership, hosting platform, and deployment access are missing — To be confirmed.',
    questionEn: 'Do you already own a domain name and hosting, or should we set them up?',
    questionHinglish: 'Kya aapke paas domain aur hosting pehle se hai, ya naya setup karna hai?',
    options: [
      { key: 'A', label: 'I already own a domain; deploy on free static hosting (Vercel/Netlify)' },
      { key: 'B', label: 'I need help buying a domain and connecting hosting (billed to client)' },
      { key: 'C', label: 'Deploy to my existing hosting/server (I will share access)' },
    ],
  },
];

const APP_EXTRA_OVERRIDES: Partial<Record<string, Partial<DecisionSlot>>> = {
  pages_scope: {
    title: 'Screens, Platforms & User Flows',
    missingSummary: 'Target platform (Web / iOS / Android) and exact screens are not stated — To be confirmed.',
    questionEn: 'Which platforms and core screens must be in v1?',
    questionHinglish: 'v1 mein kaunsa platform (Web/Android/iOS) aur kaunse screens chahiye?',
    options: [
      { key: 'A', label: 'Responsive web app (works in mobile + desktop browser)' },
      { key: 'B', label: 'Mobile app (Android first, or cross-platform)' },
      { key: 'C', label: 'Web dashboard + customer-facing mobile view' },
    ],
  },
  domain_hosting: {
    title: 'Hosting, Backend & Store Publishing',
    missingSummary: 'Backend hosting, database ownership, or app store accounts are unstated — To be confirmed.',
    questionEn: 'Where should the app be hosted or published?',
    questionHinglish: 'App kahan host ya publish hoga (Web / Play Store / App Store)?',
    options: [
      { key: 'A', label: 'Web deployment on Vercel/cloud under client account' },
      { key: 'B', label: 'Google Play / Apple App Store (client owns developer accounts)' },
      { key: 'C', label: 'Internal staging link only for now' },
    ],
  },
};

const DESIGN_EXTRA_OVERRIDES: Partial<Record<string, Partial<DecisionSlot>>> = {
  pages_scope: {
    title: 'Design Deliverables & Screen Count',
    missingSummary: 'Exact deliverable count (screens, formats, breakpoints) is not stated — To be confirmed.',
    questionEn: 'What exact design deliverables do you need?',
    questionHinglish: 'Design mein exact kitne screens ya assets chahiye?',
    options: [
      { key: 'A', label: 'Desktop + mobile Figma layouts for core pages' },
      { key: 'B', label: 'Logo + brand identity kit (colours, typography, templates)' },
      { key: 'C', label: 'Clickable Figma prototype + developer handoff specs' },
    ],
  },
  domain_hosting: {
    title: 'Source File Handoff Format',
    blocking: false,
    missingSummary: 'Final export and source file format (Figma, SVG, PNG, PDF) is not stated — To be confirmed.',
    questionEn: 'Which file formats do you need on final handoff?',
    questionHinglish: 'Final handoff mein kaunse file formats chahiye?',
    options: [
      { key: 'A', label: 'Editable Figma link + exported SVG/PNG assets' },
      { key: 'B', label: 'Print-ready PDF + vector source files' },
      { key: 'C', label: 'Social-ready PNGs + editable Canva/Figma templates' },
    ],
  },
};

const CONTENT_EXTRA_OVERRIDES: Partial<Record<string, Partial<DecisionSlot>>> = {
  pages_scope: {
    title: 'Content Pieces, Word Count & Format',
    missingSummary: 'Number of pieces, target length, and deliverable format are missing — To be confirmed.',
    questionEn: 'How many pieces and what approximate length do you need?',
    questionHinglish: 'Kitne content pieces aur kitni length chahiye?',
    options: [
      { key: 'A', label: 'Website copy for 3–5 core pages' },
      { key: 'B', label: 'Fixed batch of posts / articles (reply with exact count)' },
      { key: 'C', label: 'Script + captions pack — I will share the outline' },
    ],
  },
  domain_hosting: {
    title: 'Publishing & Delivery Format',
    blocking: false,
    missingSummary: 'How content should be delivered or published (Docs, Notion, CMS upload) is missing — To be confirmed.',
    questionEn: 'How should the final content be delivered?',
    questionHinglish: 'Final content kis format mein deliver karna hai?',
    options: [
      { key: 'A', label: 'Google Doc / Markdown files ready for review' },
      { key: 'B', label: 'Uploaded directly into CMS / Notion' },
      { key: 'C', label: 'Google Doc + SEO meta titles & descriptions' },
    ],
  },
};

export function getDecisionChecklist(pack: ProjectPack): DecisionSlot[] {
  const overrides =
    pack === 'app'
      ? APP_EXTRA_OVERRIDES
      : pack === 'design'
        ? DESIGN_EXTRA_OVERRIDES
        : pack === 'content'
          ? CONTENT_EXTRA_OVERRIDES
          : {};

  return WEBSITE_DECISION_SLOTS.map((slot) => ({
    ...slot,
    ...(overrides[slot.slotId] ?? {}),
  }));
}
