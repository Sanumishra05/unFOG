import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  CheckSquare,
  Copy,
  Download,
  Edit3,
  FileText,
  FlaskConical,
  Languages,
  ListChecks,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  buildCollapseQuestions,
  compileBrief,
  exportBriefAsMarkdown,
  formatQuestionPack,
  type QuestionExportFormat,
  type QuestionTone,
} from '@/engine/compiler';
import {
  buildHallucinationTestCandidates,
  reviewBrief,
  reviewBriefDeterministic,
} from '@/engine/pipeline';
import { applyClientReply } from '@/engine/replyLoop';
import { SAMPLE_PRESETS } from '@/engine/samples';
import { loadDrafts, saveDraft } from '@/engine/storage';
import {
  CATEGORY_META,
  type BriefReview,
  type ProjectPack,
  type ReviewCategory,
  type ReviewLabel,
  type VerifiedReviewItem,
} from '@/engine/types';
import { computeGoHoldGate, findExactReceiptSpan } from '@/engine/verifier';
import { HighlightedRequest } from '@/components/studio/HighlightedRequest';
import { GateBadge, LabelBadge, SourceBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { StudioReviewSkeleton } from '@/components/ui/BrutalSkeleton';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

type StudioTab = 'findings' | 'brief' | 'questions' | 'reply' | 'audit';
type FindingFilter = 'ALL' | 'CONFIRMED' | 'UNCLEAR' | 'MISSING' | 'BLOCKING';

const PACKS: { id: ProjectPack; label: string }[] = [
  { id: 'website', label: 'Website' },
  { id: 'app', label: 'Web / Mobile App' },
  { id: 'design', label: 'Design / UI' },
  { id: 'content', label: 'Copy / Content' },
];

export function ReviewStudioPage() {
  const [searchParams] = useSearchParams();

  const [inputText, setInputText] = useState(SAMPLE_PRESETS[0].text);
  const [pack, setPack] = useState<ProjectPack>('website');
  const [piiMaskEnabled, setPiiMaskEnabled] = useState(true);
  const [preferAi, setPreferAi] = useState(true);
  const [activePresetId, setActivePresetId] = useState<string | null>(SAMPLE_PRESETS[0].id);

  const [review, setReview] = useState<BriefReview>(() =>
    reviewBriefDeterministic(SAMPLE_PRESETS[0].text, { pack: 'website', piiMaskEnabled: true })
  );
  const [isRunning, setIsRunning] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);

  const [activeTab, setActiveTab] = useState<StudioTab>('findings');
  const [findingFilter, setFindingFilter] = useState<FindingFilter>('ALL');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  // Inline editing state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editSummary, setEditSummary] = useState('');
  const [editLabel, setEditLabel] = useState<ReviewLabel>('CONFIRMED');
  const [editBlocking, setEditBlocking] = useState(false);

  // Add custom finding state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newCategory, setNewCategory] = useState<ReviewCategory>('constraints');
  const [newLabel, setNewLabel] = useState<ReviewLabel>('MISSING');
  const [newQuote, setNewQuote] = useState('');
  const [newBlocking, setNewBlocking] = useState(true);

  // Add custom checklist item state
  const [newChecklistText, setNewChecklistText] = useState('');

  // Inline edit brief line state
  const [editingBriefLineId, setEditingBriefLineId] = useState<string | null>(null);
  const [editBriefLineText, setEditBriefLineText] = useState('');

  // Question pack export controls
  const [qFormat, setQFormat] = useState<QuestionExportFormat>('whatsapp');
  const [qTone, setQTone] = useState<QuestionTone>('en');

  // Reply loop state
  const [replyInput, setReplyInput] = useState('');

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Load query param (?preset=... or ?draft=... or ?text=...)
  useEffect(() => {
    const draftId = searchParams.get('draft');
    const presetId = searchParams.get('preset');
    const rawQueryText = searchParams.get('text');

    if (draftId) {
      const found = loadDrafts().find((d) => d.id === draftId);
      if (found) {
        setReview(found);
        setInputText(found.scan.originalText);
        setPack(found.pack);
        setPiiMaskEnabled(found.piiMaskEnabled);
        setQTone(found.hinglishMode ? 'hinglish' : 'en');
        setActivePresetId(null);
        notify(`Loaded local draft "${found.title}" (v${found.version}).`);
        return;
      }
    }

    if (presetId) {
      const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
      if (preset) {
        setInputText(preset.text);
        setPack(preset.pack);
        setActivePresetId(preset.id);
        const res = reviewBriefDeterministic(preset.text, {
          pack: preset.pack,
          piiMaskEnabled: true,
        });
        setReview(res);
        setQTone(res.hinglishMode ? 'hinglish' : 'en');
        setReplyInput('');
        return;
      }
    }

    if (rawQueryText) {
      setInputText(rawQueryText);
      setActivePresetId(null);
      const res = reviewBriefDeterministic(rawQueryText, { pack: 'website', piiMaskEnabled: true });
      setReview(res);
      setQTone(res.hinglishMode ? 'hinglish' : 'en');
    }
  }, [searchParams]);

  const recomputeReview = (nextItems: VerifiedReviewItem[], nextTitle = review.title) => {
    const nextGate = computeGoHoldGate(nextItems);
    const nextBrief = compileBrief(nextTitle, review.version, nextItems, nextGate);
    const nextQuestions = buildCollapseQuestions(nextItems, review.pack);
    setReview((prev) => ({
      ...prev,
      title: nextTitle,
      updatedAt: new Date().toISOString(),
      items: nextItems,
      gate: nextGate,
      brief: nextBrief,
      questions: nextQuestions,
    }));
  };

  const runStagedSkeleton = async <T,>(work: () => Promise<T>, minStageMs = 115): Promise<T> => {
    setIsRunning(true);
    setLoadingStage(0);
    const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    try {
      await delay(minStageMs);
      setLoadingStage(1);
      const [result] = await Promise.all([work(), delay(minStageMs)]);
      setLoadingStage(2);
      await delay(minStageMs);
      setLoadingStage(3);
      await delay(minStageMs);
      return result;
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunReview = async (injectHallucinations = false) => {
    const trimmed = inputText.trim();
    if (trimmed.length < 4) {
      notify('Paste a client request first (at least a few words).');
      return;
    }

    const result = await runStagedSkeleton(() =>
      reviewBrief(trimmed, {
        pack,
        piiMaskEnabled,
        preferAi: injectHallucinations ? false : preferAi,
        extraCandidates: injectHallucinations ? buildHallucinationTestCandidates() : undefined,
      })
    );

    setReview(result);
    setQTone(result.hinglishMode ? 'hinglish' : 'en');
    setActiveItemId(null);
    setEditingItemId(null);
    if (injectHallucinations) {
      setActiveTab('audit');
      notify(
        'Injected 2 fabricated AI claims — Receipt Verifier caught and demoted both to MISSING!'
      );
    } else {
      setActiveTab('findings');
      notify(
        `Reviewed in ${result.processingMs}ms · Gate: ${result.gate.status}${
          result.scan.redactions.length > 0
            ? ` · ${result.scan.redactions.length} PII masked`
            : ''
        }`
      );
    }
  };

  const handleLoadPreset = async (presetId: string) => {
    const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setInputText(preset.text);
    setPack(preset.pack);
    setActivePresetId(preset.id);
    setReplyInput('');

    const result = await runStagedSkeleton(
      async () =>
        reviewBriefDeterministic(preset.text, {
          pack: preset.pack,
          piiMaskEnabled,
        }),
      90
    );

    setReview(result);
    setQTone(result.hinglishMode ? 'hinglish' : 'en');
    setActiveItemId(null);
    setEditingItemId(null);
    setActiveTab('findings');
    notify(`Loaded sample: ${preset.label}`);
  };

  const handleSaveDraft = () => {
    saveDraft(review);
    window.dispatchEvent(new Event('unfog-drafts-updated'));
    notify(`Saved "${review.title}" (v${review.version}) to browser localStorage.`);
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      notify(`Copied ${label} to clipboard.`);
      window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 2000);
    } catch {
      notify('Clipboard permission blocked — select and copy manually.');
    }
  };

  const handleDownloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded ${filename}.`);
  };

  const handleStartEdit = (item: VerifiedReviewItem) => {
    setEditingItemId(item.id);
    setEditSummary(item.summary);
    setEditLabel(item.label);
    setEditBlocking(item.blocking);
  };

  const handleCommitEdit = (item: VerifiedReviewItem) => {
    // Preserve core invariant: user cannot mark CONFIRMED unless there is a receipt or replyQuote
    const hasReceipt = Boolean(item.quote || item.replyQuote);
    if (editLabel === 'CONFIRMED' && !hasReceipt) {
      notify('NO RECEIPT, NO FACT: A Missing item needs a client reply or quote before confirming.');
      return;
    }
    const nextItems = review.items.map((i) =>
      i.id === item.id
        ? {
            ...i,
            summary: editSummary.trim() || i.summary,
            label: editLabel,
            blocking: editLabel === 'CONFIRMED' ? false : editBlocking,
            source: 'user' as const,
          }
        : i
    );
    recomputeReview(nextItems);
    setEditingItemId(null);
    notify(`Updated "${item.title}".`);
  };

  const handleDeleteItem = (itemId: string) => {
    const nextItems = review.items.filter((i) => i.id !== itemId);
    recomputeReview(nextItems);
    if (activeItemId === itemId) setActiveItemId(null);
    notify('Removed finding from review.');
  };

  const handleAddCustomItem = () => {
    if (!newTitle.trim() || !newSummary.trim()) {
      notify('Enter both a title and summary for the finding.');
      return;
    }

    let resolvedLabel = newLabel;
    let verifiedQuote: string | null = null;
    let span = null;
    let demoted = false;
    let demotionReason: string | undefined;

    if (newLabel === 'CONFIRMED' || newLabel === 'UNCLEAR') {
      span = findExactReceiptSpan(newQuote, review.scan.maskedText);
      if (!span) {
        resolvedLabel = 'MISSING';
        demoted = true;
        demotionReason = 'Quote not found in source text — Receipt Verifier kept it as MISSING.';
        notify('Receipt Verifier: quote not found in original request, so item was added as MISSING.');
      } else {
        verifiedQuote = review.scan.maskedText.slice(span.start, span.end);
      }
    }

    const custom: VerifiedReviewItem = {
      id: `user-${Date.now().toString(36)}`,
      label: resolvedLabel,
      category: newCategory,
      title: newTitle.trim(),
      summary: newSummary.trim(),
      quote: verifiedQuote,
      receiptSpan: span,
      vagueTerm: null,
      blocking: resolvedLabel === 'CONFIRMED' ? false : newBlocking,
      source: 'user',
      verified: true,
      demoted,
      demotionReason,
      originVersion: review.version,
    };

    recomputeReview([custom, ...review.items]);
    setNewTitle('');
    setNewSummary('');
    setNewQuote('');
    setShowAddForm(false);
    if (!demoted) notify(`Added "${custom.title}" (${custom.label}).`);
  };

  const handleToggleChecklist = (chkId: string) => {
    setReview((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        checklist: prev.brief.checklist.map((c) =>
          c.id === chkId ? { ...c, checked: !c.checked } : c
        ),
      },
    }));
  };

  const handleAddChecklistItem = () => {
    const clean = newChecklistText.trim();
    if (!clean) return;
    setReview((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      brief: {
        ...prev.brief,
        checklist: [
          ...prev.brief.checklist,
          {
            id: `chk-user-${Date.now().toString(36)}`,
            label: 'CONFIRMED',
            category: 'deliverables',
            text: clean,
            quote: null,
            checked: false,
            blocking: false,
          },
        ],
      },
    }));
    setNewChecklistText('');
    notify('Added checklist item.');
  };

  const handleCommitBriefLineEdit = (lineId: string) => {
    const clean = editBriefLineText.trim();
    if (!clean) return;
    const nextItems = review.items.map((item) =>
      item.id === lineId ? { ...item, summary: clean, source: 'user' as const } : item
    );
    recomputeReview(nextItems);
    setEditingBriefLineId(null);
    notify('Updated brief line.');
  };

  const handleToggleQuestion = (qId: string) => {
    setReview((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === qId ? { ...q, selected: !q.selected } : q)),
    }));
  };

  const handleApplyReply = () => {
    if (replyInput.trim().length < 2) {
      notify('Paste the client reply first (e.g., "1A, 2B, budget is Rs 18,000").');
      return;
    }
    const { updatedReview, diff } = applyClientReply(review, replyInput);
    setReview(updatedReview);
    setReplyInput('');
    notify(
      `Compiled Brief v${updatedReview.version}: ${diff.resolved.length} item${
        diff.resolved.length === 1 ? '' : 's'
      } collapsed to CONFIRMED · Gate is now ${updatedReview.gate.status}!`
    );
  };

  const filteredItems = useMemo(() => {
    return review.items.filter((i) => {
      if (findingFilter === 'ALL') return true;
      if (findingFilter === 'BLOCKING') return i.blocking && i.label !== 'CONFIRMED';
      return i.label === findingFilter;
    });
  }, [review.items, findingFilter]);

  const formattedQuestionText = useMemo(
    () => formatQuestionPack(review.questions, qFormat, qTone, review.title),
    [review.questions, qFormat, qTone, review.title]
  );

  const activePresetObj = SAMPLE_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Live Toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md bg-[#09090B] text-[#FACC15] font-mono text-xs font-bold px-4 py-3 brutal-border brutal-shadow flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-[#E0E5DA] shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-block font-mono text-xs font-bold uppercase bg-[#FACC15] text-[#09090B] px-2.5 py-0.5 border-2 border-[#32323B] mb-2">
            braket@unfog:~/studio
          </span>
          <h1 className="font-cinema font-black uppercase text-4xl sm:text-5xl tracking-tight leading-none">
            UnFOG Review Studio
          </h1>
          <p className="text-sm sm:text-base text-[#D4D4D8] mt-1">
            Paste one messy client message. Verify receipts. Compile a trustworthy brief and
            one-tap questions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <BrutalButton variant="white" size="sm" onClick={handleSaveDraft}>
            <Save className="w-3.5 h-3.5" />
            Save Local Draft
          </BrutalButton>
          <BrutalButton
            variant="pink"
            size="sm"
            onClick={() => handleRunReview(true)}
            title="Simulate 2 fabricated LLM claims to see Receipt Verifier catch and demote them"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Test Hallucination Guard
          </BrutalButton>
        </div>
      </div>

      {/* STAGE 1: PASTE & SCAN INPUT BOX */}
      <TerminalWindow
        title="~/1_paste.md — Paste Client Request (WhatsApp, DM, or Email)"
        tone="white"
        rightSlot={
          <span className="font-mono text-[10px] text-[#FACC15] font-bold">
            {piiMaskEnabled ? 'PII MASK: ON' : 'PII MASK: OFF'}
          </span>
        }
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        {/* Preset Quick-Loaders */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase text-[#A1A1AA] mr-1">
            Load Sample:
          </span>
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.id)}
              className={`font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#32323B] cursor-pointer transition-colors ${
                activePresetId === preset.id
                  ? 'bg-[#FACC15] text-[#09090B] brutal-shadow-sm'
                  : 'bg-[#0D0D0F] text-[#F5F5F0] hover:bg-[#141418] text-[#F5F7F0]'
              }`}
            >
              {preset.label}{' '}
              <span className="text-[10px] opacity-75">[{preset.badge}]</span>
            </button>
          ))}
        </div>

        <label htmlFor="client-request-input" className="sr-only">
          Client request message
        </label>
        <textarea
          id="client-request-input"
          rows={4}
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
            setActivePresetId(null);
          }}
          placeholder='Paste one messy WhatsApp, DM, or email message... e.g. "need a modern website for my bakery ASAP. Home, Menu, Contact pages. I will send the photos."'
          className="w-full p-3.5 bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] font-mono text-sm leading-relaxed focus:bg-[#141418] text-[#F5F7F0] focus:outline-none resize-y"
        />

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {/* Project Pack Selector */}
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="pack-select"
                className="font-mono text-[11px] font-bold uppercase text-[#D4D4D8]"
              >
                Pack:
              </label>
              <select
                id="pack-select"
                value={pack}
                onChange={(e) => setPack(e.target.value as ProjectPack)}
                className="font-mono text-xs font-bold bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-1.5 cursor-pointer"
              >
                {PACKS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* PII Mask Toggle */}
            <label className="inline-flex items-center gap-2 font-mono text-xs font-semibold cursor-pointer bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-2.5 py-1.5">
              <input
                type="checkbox"
                checked={piiMaskEnabled}
                onChange={(e) => setPiiMaskEnabled(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#FACC15]"
              />
              <ShieldCheck className="w-3.5 h-3.5" />
              Mask PII in browser
            </label>

            {/* AI / Offline Toggle */}
            <label className="inline-flex items-center gap-2 font-mono text-xs font-semibold cursor-pointer bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-2.5 py-1.5">
              <input
                type="checkbox"
                checked={preferAi}
                onChange={(e) => setPreferAi(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#FACC15]"
              />
              <Sparkles className="w-3.5 h-3.5" />
              Try Serverless LLM (fallback: Rules)
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#A1A1AA]">
              {inputText.trim().length} chars
            </span>
            <BrutalButton
              variant="yellow"
              size="md"
              onClick={() => handleRunReview(false)}
              disabled={isRunning}
            >
              {isRunning ? 'Verifying Receipts...' : 'UnFOG Review ->'}
            </BrutalButton>
          </div>
        </div>
      </TerminalWindow>

      {/* SHOW CINEMATIC STAGED SKELETON WHILE PIPELINE RUNS, ELSE LIVE WORKBENCH */}
      {isRunning ? (
        <StudioReviewSkeleton activeStage={loadingStage} />
      ) : (
        <>
      {/* 7-STEP PIPELINE PROGRESS BAR (Direct from Slide 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 font-mono text-[11px]">
        {[
          { step: '1 PASTE', done: true, onClick: undefined },
          { step: '2 SCAN', done: true, onClick: undefined },
          { step: '3 EXTRACT', done: true, onClick: undefined },
          { step: '4 VERIFY', done: true, onClick: () => setActiveTab('audit') },
          {
            step: '5 REVIEW',
            active: activeTab === 'findings',
            done: false,
            onClick: () => setActiveTab('findings'),
          },
          {
            step: '6 EDIT',
            active: activeTab === 'brief',
            done: false,
            onClick: () => setActiveTab('brief'),
          },
          {
            step: '7 SEND',
            active: activeTab === 'questions' || activeTab === 'reply',
            done: review.replyHistory.length > 0,
            onClick: () => setActiveTab('questions'),
          },
        ].map((s) => (
          <button
            key={s.step}
            type="button"
            onClick={s.onClick}
            disabled={!s.onClick}
            className={`px-2.5 py-1.5 border border-[#32323B] rounded-[3px] font-bold flex items-center justify-between gap-1 text-left ${
              s.active
                ? 'bg-[#FACC15] text-[#09090B] brutal-shadow-sm cursor-pointer'
                : s.done
                  ? 'bg-[#4ADE80] text-[#09090B] cursor-pointer disabled:cursor-default'
                  : 'bg-[#141418] text-[#E4E4E7] hover:bg-[#1E1E26] cursor-pointer'
            }`}
          >
            <span>{s.step}</span>
            <span>{s.done ? '✓' : s.active ? '●' : '→'}</span>
          </button>
        ))}
      </div>

      {/* GO / HOLD READINESS GATE BANNER (WITH ARCHITECTURAL HAZARD STRIPE) */}
      <div
        className={`brutal-border-thick brutal-shadow overflow-hidden ${
          review.gate.status === 'GO' ? 'bg-[#0D0D0F] text-[#F5F5F0]' : 'bg-[#141418] text-[#F5F7F0]'
        }`}
      >
        <div
          className={`h-2.5 border-b-2 border-[#32323B] ${
            review.gate.status === 'GO' ? 'hazard-stripe-go' : 'hazard-stripe-hold'
          }`}
        />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <GateBadge
              status={review.gate.status}
              blockingCount={review.gate.blockingCount}
              size="lg"
            />
            <span className="font-mono text-xs font-bold bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-1">
              BRIEF v{review.version}
            </span>
            <span className="font-mono text-[11px] font-semibold bg-[#09090B] text-[#E0E5DA] px-2.5 py-1 border-2 border-[#32323B]">
              {review.engineMode === 'hybrid-ai' ? 'HYBRID AI + VERIFIER' : 'RULES ENGINE (OFFLINE)'}
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#A1A1AA]">
              {review.processingMs}ms
            </span>
          </div>
          <p className="font-bold text-sm sm:text-base text-[#F5F5F0]">{review.gate.reason}</p>
        </div>

        {/* Live Counter Tiles */}
        <div className="grid grid-cols-3 gap-2.5 shrink-0 font-mono">
          <div className="bg-[#4ADE80] text-[#09090B] border-2 border-[#09090B] rounded-[3px] px-3 py-2 text-center min-w-[92px]">
            <div className="text-xl font-bold leading-none">{review.gate.confirmedCount}</div>
            <div className="text-[10px] font-bold uppercase mt-1">Confirmed</div>
          </div>
          <div className="bg-[#FACC15] text-[#09090B] border-2 border-[#09090B] rounded-[3px] px-3 py-2 text-center min-w-[92px]">
            <div className="text-xl font-bold leading-none">{review.gate.unclearCount}</div>
            <div className="text-[10px] font-bold uppercase mt-1">Unclear</div>
          </div>
          <div className="bg-[#FB7185] text-[#09090B] border-2 border-[#09090B] rounded-[3px] px-3 py-2 text-center min-w-[92px]">
            <div className="text-xl font-bold leading-none">{review.gate.missingCount}</div>
            <div className="text-[10px] font-bold uppercase mt-1">Missing</div>
          </div>
        </div>
        </div>
      </div>

      {/* SPLIT-SCREEN WORKBENCH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANE: Highlighted Original Request */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <HighlightedRequest
            review={review}
            activeItemId={activeItemId}
            onSelectItem={(id) => {
              setActiveItemId(id);
              setActiveTab('findings');
              setFindingFilter('ALL');
            }}
          />
        </div>

        {/* RIGHT PANE: 5-Tab Workspace */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tab Switcher */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Review Studio Views"
          >
            {(
              [
                {
                  id: 'findings',
                  label: `Findings (${review.items.length})`,
                  icon: ListChecks,
                  activeBg: 'bg-[#FACC15] text-[#09090B]',
                },
                {
                  id: 'brief',
                  label: `Brief v${review.version}`,
                  icon: FileText,
                  activeBg: 'bg-[#4ADE80] text-[#09090B]',
                },
                {
                  id: 'questions',
                  label: `Questions (${review.questions.length})`,
                  icon: MessageSquareQuote,
                  activeBg: 'bg-[#FACC15] text-[#09090B]',
                },
                {
                  id: 'reply',
                  label: `Reply Loop${review.replyHistory.length > 0 ? ` (${review.replyHistory.length})` : ''}`,
                  icon: RefreshCw,
                  activeBg: 'bg-[#FB7185] text-[#09090B]',
                },
                {
                  id: 'audit',
                  label: `Receipt Audit (${review.auditLog.length})`,
                  icon: ShieldCheck,
                  activeBg: 'bg-[#FACC15] text-[#09090B]',
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-3.5 py-2 border-2 border-[#32323B] cursor-pointer transition-all ${
                    isActive
                      ? `${tab.activeBg} brutal-shadow-sm -translate-y-0.5`
                      : 'bg-[#141418] text-[#F5F7F0] hover:bg-[#0D0D0F] text-[#F5F5F0]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: FINDINGS CARDS */}
          {activeTab === 'findings' ? (
            <div className="space-y-4">
              {/* Filters + Add Finding */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#141418] text-[#F5F7F0] brutal-border p-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['ALL', `All (${review.items.length})`],
                      ['CONFIRMED', `Confirmed (${review.gate.confirmedCount})`],
                      ['UNCLEAR', `Unclear (${review.gate.unclearCount})`],
                      ['MISSING', `Missing (${review.gate.missingCount})`],
                      ['BLOCKING', `Blocking (${review.gate.blockingCount})`],
                    ] as [FindingFilter, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFindingFilter(key)}
                      className={`font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#32323B] cursor-pointer ${
                        findingFilter === key ? 'bg-[#09090B] text-[#FACC15]' : 'bg-[#0D0D0F] text-[#F5F5F0]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <BrutalButton
                  variant="white"
                  size="sm"
                  onClick={() => setShowAddForm((p) => !p)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Finding
                </BrutalButton>
              </div>

              {/* Add Custom Finding Form */}
              {showAddForm ? (
                <TerminalWindow
                  title="~/add_manual_finding.json"
                  tone="cream"
                  bodyClassName="p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Title (e.g. Multilingual Hindi support)"
                      className="sm:col-span-2 bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 text-sm font-medium"
                    />
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as ReviewCategory)}
                      className="bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-2 font-mono text-xs font-bold"
                    >
                      {(Object.keys(CATEGORY_META) as ReviewCategory[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_META[cat].shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Summary (what is confirmed or still to be confirmed)"
                    className="w-full bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                    <select
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value as ReviewLabel)}
                      className="bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-2 font-mono text-xs font-bold"
                    >
                      <option value="MISSING">MISSING</option>
                      <option value="UNCLEAR">UNCLEAR (needs quote)</option>
                      <option value="CONFIRMED">CONFIRMED (needs exact quote)</option>
                    </select>
                    <input
                      type="text"
                      value={newQuote}
                      onChange={(e) => setNewQuote(e.target.value)}
                      placeholder="Exact quote from request (verified!)"
                      disabled={newLabel === 'MISSING'}
                      className="bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 font-mono text-xs disabled:opacity-50"
                    />
                    <label className="inline-flex items-center gap-2 font-mono text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={newBlocking}
                        onChange={(e) => setNewBlocking(e.target.checked)}
                        className="accent-[#1C1B16]"
                      />
                      Blocking decision
                    </label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <BrutalButton variant="white" size="sm" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </BrutalButton>
                    <BrutalButton variant="green" size="sm" onClick={handleAddCustomItem}>
                      Verify &amp; Add
                    </BrutalButton>
                  </div>
                </TerminalWindow>
              ) : null}

              {/* Cards List */}
              {filteredItems.length === 0 ? (
                <div className="brutal-border bg-[#141418] text-[#F5F7F0] p-8 text-center font-mono text-sm">
                  No findings match this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItems.map((item) => {
                    const isSelected = activeItemId === item.id;
                    const isEditing = editingItemId === item.id;
                    const leftStripe =
                      item.label === 'CONFIRMED'
                        ? 'border-l-[8px] border-l-[#4ADE80]'
                        : item.label === 'UNCLEAR'
                          ? 'border-l-[8px] border-l-[#FACC15]'
                          : 'border-l-[8px] border-l-[#FB7185]';

                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveItemId(item.id)}
                        className={`brutal-border bg-[#141418] text-[#F5F7F0] p-4 space-y-2.5 transition-all cursor-pointer ${leftStripe} ${
                          isSelected ? 'brutal-shadow ring-2 ring-[#FACC15]' : 'brutal-shadow-sm'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <LabelBadge label={item.label} />
                            <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#0D0D0F] text-[#F5F5F0] border border-[#32323B]">
                              {CATEGORY_META[item.category].shortLabel}
                            </span>
                            <SourceBadge source={item.source} />
                            {item.blocking && item.label !== 'CONFIRMED' ? (
                              <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#FB7185] text-[#09090B] rounded-[2px]">
                                BLOCKING
                              </span>
                            ) : null}
                            {item.demoted ? (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#09090B] text-[#FACC15] border border-[#FACC15] rounded-[2px]">
                                <AlertTriangle className="w-3 h-3" />
                                DEMOTED BY VERIFIER
                              </span>
                            ) : null}
                          </div>

                          <div
                            className="flex items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="p-1.5 bg-[#0D0D0F] text-[#E4E4E7] border border-[#32323B] rounded-[2px] hover:bg-[#FACC15] hover:text-[#09090B] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Remove ${item.title}`}
                              className="p-1.5 bg-[#0D0D0F] text-[#E4E4E7] border border-[#32323B] rounded-[2px] hover:bg-[#FB7185] hover:text-[#09090B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="font-display font-bold text-base sm:text-lg leading-snug">
                          {item.title}
                        </h3>

                        {isEditing ? (
                          <div
                            className="space-y-2.5 pt-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <textarea
                              rows={2}
                              value={editSummary}
                              onChange={(e) => setEditSummary(e.target.value)}
                              className="w-full p-2.5 bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] text-sm"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  value={editLabel}
                                  onChange={(e) => setEditLabel(e.target.value as ReviewLabel)}
                                  className="font-mono text-xs font-bold bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-2 py-1"
                                >
                                  <option value="CONFIRMED">CONFIRMED</option>
                                  <option value="UNCLEAR">UNCLEAR</option>
                                  <option value="MISSING">MISSING</option>
                                </select>
                                <label className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                                  <input
                                    type="checkbox"
                                    checked={editBlocking}
                                    onChange={(e) => setEditBlocking(e.target.checked)}
                                    disabled={editLabel === 'CONFIRMED'}
                                    className="accent-[#1C1B16]"
                                  />
                                  Blocking
                                </label>
                              </div>
                              <div className="flex gap-2">
                                <BrutalButton
                                  variant="white"
                                  size="sm"
                                  onClick={() => setEditingItemId(null)}
                                >
                                  Cancel
                                </BrutalButton>
                                <BrutalButton
                                  variant="green"
                                  size="sm"
                                  onClick={() => handleCommitEdit(item)}
                                >
                                  Save
                                </BrutalButton>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-[#E4E4E7] leading-relaxed">{item.summary}</p>
                        )}

                        {/* Receipt Quote Box */}
                        {item.quote ? (
                          <div className="bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-3 py-2 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
                            <span>
                              <strong className="uppercase">Receipt:</strong> &ldquo;{item.quote}
                              &rdquo;
                            </span>
                            {item.receiptSpan ? (
                              <span className="text-[10px] font-bold text-[#09090B] bg-[#4ADE80] text-[#09090B] px-1.5 py-0.5 border border-[#32323B]">
                                VERIFIED ✓
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        {item.replyQuote ? (
                          <div className="bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-3 py-2 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
                            <span>
                              <strong className="uppercase">Reply v{item.originVersion} Receipt:</strong>{' '}
                              &ldquo;{item.replyQuote}&rdquo;
                            </span>
                            <span className="text-[10px] font-bold bg-[#4ADE80] text-[#09090B] text-[#09090B] px-1.5 py-0.5 border border-[#32323B]">
                              COLLAPSED ✓
                            </span>
                          </div>
                        ) : null}

                        {item.demotionReason ? (
                          <p className="font-mono text-[11px] text-[#4ADE80] font-semibold">
                            ! {item.demotionReason}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          {/* TAB 2: COMPILED BRIEF & DELIVERABLES CHECKLIST */}
          {activeTab === 'brief' ? (
            <div className="space-y-5">
              <TerminalWindow
                title={`~/compiled_brief_v${review.version}.md — Compiled from Verified Items Only`}
                tone="white"
                rightSlot={
                  <span className="font-mono text-[10px] text-[#4ADE80] font-bold">
                    ZERO AI PROSE
                  </span>
                }
                bodyClassName="p-5 space-y-5"
              >
                {/* Editable Title + Export Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#32323B]">
                  <div className="flex-1">
                    <label
                      htmlFor="brief-title-input"
                      className="font-mono text-[10px] font-bold uppercase text-[#A1A1AA] block mb-1"
                    >
                      Project Brief Title (Editable)
                    </label>
                    <input
                      id="brief-title-input"
                      type="text"
                      value={review.title}
                      onChange={(e) => recomputeReview(review.items, e.target.value)}
                      className="w-full font-display font-bold text-xl sm:text-2xl bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-3 py-1.5"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <BrutalButton
                      variant="yellow"
                      size="sm"
                      onClick={() =>
                        handleCopy(exportBriefAsMarkdown(review), 'brief-md', 'Full Markdown Brief')
                      }
                    >
                      {copiedKey === 'brief-md' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Copy Brief
                    </BrutalButton>
                    <BrutalButton
                      variant="white"
                      size="sm"
                      onClick={() =>
                        handleDownloadFile(
                          exportBriefAsMarkdown(review),
                          `${review.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${review.version}.md`,
                          'text/markdown'
                        )
                      }
                    >
                      <Download className="w-3.5 h-3.5" />
                      .md
                    </BrutalButton>
                    <BrutalButton
                      variant="white"
                      size="sm"
                      onClick={() =>
                        handleDownloadFile(
                          JSON.stringify(review, null, 2),
                          `${review.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${review.version}.json`,
                          'application/json'
                        )
                      }
                    >
                      <Download className="w-3.5 h-3.5" />
                      .json
                    </BrutalButton>
                  </div>
                </div>

                {/* Compiled Sections */}
                <div className="space-y-4">
                  {review.brief.sections.map((section) => {
                    const sectionCopyText = [
                      `## ${section.heading} [${section.status}]`,
                      ...section.lines.map(
                        (l) =>
                          `- [${l.label}] ${l.text}${l.quote ? ` (receipt: "${l.quote}")` : ''}`
                      ),
                    ].join('\n');

                    return (
                      <div
                        key={section.id}
                        className="border-2 border-[#32323B] bg-[#0D0D0F] text-[#F5F5F0] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display font-bold text-base uppercase tracking-tight">
                            {section.heading}
                          </h3>
                          <div className="flex items-center gap-2">
                            <LabelBadge label={section.status} />
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(sectionCopyText, section.id, `${section.heading} section`)
                              }
                              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#141418] text-[#F5F5F0] border border-[#3F3F46] rounded-[2px] hover:bg-[#FACC15] hover:text-[#09090B] cursor-pointer"
                            >
                              {copiedKey === section.id ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              Copy
                            </button>
                          </div>
                        </div>

                        <ul className="space-y-2">
                          {section.lines.map((line) => {
                            const isLineEditing = editingBriefLineId === line.id;
                            return (
                              <li
                                key={line.id}
                                className="bg-[#141418] text-[#F5F7F0] border border-[#32323B] p-2.5 text-sm space-y-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5 flex-1">
                                    <span
                                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] ${
                                        line.label === 'CONFIRMED'
                                          ? 'bg-[#4ADE80] text-[#09090B]'
                                          : line.label === 'UNCLEAR'
                                            ? 'bg-[#FACC15] text-[#09090B]'
                                            : 'bg-[#FB7185] text-[#09090B]'
                                      }`}
                                    >
                                      {line.label}
                                    </span>
                                    {isLineEditing ? (
                                      <div className="flex flex-wrap items-center gap-1.5 w-full mt-1">
                                        <input
                                          type="text"
                                          value={editBriefLineText}
                                          onChange={(e) => setEditBriefLineText(e.target.value)}
                                          className="flex-1 min-w-[180px] bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] px-2 py-1 text-xs font-medium"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleCommitBriefLineEdit(line.id)}
                                          className="font-mono text-[10px] font-bold px-2 py-1 bg-[#4ADE80] text-[#09090B] text-[#09090B] border border-[#32323B] cursor-pointer"
                                        >
                                          Save
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingBriefLineId(null)}
                                          className="font-mono text-[10px] font-bold px-2 py-1 bg-[#141418] text-[#F5F7F0] border border-[#32323B] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <span className="font-medium">{line.text}</span>
                                    )}
                                  </div>
                                  {!isLineEditing ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingBriefLineId(line.id);
                                        setEditBriefLineText(line.text);
                                      }}
                                      aria-label="Edit brief line"
                                      className="p-1 bg-[#0D0D0F] text-[#E4E4E7] border border-[#32323B] rounded-[2px] hover:bg-[#FACC15] hover:text-[#09090B] cursor-pointer shrink-0"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                  ) : null}
                                </div>
                                {line.quote ? (
                                  <div className="font-mono text-[11px] text-[#A1A1AA] pl-1">
                                    receipt: &ldquo;{line.quote}&rdquo;
                                    {line.fromReply ? (
                                      <span className="ml-2 text-[#4ADE80] font-bold">
                                        (client reply)
                                      </span>
                                    ) : null}
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </TerminalWindow>

              {/* Interactive Deliverables Checklist */}
              <TerminalWindow
                title="~/deliverables_checklist.md"
                tone="green"
                rightSlot={
                  <button
                    type="button"
                    onClick={() => {
                      const text = review.brief.checklist
                        .map((c) => `- [${c.checked ? 'x' : ' '}] ${c.text}`)
                        .join('\n');
                      handleCopy(text, 'checklist', 'Deliverables Checklist');
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FACC15] text-[#09090B] rounded-[2px] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copy List
                  </button>
                }
                bodyClassName="p-5 space-y-2.5"
              >
                {review.brief.checklist.map((chk) => (
                  <button
                    key={chk.id}
                    type="button"
                    onClick={() => handleToggleChecklist(chk.id)}
                    className={`w-full text-left p-3 border-2 border-[#32323B] flex items-start gap-3 cursor-pointer transition-colors ${
                      chk.checked ? 'bg-[#0D0D0F] text-[#F5F5F0] opacity-75' : 'bg-[#141418] text-[#F5F7F0] hover:bg-[#0D0D0F] text-[#F5F5F0]'
                    }`}
                  >
                    {chk.checked ? (
                      <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-[#F5F5F0]" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0 mt-0.5 text-[#F5F5F0]" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-bold ${chk.checked ? 'line-through' : ''}`}
                      >
                        {chk.text}
                      </div>
                      {chk.quote ? (
                        <div className="font-mono text-[11px] text-[#A1A1AA] mt-0.5">
                          quote: &ldquo;{chk.quote}&rdquo;
                        </div>
                      ) : null}
                    </div>
                    {chk.blocking ? (
                      <span className="font-mono text-[10px] font-bold bg-[#FB7185] text-[#09090B] px-1.5 py-0.5 rounded-[2px] shrink-0">
                        BLOCKER
                      </span>
                    ) : null}
                  </button>
                ))}

                {/* Add custom checklist item */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddChecklistItem();
                  }}
                  className="pt-2 flex gap-2"
                >
                  <input
                    type="text"
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    placeholder="Add custom deliverable or verification step..."
                    className="flex-1 bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 text-xs font-mono"
                  />
                  <BrutalButton type="submit" variant="black" size="sm">
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </BrutalButton>
                </form>
              </TerminalWindow>
            </div>
          ) : null}

          {/* TAB 3: ONE-TAP COLLAPSE QUESTION PACK */}
          {activeTab === 'questions' ? (
            <div className="space-y-4">
              <TerminalWindow
                title="~/7_send_question_pack.md — Prioritised Blocking-First A/B/C Questions"
                tone="orange"
                bodyClassName="p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Format Switcher */}
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['whatsapp', 'WhatsApp Text'],
                        ['email', 'Email Draft'],
                        ['markdown', 'Markdown'],
                      ] as [QuestionExportFormat, string][]
                    ).map(([fmt, label]) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setQFormat(fmt)}
                        className={`font-mono text-xs font-bold px-3 py-1.5 border-2 border-[#32323B] cursor-pointer ${
                          qFormat === fmt ? 'bg-[#09090B] text-[#FACC15]' : 'bg-[#141418] text-[#F5F7F0]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Tone Switcher (EN / Hinglish) */}
                  <div className="flex items-center gap-1.5">
                    <Languages className="w-4 h-4" />
                    <button
                      type="button"
                      onClick={() => setQTone('en')}
                      className={`font-mono text-xs font-bold px-2.5 py-1 border-2 border-[#32323B] cursor-pointer ${
                        qTone === 'en' ? 'bg-[#FACC15] text-[#09090B]' : 'bg-[#141418] text-[#F5F7F0]'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setQTone('hinglish')}
                      className={`font-mono text-xs font-bold px-2.5 py-1 border-2 border-[#32323B] cursor-pointer ${
                        qTone === 'hinglish' ? 'bg-[#4ADE80] text-[#09090B] text-[#09090B]' : 'bg-[#141418] text-[#F5F7F0]'
                      }`}
                    >
                      Hinglish
                    </button>
                  </div>
                </div>

                {/* Live Ready-to-Send Preview */}
                <div className="bg-[#09090B] text-[#E0E5DA] border-2 border-[#32323B] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                  {formattedQuestionText}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs font-bold">
                    {review.questions.filter((q) => q.selected).length} of {review.questions.length}{' '}
                    questions included
                  </span>
                  <BrutalButton
                    variant="black"
                    size="md"
                    onClick={() =>
                      handleCopy(
                        formattedQuestionText,
                        'question-pack',
                        `${qFormat.toUpperCase()} Question Pack`
                      )
                    }
                  >
                    {copiedKey === 'question-pack' ? (
                      <Check className="w-4 h-4 text-[#4ADE80]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    Copy {qFormat === 'whatsapp' ? 'WhatsApp' : qFormat === 'email' ? 'Email' : 'Markdown'} Pack
                  </BrutalButton>
                </div>
              </TerminalWindow>

              {/* Individual Selectable Collapse Questions */}
              <div className="space-y-3">
                {review.questions.length === 0 ? (
                  <div className="brutal-border bg-[#4ADE80] text-[#09090B] text-[#09090B] p-5 font-mono text-sm font-bold">
                    Zero open questions remain — every decision has a verified receipt!
                  </div>
                ) : (
                  review.questions.map((q) => (
                    <div
                      key={q.id}
                      className={`brutal-border bg-[#141418] text-[#F5F7F0] p-4 space-y-2.5 ${
                        q.selected ? 'brutal-shadow-sm' : 'opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={q.selected}
                            onChange={() => handleToggleQuestion(q.id)}
                            className="mt-1 w-4 h-4 accent-[#1C1B16]"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className="font-mono text-xs font-bold bg-[#FACC15] text-[#09090B] px-1.5 py-0.5 border border-[#32323B]">
                                Q{q.number}
                              </span>
                              <span className="font-mono text-[10px] font-bold uppercase bg-[#0D0D0F] text-[#F5F5F0] px-1.5 py-0.5 border border-[#32323B]">
                                {CATEGORY_META[q.category].shortLabel}
                              </span>
                              {q.blocking ? (
                                <span className="font-mono text-[10px] font-bold uppercase bg-[#FB7185] text-[#09090B] px-1.5 py-0.5 rounded-[2px]">
                                  BLOCKING FIRST
                                </span>
                              ) : null}
                            </div>
                            <p className="font-display font-bold text-base">
                              {qTone === 'hinglish' ? q.promptHinglish : q.promptEn}
                            </p>
                          </div>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 pl-6">
                        {q.options.map((opt) => (
                          <div
                            key={opt.key}
                            className="font-mono text-xs bg-[#0D0D0F] text-[#F5F5F0] border border-[#32323B] px-2.5 py-1.5 flex items-baseline gap-2"
                          >
                            <span className="font-bold bg-[#09090B] text-[#FACC15] px-1.5 py-0.5 text-[10px]">
                              {opt.key}
                            </span>
                            <span>{opt.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {/* TAB 4: REPLY LOOP (v1 -> v2 + DIFF) */}
          {activeTab === 'reply' ? (
            <div className="space-y-5">
              <TerminalWindow
                title={`~/reply_loop.md — Paste Client Answers -> Compile Brief v${review.version + 1} + Diff`}
                tone="violet"
                bodyClassName="p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">
                    Paste the client&rsquo;s WhatsApp or email reply (option codes like{' '}
                    <span className="font-mono bg-[#141418] text-[#F5F7F0] px-1 border border-[#32323B]">
                      1A, 2B
                    </span>{' '}
                    or natural English / Hinglish answers):
                  </p>
                  {activePresetObj?.sampleReply ? (
                    <BrutalButton
                      variant="yellow"
                      size="sm"
                      onClick={() => setReplyInput(activePresetObj.sampleReply)}
                    >
                      Load Sample Client Reply
                    </BrutalButton>
                  ) : null}
                </div>

                <textarea
                  rows={4}
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  placeholder='Example: "1A - launch by 25 Jan. 2A - display only + WhatsApp button, no online ordering. 3A - I will send all menu text and photos. Budget is Rs 20,000 with 2 revisions. Already have a domain on GoDaddy, host on Vercel."'
                  className="w-full p-3.5 bg-[#141418] text-[#F5F7F0] border-2 border-[#32323B] font-mono text-xs sm:text-sm leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-semibold">
                    Every collapsed item stores the client&rsquo;s exact reply phrase as its new
                    verified receipt.
                  </span>
                  <BrutalButton variant="black" size="md" onClick={handleApplyReply}>
                    <RefreshCw className="w-4 h-4" />
                    Apply Reply -&gt; Brief v{review.version + 1}
                  </BrutalButton>
                </div>
              </TerminalWindow>

              {/* Reply History & Diff Viewer */}
              {review.replyHistory.length === 0 ? (
                <div className="brutal-border bg-[#141418] text-[#F5F7F0] p-6 space-y-2">
                  <h3 className="font-display font-bold text-lg">No client replies applied yet</h3>
                  <p className="text-sm text-[#A1A1AA]">
                    Copy the Collapse Question Pack, send it to your client, and paste their answer
                    above. UnFOG will collapse Missing/Unclear items into Confirmed receipts and
                    generate a v1 → v2 diff.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {review.replyHistory.map((diff) => (
                    <TerminalWindow
                      key={`${diff.fromVersion}-${diff.toVersion}-${diff.appliedAt}`}
                      title={`~/diff_v${diff.fromVersion}_to_v${diff.toVersion}.patch`}
                      tone="white"
                      rightSlot={
                        <span className="font-mono text-[10px] font-bold bg-[#4ADE80] text-[#09090B] text-[#09090B] px-2 py-0.5">
                          {diff.previousGate.status} -&gt; {diff.newGate.status}
                        </span>
                      }
                      bodyClassName="p-5 space-y-4"
                    >
                      <div className="bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] p-3 font-mono text-xs">
                        <div className="font-bold uppercase text-[10px] text-[#A1A1AA] mb-1">
                          Client Reply (Masked):
                        </div>
                        &ldquo;{diff.maskedReplyText}&rdquo;
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                        <div className="border border-[#FB7185]/60 rounded-[3px] p-3 bg-[#FB7185]/10 text-[#F5F5F0]">
                          <div className="text-[10px] uppercase font-bold text-[#FB7185]">
                            Before (v{diff.fromVersion})
                          </div>
                          <div className="font-bold mt-1">
                            {diff.previousGate.status} ({diff.previousGate.blockingCount} blocking ·{' '}
                            {diff.previousGate.confirmedCount} confirmed)
                          </div>
                        </div>
                        <div className="border border-[#4ADE80]/60 rounded-[3px] p-3 bg-[#4ADE80]/10 text-[#F5F5F0]">
                          <div className="text-[10px] uppercase font-bold text-[#4ADE80]">
                            After (v{diff.toVersion})
                          </div>
                          <div className="font-bold mt-1">
                            {diff.newGate.status} ({diff.newGate.blockingCount} blocking ·{' '}
                            {diff.newGate.confirmedCount} confirmed)
                          </div>
                        </div>
                      </div>

                      {diff.resolved.length > 0 ? (
                        <div className="space-y-2">
                          <div className="font-mono text-xs font-bold uppercase">
                            Collapsed Items ({diff.resolved.length}):
                          </div>
                          {diff.resolved.map((entry) => (
                            <div
                              key={entry.itemId}
                              className="border-2 border-[#32323B] bg-[#0D0D0F] text-[#F5F5F0]/50 p-3 space-y-1"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] font-bold line-through opacity-70 bg-[#FACC15] text-[#09090B] px-1.5 py-0.5 border border-[#32323B]">
                                  {entry.previousLabel}
                                </span>
                                <span className="font-mono text-xs font-bold">-&gt;</span>
                                <LabelBadge label={entry.newLabel} />
                                <span className="font-display font-bold text-sm">{entry.title}</span>
                                {entry.matchedQuestion ? (
                                  <span className="font-mono text-[10px] bg-[#FACC15] text-[#09090B] px-1.5 py-0.5 border border-[#32323B]">
                                    {entry.matchedQuestion}
                                  </span>
                                ) : null}
                              </div>
                              <div className="font-mono text-xs text-[#E4E4E7]">
                                + new receipt: &ldquo;{entry.replyQuote}&rdquo;
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="font-mono text-xs text-[#A1A1AA]">
                          No open items matched this reply text. Try referencing question numbers
                          (e.g. &ldquo;1A, 2B&rdquo;) or explicit dates/budgets/hosting details.
                        </p>
                      )}
                    </TerminalWindow>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* TAB 5: RECEIPT VERIFIER AUDIT LOG */}
          {activeTab === 'audit' ? (
            <TerminalWindow
              title="~/4_verify_audit.log — Deterministic Code Receipt Verifier"
              tone="white"
              rightSlot={
                <span className="font-mono text-[10px] font-bold bg-[#4ADE80] text-[#09090B] text-[#09090B] px-2 py-0.5">
                  0 UNSUPPORTED CONFIRMED
                </span>
              }
              bodyClassName="p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0D0D0F] text-[#F5F5F0] border-2 border-[#32323B] p-3.5">
                <div className="text-xs font-mono leading-relaxed max-w-md">
                  Every candidate item (AI or rule) is checked verbatim against the masked request
                  after case/whitespace normalization. Invented quotes are demoted automatically.
                </div>
                <BrutalButton
                  variant="pink"
                  size="sm"
                  onClick={() => handleRunReview(true)}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  Inject 2 Fake AI Claims
                </BrutalButton>
              </div>

              <div className="space-y-2.5">
                {review.auditLog.map((entry) => (
                  <div
                    key={entry.id}
                    className={`border rounded-[3px] p-3 font-mono text-xs space-y-1.5 ${
                      entry.demoted
                        ? 'bg-[#FB7185]/10 border-[#FB7185] text-[#F5F5F0]'
                        : 'bg-[#0D0D0F] border-[#2E2E36] text-[#F5F5F0]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold">{entry.title}</span>
                        <SourceBadge source={entry.source} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {entry.candidateLabel !== entry.finalLabel ? (
                          <>
                            <span className="line-through opacity-60">{entry.candidateLabel}</span>
                            <span>-&gt;</span>
                          </>
                        ) : null}
                        <LabelBadge label={entry.finalLabel} />
                      </div>
                    </div>

                    <div className="text-[11px] text-[#D4D4D8]">{entry.reason}</div>
                    {entry.quote ? (
                      <div className="text-[11px] bg-[#0D0D0F] text-[#F5F5F0] border border-[#32323B] px-2 py-1">
                        quote: &ldquo;{entry.quote}&rdquo;
                        {entry.span ? ` [chars ${entry.span.start}..${entry.span.end}]` : ''}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </TerminalWindow>
          ) : null}

          {/* Quick Bottom Action Strip */}
          <div className="brutal-border bg-[#0D0D0F] text-[#F5F5F0] p-3.5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <BookmarkCheck className="w-4 h-4" />
              Engine: {review.providerLabel}
            </span>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="underline font-bold cursor-pointer hover:text-[#F5F5F0]"
            >
              Save to Local Drafts Vault
            </button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
