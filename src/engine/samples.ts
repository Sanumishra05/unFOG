import type { ProjectPack } from './types';

export interface SampleRequestPreset {
  id: string;
  label: string;
  badge: string;
  pack: ProjectPack;
  sourceChannel: string;
  text: string;
  sampleReply: string;
  description: string;
}

export const SAMPLE_PRESETS: SampleRequestPreset[] = [
  {
    id: 'bakery-classic',
    label: 'Bakery Website (PPT Classic)',
    badge: 'HOLD · EN',
    pack: 'website',
    sourceChannel: 'WhatsApp DM',
    description: 'The exact bakery request from the Round 1 deck — shows Confirmed receipts, "modern"/"ASAP" fog flags, and Missing blockers.',
    text: "need a modern website for my bakery ASAP. Home, Menu, Contact pages. I'll send the photos.",
    sampleReply:
      '1A - launch by 18 Jan. 2A - display only + WhatsApp button, no online ordering. 3A - I will send all menu text and photos by Monday. Budget is Rs 18,000 with 2 revisions. I already have a domain on GoDaddy, host on Vercel. 6A minimal clean look. Only me for final sign-off.',
  },
  {
    id: 'hinglish-whatsapp',
    label: 'Hinglish Coaching Site',
    badge: 'HOLD · HINGLISH + PII',
    pack: 'website',
    sourceChannel: 'WhatsApp Chat',
    description: 'Real-world Hinglish freelance message with embedded phone number & email so you can see browser PII masking + Hinglish lexicon live.',
    text: 'bhai ek thoda modern website bana do coaching centre ke liye, jaldi chahiye. Home, Courses, Results aur Contact page rakhna, simple sa clean look aur WhatsApp button dal dena. Photos main bhej dunga. Call me on +91 98765 43210 or mail rohit.sharma@example.com, UPI rohit@okaxis.',
    sampleReply:
      '1B - 25 Jan tak live chahiye. 2B - contact form bhi dal dena. 3A - text aur photos dono main bhej dunga. Budget is ₹25,000 with 2 revisions. Domain Namecheap pe hai, Vercel pe deploy kar dena. Clean minimal look rakhna, only me will approve.',
  },
  {
    id: 'studio-app-handoff',
    label: 'Small Studio Booking App',
    badge: 'HOLD · APP PACK',
    pack: 'app',
    sourceChannel: 'Email Hand-off',
    description: 'Typical 2–10 person studio hand-off where intake left out deadline, budget, content owner, and hosting.',
    text: 'Client wants a simple booking app ASAP. Needs login, calendar booking, and admin dashboard. Make it look premium and fast. Contact Priya at priya@studio-demo.in or +91 91234 56789.',
    sampleReply:
      'Target launch is 2026-02-15. Budget is $1,800 with 2 revisions. Responsive web app hosted on Vercel. Client provides copy and brand kit #111111. Founder will sign off within 24 hours.',
  },
  {
    id: 'ready-to-go',
    label: 'Well-Scoped Brief (GO Gate)',
    badge: 'GO · VERIFIED',
    pack: 'website',
    sourceChannel: 'Client Email',
    description: 'A concrete request with verifiable receipts for pages, features, content, date, budget, revisions, hosting, and sign-off — passes GO immediately.',
    text: 'Build a React website for Craft Roast Coffee with Home, Menu, About, and Contact pages. Include a contact form and WhatsApp button, no online ordering. I will send all text, menu copy, and photos before kickoff. Use our brand colors #1C1917 and #D97706 (Figma link ready). Target launch by 28 Feb 2026. Budget is ₹35,000 with 2 revisions. Founder will approve final delivery. We already own a domain on Cloudflare and will host on Vercel.',
    sampleReply: '',
  },
];
