import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  Download,
  FilePlus2,
  Info,
  Search,
  Trash2,
} from 'lucide-react';
import { clearAllDrafts, deleteDraft, loadDrafts } from '@/engine/storage';
import type { BriefReview } from '@/engine/types';
import { GateBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';

type TimeFilter = 'ALL' | 'TODAY' | '7D' | '30D';

export function DraftsPage() {
  const [drafts, setDrafts] = useState<BriefReview[]>(() => loadDrafts());
  const [query, setQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const visibleDrafts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    return drafts.filter((d) => {
      if (timeFilter !== 'ALL') {
        const updatedMs = new Date(d.updatedAt).getTime();
        if (!Number.isNaN(updatedMs)) {
          const age = now - updatedMs;
          if (timeFilter === 'TODAY' && age > dayMs) return false;
          if (timeFilter === '7D' && age > 7 * dayMs) return false;
          if (timeFilter === '30D' && age > 30 * dayMs) return false;
        }
      }

      if (!q) return true;
      const dateStr = new Date(d.updatedAt).toLocaleDateString().toLowerCase();
      return (
        d.title.toLowerCase().includes(q) ||
        d.scan.maskedText.toLowerCase().includes(q) ||
        dateStr.includes(q)
      );
    });
  }, [drafts, query, timeFilter]);

  const handleDelete = (id: string) => {
    const next = deleteDraft(id);
    setDrafts(next);
    window.dispatchEvent(new Event('unfog-drafts-updated'));
  };

  const handleClearAll = () => {
    clearAllDrafts();
    setDrafts([]);
    setConfirmClear(false);
    window.dispatchEvent(new Event('unfog-drafts-updated'));
  };

  const handleExportAll = () => {
    const blob = new Blob([JSON.stringify(drafts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unfog-local-drafts-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const timeFilterButtons: { key: TimeFilter; label: string }[] = [
    { key: 'ALL', label: 'ALL' },
    { key: 'TODAY', label: 'TODAY' },
    { key: '7D', label: '7 DAYS' },
    { key: '30D', label: '30 DAYS' },
  ];

  return (
    <section className="relative flex-1 min-h-[calc(100vh-94px)] bg-[#0E0E10] overflow-x-hidden">
      {/* FIXED SUPPLIED BACKGROUND IMAGE (Moon + Alpine Mountains + Yellow Diagonal Beam) */}
      <div
        className="fixed inset-0 top-[94px] bg-cover bg-center bg-no-repeat pointer-events-none select-none z-0"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 top-[94px] pointer-events-none z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,14,16,0.16) 0%, rgba(14,14,16,0.22) 65%, rgba(14,14,16,0.68) 100%)',
        }}
        aria-hidden="true"
      />

      {/* MAIN POSTER CONTAINER */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-7 pt-4 pb-8">
        <div className="relative lg:min-h-[calc(100vh-138px)] px-2 sm:px-5 pt-2 flex flex-col justify-between gap-4">
          {/* Top-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Over Yellow Diagonal Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />

          {/* HEADER BLOCK — Exact 1:1 Reference Layout */}
          <div className="space-y-2.5">
            {/* Eyebrow */}
            <div className="pl-1 leading-[1.35]">
              <div className="font-mono text-[12px] sm:text-[13px] font-semibold uppercase tracking-wider">
                <span className="text-[#FFD400]">FIG. 05 //</span>{' '}
                <span className="text-[#FFFFFF]">LOCAL DRAFTS</span>
              </div>
              <div className="font-sans text-[13px] text-[#D8D8E0]">Your Private Brief Vault</div>
            </div>

            {/* DB Pink Tile + LOCAL DRAFTS + Yellow "vault" Block */}
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-0.5">
              <span className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-[#F49EB0] text-[#0B0B0B] rounded-[5px] border-2 border-[#0B0B0B] shadow-[4px_4px_0_#0B0B0B] font-cinema font-extrabold text-2xl sm:text-[1.75rem] leading-none select-none shrink-0">
                DB
              </span>

              <h1 className="flex flex-wrap items-center gap-3.5 sm:gap-4 select-none">
                <span
                  className="font-un inline-block -skew-x-[10deg] text-[2.5rem] sm:text-[3.5rem] lg:text-[4.1rem] leading-[0.92] tracking-[0.01em] text-[#FFFFFF]"
                  style={{
                    WebkitTextStroke: '1.8px #0B0B0B',
                    paintOrder: 'stroke fill',
                    textShadow: '5px 5px 0px #0B0B0B',
                  }}
                >
                  LOCAL DRAFTS
                </span>
                <span className="inline-block -skew-x-[10deg] bg-[#FFD400] px-4 sm:px-5 py-1 shadow-[6px_6px_0_#0B0B0B] border-[1.5px] border-[#0B0B0B]">
                  <span className="inline-block skew-x-[10deg] font-sans italic font-medium text-[1.95rem] sm:text-[2.6rem] lg:text-[3.0rem] leading-none tracking-[-0.02em] text-[#0B0B0B]">
                    vault
                  </span>
                </span>
              </h1>
            </div>

            {/* Subtitle + NEW REVIEW -> CTA */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-0.5">
              <p className="font-mono text-[12.5px] sm:text-[13.5px] text-[#ECECF0] leading-[1.55] max-w-[660px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                UnFOG stores zero accounts and saves brief versions locally in your browser.
                <br className="hidden sm:inline" /> Every draft stays private, offline, and under
                your control.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {drafts.length > 0 ? (
                  <>
                    <BrutalButton variant="white" size="sm" onClick={handleExportAll}>
                      <Download className="w-3.5 h-3.5" />
                      Backup JSON
                    </BrutalButton>
                    {confirmClear ? (
                      <BrutalButton variant="pink" size="sm" onClick={handleClearAll}>
                        Confirm Wipe All
                      </BrutalButton>
                    ) : (
                      <BrutalButton
                        variant="white"
                        size="sm"
                        onClick={() => setConfirmClear(true)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Wipe Vault
                      </BrutalButton>
                    )}
                  </>
                ) : null}

                <Link
                  to="/app"
                  className="inline-flex items-center justify-center gap-2.5 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-cinema font-bold text-[16px] uppercase tracking-[0.04em] px-6 py-2.5 rounded-[6px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                >
                  <FilePlus2 className="w-4 h-4 stroke-[2.3]" />
                  <span>NEW REVIEW</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>
              </div>
            </div>
          </div>

          {/* CREAM SEARCH BAR + TIME FILTER PILLS (ALL | TODAY | 7 DAYS | 30 DAYS) */}
          <div className="bg-[#F3EDE2] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[8px] shadow-[6px_6px_0_#0B0B0B] px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-3xl">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0B0B0B]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search drafts by title, content, or date..."
                aria-label="Search drafts by title, content, or date"
                className="w-full pl-10 pr-4 py-2 bg-[#FFFFFF] text-[#0B0B0B] placeholder:text-[#52525B] rounded-[5px] border-[1.5px] border-[#0B0B0B] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {timeFilterButtons.map((btn) => {
                const isActive = timeFilter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setTimeFilter(btn.key)}
                    className={`font-cinema font-bold text-[13.5px] uppercase tracking-[0.04em] px-4 py-1.5 rounded-[6px] cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#121214] text-[#FFD400] border-2 border-[#FFD400] ring-1 ring-[#0B0B0B]'
                        : 'bg-[#FFFFFF] hover:bg-[#FFD400]/30 text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MAIN VAULT TERMINAL WINDOW: ~/vault/local_drafts.db */}
          <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex-1 flex flex-col">
            <div className="bg-[#161619] px-4 py-2.5 border-b-2 border-[#0B0B0B] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#E45865]" />
                <span className="w-3 h-3 rounded-full bg-[#F2C94C]" />
                <span className="w-3 h-3 rounded-full bg-[#38D97A]" />
                <span className="font-mono text-xs sm:text-[13px] text-[#ECECEF] ml-2">
                  ~/vault/local_drafts.db
                </span>
              </div>
              {drafts.length > 0 ? (
                <span className="font-mono text-[11px] font-bold text-[#FFD400]">
                  {visibleDrafts.length} SAVED
                </span>
              ) : null}
            </div>

            {visibleDrafts.length === 0 ? (
              <div className="flex-1 py-9 sm:py-11 px-6 flex flex-col items-center justify-center text-center space-y-3.5">
                {/* Neo-Brutalist Yellow Folder Icon with Burst Rays */}
                <svg
                  width="64"
                  height="56"
                  viewBox="0 0 64 56"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  {/* 5 Burst Rays */}
                  <line x1="32" y1="2" x2="32" y2="8" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="18" y1="6" x2="21" y2="11" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="46" y1="6" x2="43" y2="11" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="10" y1="16" x2="15" y2="18" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="54" y1="16" x2="49" y2="18" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
                  {/* Folder Back */}
                  <path
                    d="M14 20C14 18.3431 15.3431 17 17 17H26L29.5 21H47C48.6569 21 50 22.3431 50 24V46C50 47.6569 48.6569 49 47 49H17C15.3431 49 14 47.6569 14 46V20Z"
                    fill="#FFD400"
                    stroke="#0B0B0B"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Open Front Flap */}
                  <path
                    d="M14 47L18.5 28H53L49.5 47C49.2 48.2 48.2 49 47 49H17C15.3 49 14 48 14 47Z"
                    fill="#FFE14D"
                    stroke="#0B0B0B"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="space-y-1.5">
                  <h2 className="font-display font-extrabold text-2xl sm:text-[1.75rem] text-[#0B0B0B] tracking-tight">
                    {drafts.length === 0
                      ? 'No local drafts saved yet.'
                      : 'No drafts match your filter.'}
                  </h2>
                  <p className="font-sans text-[13.5px] sm:text-[14px] text-[#27272A] max-w-xl mx-auto leading-relaxed">
                    Open the Review Studio, paste a client message, and click{' '}
                    <span className="inline-block bg-[#FFD400] text-[#0B0B0B] font-bold text-xs px-2 py-0.5 rounded-[4px] border-[1.5px] border-[#0B0B0B] mx-0.5">
                      Save Local Draft
                    </span>{' '}
                    to store it privately in this browser.
                  </p>
                </div>

                <div className="pt-1">
                  <Link
                    to="/app"
                    className="inline-flex items-center justify-center gap-2.5 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-cinema font-bold text-[17px] uppercase tracking-[0.04em] px-8 py-3 rounded-[6px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                  >
                    <span>GO TO REVIEW STUDIO</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleDrafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="bg-[#FFFFFF] text-[#0B0B0B] rounded-[8px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] p-4 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-bold text-lg">{draft.title}</h3>
                          <span className="font-mono text-[10px] font-bold bg-[#FFD400] text-[#0B0B0B] px-2 py-0.5 rounded-[3px] border border-[#0B0B0B]">
                            v{draft.version} &middot; {draft.pack.toUpperCase()}
                          </span>
                        </div>
                        <GateBadge
                          status={draft.gate.status}
                          blockingCount={draft.gate.blockingCount}
                          size="sm"
                        />
                      </div>

                      <p className="font-mono text-xs bg-[#F3EDE2] rounded-[5px] border border-[#0B0B0B] p-3 line-clamp-2">
                        &ldquo;{draft.scan.maskedText}&rdquo;
                      </p>

                      <div className="flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                        <span className="bg-[#3CD07A] text-[#0B0B0B] px-2 py-0.5 rounded-[3px] border border-[#0B0B0B]">
                          {draft.gate.confirmedCount} CONFIRMED
                        </span>
                        <span className="bg-[#FFD400] text-[#0B0B0B] px-2 py-0.5 rounded-[3px] border border-[#0B0B0B]">
                          {draft.gate.unclearCount} UNCLEAR
                        </span>
                        <span className="bg-[#F49EB0] text-[#0B0B0B] px-2 py-0.5 rounded-[3px] border border-[#0B0B0B]">
                          {draft.gate.missingCount} MISSING
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#0B0B0B]/20">
                      <span className="font-mono text-[11px] text-[#52525B]">
                        Updated {new Date(draft.updatedAt).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(draft.id)}
                          aria-label={`Delete ${draft.title}`}
                          className="p-2 bg-[#F3EDE2] rounded-[5px] border-[1.5px] border-[#0B0B0B] hover:bg-[#F49EB0] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          to={`/app?draft=${encodeURIComponent(draft.id)}`}
                          className="inline-flex items-center gap-1.5 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-cinema font-bold text-sm uppercase tracking-wider px-3.5 py-1.5 rounded-[5px] border-[1.5px] border-[#0B0B0B]"
                        >
                          <span>Open in Studio</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* BOTTOM CREAM PRIVACY & STORAGE BAR */}
          <div className="bg-[#F3EDE2] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[8px] shadow-[6px_6px_0_#0B0B0B] px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2.5">
              <Info className="w-4 h-4 shrink-0 text-[#0B0B0B]" />
              <span>
                Drafts are stored locally (browser storage) only. No account, no database, no
                upload.
              </span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <Database className="w-4 h-4 shrink-0 text-[#0B0B0B]" />
              <span>Storage: Browser (Local)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
