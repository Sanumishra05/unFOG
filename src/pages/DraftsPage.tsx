import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FolderOpen, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { clearAllDrafts, deleteDraft, loadDrafts } from '@/engine/storage';
import type { BriefReview } from '@/engine/types';
import { GateBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

export function DraftsPage() {
  const [drafts, setDrafts] = useState<BriefReview[]>(() => loadDrafts());
  const [query, setQuery] = useState('');
  const [gateFilter, setGateFilter] = useState<'ALL' | 'GO' | 'HOLD'>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const visibleDrafts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drafts.filter((d) => {
      if (gateFilter !== 'ALL' && d.gate.status !== gateFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) || d.scan.maskedText.toLowerCase().includes(q)
      );
    });
  }, [drafts, query, gateFilter]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex-1">
          <SectionHeader
            number="DB"
            path="braket@unfog:~/localStorage"
            lead="LOCAL DRAFTS"
            accentWord="vault"
            accentColor="yellow"
          />
          <p className="text-sm sm:text-base text-[#D4D4D8] mt-3 max-w-2xl">
            UnFOG uses zero accounts and zero server-side storage. Every brief you save stays
            exclusively in your browser&rsquo;s <code className="font-mono text-[#FACC15]">localStorage</code>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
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
                <BrutalButton variant="black" size="sm" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="w-3.5 h-3.5" />
                  Wipe Local Vault
                </BrutalButton>
              )}
            </>
          ) : null}
          <Link to="/app">
            <BrutalButton variant="yellow" size="sm">
              New Review
              <ArrowRight className="w-3.5 h-3.5" />
            </BrutalButton>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141418] border-2 border-[#2E2E36] rounded-[4px] p-3.5">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved drafts..."
            className="w-full pl-9 pr-3 py-2 bg-[#0D0D0F] text-[#F5F5F0] border border-[#3F3F46] rounded-[3px] font-mono text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['ALL', 'GO', 'HOLD'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setGateFilter(status)}
              className={`font-mono text-xs font-bold px-3 py-1.5 rounded-[3px] border cursor-pointer ${
                gateFilter === status
                  ? 'bg-[#FACC15] text-[#09090B] border-[#FACC15]'
                  : 'bg-[#0D0D0F] text-[#D4D4D8] border-[#3F3F46]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {visibleDrafts.length === 0 ? (
        <TerminalWindow title="~/vault_empty.log" tone="white" bodyClassName="p-10 text-center space-y-4">
          <FolderOpen className="w-10 h-10 mx-auto text-[#FACC15]" />
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl text-white">
              {drafts.length === 0 ? 'No local drafts saved yet' : 'No drafts match your filter'}
            </h2>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto">
              Open the Review Studio, paste a client message, and click{' '}
              <strong className="text-[#FACC15]">Save Local Draft</strong> to store it privately in
              this browser.
            </p>
          </div>
          <Link to="/app" className="inline-block">
            <BrutalButton variant="yellow" size="md">
              Go to Review Studio
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
          </Link>
        </TerminalWindow>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleDrafts.map((draft) => (
            <TerminalWindow
              key={draft.id}
              title={`~/drafts/${draft.id}.json`}
              tone="white"
              rightSlot={
                <span className="font-mono text-[10px] font-bold bg-[#FACC15] text-[#09090B] px-2 py-0.5 rounded-[2px]">
                  v{draft.version} · {draft.pack.toUpperCase()}
                </span>
              }
              bodyClassName="p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-xl text-white">{draft.title}</h3>
                  <GateBadge
                    status={draft.gate.status}
                    blockingCount={draft.gate.blockingCount}
                    size="sm"
                  />
                </div>
                <p className="font-mono text-xs bg-[#0D0D0F] text-[#E4E4E7] border border-[#2E2E36] rounded-[3px] p-3 line-clamp-3">
                  &ldquo;{draft.scan.maskedText}&rdquo;
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                  <span className="bg-[#4ADE80] text-[#09090B] px-2 py-0.5 rounded-[2px]">
                    {draft.gate.confirmedCount} CONFIRMED
                  </span>
                  <span className="bg-[#FACC15] text-[#09090B] px-2 py-0.5 rounded-[2px]">
                    {draft.gate.unclearCount} UNCLEAR
                  </span>
                  <span className="bg-[#FB7185] text-[#09090B] px-2 py-0.5 rounded-[2px]">
                    {draft.gate.missingCount} MISSING
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#2E2E36]">
                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  Updated {new Date(draft.updatedAt).toLocaleString()}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(draft.id)}
                    aria-label={`Delete ${draft.title}`}
                    className="p-2 bg-[#0D0D0F] text-[#FB7185] border border-[#3F3F46] rounded-[3px] hover:border-[#FB7185] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <Link to={`/app?draft=${encodeURIComponent(draft.id)}`}>
                    <BrutalButton variant="yellow" size="sm">
                      Open in Studio
                      <ArrowRight className="w-3.5 h-3.5" />
                    </BrutalButton>
                  </Link>
                </div>
              </div>
            </TerminalWindow>
          ))}
        </div>
      )}

      <div className="border border-[#2E2E36] rounded-[4px] bg-[#141418] p-4 flex items-center gap-3 font-mono text-xs text-[#D4D4D8]">
        <ShieldCheck className="w-5 h-5 shrink-0 text-[#FACC15]" />
        <span>
          Privacy note: Clearing your browser site data removes saved drafts. Use{' '}
          <strong className="text-white">Backup JSON</strong> anytime to export a copy locally.
        </span>
      </div>
    </div>
  );
}
