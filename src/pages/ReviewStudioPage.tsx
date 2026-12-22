import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  Download,
  Edit3,
  FileText,
  FlaskConical,
  Languages,
  ListChecks,
  MessageSquareMore,
  Plus,
  RefreshCw,
  RotateCw,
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
import { LabelBadge, SourceBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { StudioReviewSkeleton } from '@/components/ui/BrutalSkeleton';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

type PrimaryTab = 'brief_v1' | 'brief_v2' | 'questions' | 'reply';
type BriefSubView = 'compiled' | 'findings' | 'audit';
type FindingFilter = 'ALL' | 'CONFIRMED' | 'UNCLEAR' | 'MISSING' | 'BLOCKING';

const PACKS: { id: ProjectPack; label: string }[] = [
  { id: 'website', label: 'Website' },
  { id: 'app', label: 'Web / Mobile App' },
  { id: 'design', label: 'Design / UI' },
  { id: 'content', label: 'Copy / Content' },
];

const SOURCE_BUTTONS: { presetId: string; displayLabel: string }[] = [
  { presetId: 'bakery-classic', displayLabel: 'Bakery Website (DM)' },
  { presetId: 'ready-to-go', displayLabel: 'English (Default)' },
  { presetId: 'hinglish-whatsapp', displayLabel: 'Hinglish (Auto)' },
  { presetId: 'studio-app-handoff', displayLabel: 'Multi-Source (Email+DM)' },
];

export function ReviewStudioPage() {
  const [searchParams] = useSearchParams();
  const detailRef = useRef<HTMLDivElement | null>(null);

  const [inputText, setInputText] = useState(SAMPLE_PRESETS[0].text);
  const [pack, setPack] = useState<ProjectPack>('website');
  const [piiMaskEnabled, setPiiMaskEnabled] = useState(true);
  const [preferAi, setPreferAi] = useState(true);
  const [autoGenQuestions, setAutoGenQuestions] = useState(true);
  const [activePresetId, setActivePresetId] = useState<string | null>(SAMPLE_PRESETS[0].id);

  const [review, setReview] = useState<BriefReview>(() =>
    reviewBriefDeterministic(SAMPLE_PRESETS[0].text, { pack: 'website', piiMaskEnabled: true })
  );
  const [isRunning, setIsRunning] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);

  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('brief_v1');
  const [briefSubView, setBriefSubView] = useState<BriefSubView>('compiled');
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

  const scrollToWorkspace = () => {
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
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
        setPrimaryTab(found.version >= 2 ? 'brief_v2' : 'brief_v1');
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
        setPrimaryTab('brief_v1');
        return;
      }
    }

    if (rawQueryText) {
      setInputText(rawQueryText);
      setActivePresetId(null);
      const res = reviewBriefDeterministic(rawQueryText, { pack: 'website', piiMaskEnabled: true });
      setReview(res);
      setQTone(res.hinglishMode ? 'hinglish' : 'en');
      setPrimaryTab('brief_v1');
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
      setPrimaryTab('brief_v1');
      setBriefSubView('audit');
      scrollToWorkspace();
      notify(
        'Injected 2 fabricated AI claims — Receipt Verifier caught and demoted both to MISSING!'
      );
    } else {
      setPrimaryTab('brief_v1');
      setBriefSubView('compiled');
      notify(
        `Reviewed in ${result.processingMs}ms · Gate: ${result.gate.status}${result.scan.redactions.length > 0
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
      85
    );

    setReview(result);
    setQTone(result.hinglishMode ? 'hinglish' : 'en');
    setActiveItemId(null);
    setEditingItemId(null);
    setPrimaryTab('brief_v1');
    setBriefSubView('compiled');
    notify(`Loaded source: ${preset.label}`);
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

  const handleApplyReply = (overrideReply?: string) => {
    const textToApply = (overrideReply ?? replyInput).trim();
    if (textToApply.length < 2) {
      notify('Paste the client reply first (e.g., "1A, 2B, budget is Rs 18,000").');
      return;
    }
    const { updatedReview, diff } = applyClientReply(review, textToApply);
    setReview(updatedReview);
    setReplyInput('');
    setPrimaryTab('brief_v2');
    notify(
      `Compiled Brief v${updatedReview.version}: ${diff.resolved.length} item${diff.resolved.length === 1 ? '' : 's'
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

  // Determine which pipeline stage is highlighted yellow in the right REVIEW PIPELINE card
  const highlightedPipelineIdx = isRunning
    ? loadingStage
    : review.gate.status === 'HOLD'
      ? 2 // 03 VERIFY highlighted in yellow when HOLD (matching reference screenshot!)
      : 3; // 04 COMPILE highlighted when GO

  const pipelineSteps = [
    {
      num: '01',
      title: 'SCAN',
      sub: 'Parse & clean request',
      onClick: () => {
        setPrimaryTab('brief_v1');
        setBriefSubView('findings');
        scrollToWorkspace();
      },
    },
    {
      num: '02',
      title: 'EXTRACT',
      sub: 'Pull key requirements',
      onClick: () => {
        setPrimaryTab('brief_v1');
        setBriefSubView('findings');
        scrollToWorkspace();
      },
    },
    {
      num: '03',
      title: 'VERIFY',
      sub: 'Deterministic checks',
      onClick: () => {
        setPrimaryTab('brief_v1');
        setBriefSubView('audit');
        scrollToWorkspace();
      },
    },
    {
      num: '04',
      title: 'COMPILE',
      sub: 'Build brief + next steps',
      onClick: () => {
        setPrimaryTab('brief_v1');
        setBriefSubView('compiled');
        scrollToWorkspace();
      },
    },
  ];

  const renderCompiledBriefContent = () => (
    <div className="space-y-5">
      <div className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
        <div className="bg-[#121214] px-4 py-2.5 border-b border-[#323238] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E45865]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F2C94C]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
            <span className="font-mono text-xs text-[#ECECEF] ml-1.5">
              ~/compiled_brief_v{review.version}.md — Compiled from Verified Items Only
            </span>
          </div>
          <span className="font-mono text-[10px] bg-[#3CD07A] text-[#0B0B0B] font-bold px-2.5 py-0.5 rounded-[3px]">
            ZERO AI PROSE
          </span>
        </div>

        <div className="p-5 space-y-5">
          {/* Editable Title + Export Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2E2E34]">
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
                className="w-full font-display font-bold text-xl sm:text-2xl bg-[#0E0E10] text-[#F5F5F0] rounded-[5px] border-2 border-[#32323B] px-3 py-1.5"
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
                  (l) => `- [${l.label}] ${l.text}${l.quote ? ` (receipt: "${l.quote}")` : ''}`
                ),
              ].join('\n');

              return (
                <div
                  key={section.id}
                  className="border-2 border-[#2E2E34] rounded-[6px] bg-[#0E0E10] text-[#F5F5F0] p-4 space-y-2.5"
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
                        className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#1C1C20] text-[#F5F7F0] rounded-[3px] border border-[#32323B] hover:bg-[#FFD400] hover:text-[#0B0B0B] cursor-pointer"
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
                          className="bg-[#17171B] text-[#F5F7F0] rounded-[4px] border border-[#2E2E34] p-2.5 text-sm space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 flex-1">
                              <span
                                className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] border border-[#0B0B0B] ${
                                  line.label === 'CONFIRMED'
                                    ? 'bg-[#3CD07A] text-[#0B0B0B]'
                                    : line.label === 'UNCLEAR'
                                      ? 'bg-[#FFD400] text-[#0B0B0B]'
                                      : 'bg-[#EC5B82] text-[#0B0B0B]'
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
                                    className="flex-1 min-w-[180px] bg-[#0B0B0B] text-[#F5F5F0] border-2 border-[#32323B] px-2 py-1 text-xs font-medium"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleCommitBriefLineEdit(line.id)}
                                    className="font-mono text-[10px] font-bold px-2 py-1 bg-[#3CD07A] text-[#0B0B0B] rounded-[3px] cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingBriefLineId(null)}
                                    className="font-mono text-[10px] font-bold px-2 py-1 bg-[#27272A] text-[#F5F7F0] rounded-[3px] cursor-pointer"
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
                                className="p-1 bg-[#0B0B0B] text-[#F5F5F0] rounded-[3px] border border-[#32323B] hover:bg-[#FFD400] hover:text-[#0B0B0B] cursor-pointer shrink-0"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            ) : null}
                          </div>
                          {line.quote ? (
                            <div className="font-mono text-[11px] text-[#A1A1AA] pl-1">
                              receipt: &ldquo;{line.quote}&rdquo;
                              {line.fromReply ? (
                                <span className="ml-2 text-[#3CD07A] font-bold">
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
        </div>
      </div>

      {/* Interactive Deliverables Checklist */}
      <div className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
        <div className="bg-[#121214] px-4 py-2.5 border-b border-[#323238] flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#ECECEF]">~/deliverables_checklist.md</span>
          <button
            type="button"
            onClick={() => {
              const text = review.brief.checklist
                .map((c) => `- [${c.checked ? 'x' : ' '}] ${c.text}`)
                .join('\n');
              handleCopy(text, 'checklist', 'Deliverables Checklist');
            }}
            className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 bg-[#FFD400] text-[#0B0B0B] rounded-[3px] cursor-pointer"
          >
            <Copy className="w-3 h-3" /> Copy List
          </button>
        </div>
        <div className="p-5 space-y-2.5">
          {review.brief.checklist.map((chk) => (
            <button
              key={chk.id}
              type="button"
              onClick={() => handleToggleChecklist(chk.id)}
              className={`w-full text-left p-3 rounded-[5px] border border-[#2E2E34] flex items-start gap-3 cursor-pointer transition-colors ${
                chk.checked
                  ? 'bg-[#0E0E10] text-[#A1A1AA] opacity-75'
                  : 'bg-[#1C1C21] text-[#F5F7F0] hover:bg-[#24242B]'
              }`}
            >
              {chk.checked ? (
                <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-[#3CD07A]" />
              ) : (
                <Square className="w-4 h-4 shrink-0 mt-0.5 text-[#FFD400]" />
              )}
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-bold ${chk.checked ? 'line-through' : ''}`}>
                  {chk.text}
                </div>
                {chk.quote ? (
                  <div className="font-mono text-[11px] text-[#A1A1AA] mt-0.5">
                    quote: &ldquo;{chk.quote}&rdquo;
                  </div>
                ) : null}
              </div>
              {chk.blocking ? (
                <span className="font-mono text-[10px] font-bold bg-[#EC5B82] text-[#0B0B0B] px-2 py-0.5 rounded-[3px] shrink-0">
                  BLOCKER
                </span>
              ) : null}
            </button>
          ))}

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
              className="flex-1 bg-[#0E0E10] text-[#F5F7F0] rounded-[5px] border border-[#32323B] px-3 py-2 text-xs font-mono"
            />
            <BrutalButton type="submit" variant="yellow" size="sm">
              <Plus className="w-3.5 h-3.5" />
              Add
            </BrutalButton>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <section className="relative flex-1 min-h-[calc(100vh-94px)] bg-[#0E0E10] overflow-x-hidden">
      {/* FIXED SUPPLIED BACKGROUND IMAGE (Same Moon + Mountains + Yellow Diagonal Beam) */}
      <div
        className="fixed inset-0 top-[94px] bg-cover bg-center bg-no-repeat pointer-events-none select-none z-0"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 top-[94px] pointer-events-none z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,14,16,0.16) 0%, rgba(14,14,16,0.22) 65%, rgba(14,14,16,0.72) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Live Toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md bg-[#0E0E10] text-[#FFD400] font-mono text-xs font-bold px-4 py-3 border-2 border-[#ECE7DC] rounded-[6px] shadow-[6px_6px_0_#000000] flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-[#3CD07A] shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* MAIN STUDIO POSTER CONTAINER */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-7 pb-10 space-y-6">
        {/* ABOVE-THE-FOLD WORKBENCH STAGE — Fits 100vh Poster Frame Matching Reference 1:1 */}
        <div className="relative lg:min-h-[calc(100vh-94px)] px-2 sm:px-5 pt-3.5 pb-3.5 flex flex-col justify-between gap-3">
          {/* Top-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Sits Over Yellow Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />

          {/* STUDIO HEADER ROW — Exact 1:1 Reference Layout */}
          <div className="space-y-1.5">
            {/* Eyebrow */}
            <div className="font-mono text-[12px] sm:text-[13px] leading-[1.35] pl-1">
              <div className="text-[#F0A824] font-semibold uppercase tracking-wider">
                FIG. 02 // REVIEW STUDIO
              </div>
              <div className="text-[#D8D8E0]">Core Brief Analysis Workbench</div>
            </div>

            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-0.5">
              {/* Left: UNFOG / REVIEW STUDIO + Slanted Yellow Ribbon */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
                <div>
                  <h1 className="select-none leading-[0.9]">
                    <span
                      className="block font-fog -skew-x-[11deg] origin-bottom-left text-[2.1rem] sm:text-[2.55rem] tracking-[-0.02em] text-[#FFFFFF]"
                      style={{
                        WebkitTextStroke: '1.8px #0B0B0B',
                        paintOrder: 'stroke fill',
                        textShadow: '4px 4px 0px #0B0B0B',
                      }}
                    >
                      UNFOG
                    </span>
                    <span
                      className="block font-fog -skew-x-[11deg] origin-bottom-left text-[2.5rem] sm:text-[3.35rem] lg:text-[3.65rem] tracking-[-0.03em] text-[#FFD400]"
                      style={{
                        WebkitTextStroke: '2px #0B0B0B',
                        paintOrder: 'stroke fill',
                        textShadow: '6px 6px 0px #0B0B0B',
                      }}
                    >
                      REVIEW STUDIO
                    </span>
                  </h1>

                  <div className="mt-1.5 inline-block -rotate-[1.3deg] bg-[#FFD400] px-3.5 py-1 shadow-[5px_5px_0_#0B0B0B]">
                    <span className="font-banner italic font-black uppercase text-[11.5px] sm:text-[13px] tracking-[0.02em] text-[#0B0B0B]">
                      PASTE &middot; VERIFY &middot; COMPILE &middot; RESPOND
                    </span>
                  </div>
                </div>

                {/* Center Subtitle Copy */}
                <p className="font-sans text-[14px] sm:text-[15px] text-[#ECECF0] leading-[1.45] max-w-[265px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  Turn messy client requests into a verified, actionable brief with deterministic
                  checks.
                </p>
              </div>

              {/* Right Action Buttons: SAVE LOCAL DRAFT + TEST HALLUCINATION SUITE */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-2 bg-[#F2ECE1] hover:bg-[#FFFFFF] text-[#0B0B0B] font-cinema font-bold text-[14.5px] uppercase tracking-[0.04em] px-4 py-2.5 rounded-[6px] border-2 border-[#0B0B0B] shadow-[4px_4px_0_#0B0B0B] cursor-pointer brutal-press-sm"
                >
                  <Save className="w-4 h-4 stroke-[2.2]" />
                  <span>SAVE LOCAL DRAFT</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRunReview(true)}
                  title="Inject 2 fabricated AI claims to watch Receipt Verifier catch and demote them"
                  className="inline-flex items-center gap-2 bg-[#EC5B82] hover:bg-[#F46E93] text-[#0B0B0B] font-cinema font-bold text-[14.5px] uppercase tracking-[0.04em] px-4 py-2.5 rounded-[6px] border-2 border-[#0B0B0B] shadow-[4px_4px_0_#0B0B0B] cursor-pointer brutal-press-sm"
                >
                  <FlaskConical className="w-4 h-4 stroke-[2.2]" />
                  <span>TEST HALLUCINATION SUITE</span>
                </button>
              </div>
            </div>
          </div>

          {/* MIDDLE WORKBENCH ROW: client_request.txt (Left 9 cols) + REVIEW PIPELINE (Right 3 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* LEFT: client_request.txt Cream Terminal */}
            <div className="lg:col-span-9 bg-[#F3EDE2] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex flex-col">
              {/* Dark Titlebar */}
              <div className="bg-[#161619] text-[#ECECEF] px-4 py-2.5 border-b-2 border-[#0B0B0B] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-3 h-3 rounded-full bg-[#E45865]" />
                    <span className="w-3 h-3 rounded-full bg-[#F2C94C]" />
                    <span className="w-3 h-3 rounded-full bg-[#38D97A]" />
                  </div>
                  <span className="font-mono text-[12.5px] sm:text-[13px] text-[#ECECEF] truncate">
                    client_request.txt &mdash; Paste Client Request (WhatsApp, DM, or Email)
                  </span>
                </div>
                <span className="font-mono text-[11.5px] font-bold uppercase tracking-wider text-[#FFD400] shrink-0">
                  {piiMaskEnabled ? 'PII MODE: ON' : 'PII MODE: OFF'}
                </span>
              </div>

              {/* Cream Input Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                {/* SOURCE Preset Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-cinema font-bold text-[14px] uppercase tracking-[0.05em] text-[#0B0B0B] mr-1">
                      SOURCE:
                    </span>
                    {SOURCE_BUTTONS.map((btn) => {
                      const isActive = activePresetId === btn.presetId;
                      return (
                        <button
                          key={btn.presetId}
                          type="button"
                          onClick={() => handleLoadPreset(btn.presetId)}
                          className={`font-sans text-[12.5px] font-bold px-3.5 py-1.5 rounded-[5px] border-2 border-[#0B0B0B] cursor-pointer transition-all ${
                            isActive
                              ? 'bg-[#FFD400] text-[#0B0B0B] shadow-[2px_2px_0_#0B0B0B]'
                              : 'bg-[#18181B] text-[#F4F4F5] hover:bg-[#27272A]'
                          }`}
                        >
                          {btn.displayLabel}
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Pack Selector */}
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="pack-select"
                      className="font-mono text-[10.5px] font-bold uppercase text-[#3F3F46]"
                    >
                      PACK:
                    </label>
                    <select
                      id="pack-select"
                      value={pack}
                      onChange={(e) => setPack(e.target.value as ProjectPack)}
                      className="font-mono text-[11.5px] font-bold bg-[#FFFFFF] text-[#0B0B0B] rounded-[4px] border-2 border-[#0B0B0B] px-2 py-1 cursor-pointer"
                    >
                      {PACKS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Dark Rounded Textarea */}
                <div>
                  <label htmlFor="client-request-input" className="sr-only">
                    Client request message
                  </label>
                  <textarea
                    id="client-request-input"
                    rows={3}
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      setActivePresetId(null);
                    }}
                    placeholder='Paste one messy WhatsApp, DM, or email message... e.g. "need a modern website for my bakery ASAP. Home, Menu, Contact pages. I will send the photos."'
                    className="w-full min-h-[108px] p-4 bg-[#121214] text-[#F4F4F5] rounded-[6px] border-2 border-[#0B0B0B] font-mono text-[13.5px] sm:text-[14px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FFD400] resize-y"
                  />
                </div>

                {/* Bottom Checkboxes + RUN REVIEW -> Button */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                  <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                    {/* MASK PII */}
                    <button
                      type="button"
                      onClick={() => setPiiMaskEnabled((p) => !p)}
                      className="inline-flex items-center gap-2 font-cinema font-bold text-[14px] uppercase tracking-[0.04em] text-[#0B0B0B] cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
                      <span>MASK PII</span>
                      <span
                        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] border-[#0B0B0B] ${
                          piiMaskEnabled ? 'bg-[#3CD07A]' : 'bg-[#FFFFFF]'
                        }`}
                      >
                        {piiMaskEnabled ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                      </span>
                    </button>

                    {/* RUN RECEIPT VERIFICATION */}
                    <button
                      type="button"
                      onClick={() => {
                        setPrimaryTab('brief_v1');
                        setBriefSubView('audit');
                        scrollToWorkspace();
                        notify('Deterministic Receipt Verifier is active (NO RECEIPT, NO FACT).');
                      }}
                      className="inline-flex items-center gap-2 font-cinema font-bold text-[14px] uppercase tracking-[0.04em] text-[#0B0B0B] cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] border-[#0B0B0B] bg-[#E4E4E7]">
                        <Check className="w-3 h-3 stroke-[2.8]" />
                      </span>
                      <span>RUN RECEIPT VERIFICATION</span>
                    </button>

                    {/* GENERATE A/B/C QUESTIONS */}
                    <button
                      type="button"
                      onClick={() => {
                        setAutoGenQuestions((p) => !p);
                        if (!autoGenQuestions) {
                          notify('A/B/C Collapse Question generation enabled.');
                        }
                      }}
                      className="inline-flex items-center gap-2 font-cinema font-bold text-[14px] uppercase tracking-[0.04em] text-[#0B0B0B] cursor-pointer"
                    >
                      <span
                        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] border-[#0B0B0B] ${
                          autoGenQuestions ? 'bg-[#E4E4E7]' : 'bg-[#FFFFFF]'
                        }`}
                      >
                        {autoGenQuestions ? <Check className="w-3 h-3 stroke-[2.8]" /> : null}
                      </span>
                      <span>GENERATE A/B/C QUESTIONS</span>
                    </button>

                    {/* Serverless AI / Rules Mode Pill */}
                    <button
                      type="button"
                      onClick={() => setPreferAi((p) => !p)}
                      title="Toggle serverless LLM extraction (always verified by deterministic code)"
                      className={`inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-[4px] border border-[#0B0B0B] cursor-pointer ${
                        preferAi ? 'bg-[#FFD400]/50 text-[#0B0B0B]' : 'bg-[#E4E4E7] text-[#3F3F46]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {preferAi ? 'AI+RULES' : 'RULES ONLY'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRunReview(false)}
                    disabled={isRunning}
                    className="inline-flex items-center justify-center gap-2 bg-[#FFD400] hover:bg-[#FFE033] disabled:opacity-60 text-[#0B0B0B] font-sans font-extrabold text-[14.5px] uppercase tracking-[0.02em] px-6 py-2.5 rounded-[6px] border-2 border-[#0B0B0B] shadow-[4px_4px_0_#0B0B0B] cursor-pointer brutal-press-sm"
                  >
                    <span>{isRunning ? 'VERIFYING...' : 'RUN REVIEW'}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: REVIEW PIPELINE Card */}
            <div className="lg:col-span-3 bg-[#161619] text-[#FFFFFF] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] p-3.5 flex flex-col justify-between gap-2.5">
              {/* Header: Yellow Badge + Hazard Stripe Block */}
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#2E2E34]">
                <span className="inline-block bg-[#FFD400] text-[#0B0B0B] font-cinema font-bold text-[13.5px] uppercase tracking-[0.05em] px-3 py-0.5 rounded-[3px] border border-[#0B0B0B]">
                  REVIEW PIPELINE
                </span>
                <span
                  className="inline-block w-11 h-5 rounded-[2px] border border-[#0B0B0B] hazard-stripe-hold"
                  aria-hidden="true"
                />
              </div>

              {/* 4 Vertical Numbered Pipeline Stages */}
              <div className="flex-1 flex flex-col justify-between gap-1.5">
                {pipelineSteps.map((step, idx) => {
                  const isHighlighted = idx === highlightedPipelineIdx;
                  const isDone = isRunning ? idx < loadingStage : idx < highlightedPipelineIdx || review.gate.status === 'GO';
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={step.onClick}
                      className={`w-full text-left px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#FFD400] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[2px_2px_0_#000000]'
                          : 'bg-transparent hover:bg-[#222227] text-[#ECECEF] border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-[5px] font-cinema font-extrabold text-[16px] leading-none shrink-0 border-[1.5px] border-[#0B0B0B] ${
                            isHighlighted
                              ? 'bg-[#FFFFFF] text-[#0B0B0B]'
                              : 'bg-[#F3EDE2] text-[#0B0B0B]'
                          }`}
                        >
                          {step.num}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`font-cinema font-extrabold text-[14.5px] uppercase tracking-[0.04em] leading-tight ${
                              isHighlighted ? 'text-[#0B0B0B]' : 'text-[#FFFFFF]'
                            }`}
                          >
                            {step.title}
                          </div>
                          <div
                            className={`font-sans text-[11.5px] truncate leading-tight ${
                              isHighlighted ? 'text-[#18181B] font-medium' : 'text-[#A1A1AA]'
                            }`}
                          >
                            {step.sub}
                          </div>
                        </div>
                      </div>

                      {/* Status Indicator on Right */}
                      {isHighlighted ? (
                        <RotateCw
                          className={`w-4 h-4 stroke-[2.5] text-[#0B0B0B] shrink-0 ${
                            isRunning ? 'animate-spin' : ''
                          }`}
                        />
                      ) : isDone ? (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#3CD07A] text-[#0B0B0B] shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="inline-block w-4 h-4 rounded-full border-2 border-[#A1A1AA] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* FULL-WIDTH GATE STATUS BAR */}
          <div className="bg-[#161619] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Left Gate Pill */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-[6px] border-2 border-[#0B0B0B] font-cinema font-extrabold text-[18px] sm:text-[20px] uppercase tracking-[0.03em] shadow-[3px_3px_0_#000000] ${
                  review.gate.status === 'GO'
                    ? 'bg-[#3CD07A] text-[#0B0B0B]'
                    : 'bg-[#EC5B82] text-[#0B0B0B]'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 stroke-[2.3] shrink-0" />
                <span>
                  {review.gate.status === 'GO'
                    ? 'GATE: GO (READY TO BUILD)'
                    : `GATE: HOLD (${review.gate.blockingCount} BLOCKING)`}
                </span>
              </span>
            </div>

            {/* Center Gate Explanation */}
            <p className="font-sans text-[13.5px] sm:text-[14.5px] text-[#E4E4E7] text-center lg:text-left max-w-md leading-snug">
              {review.gate.reason}
            </p>

            {/* Right 3 Counter Tiles: CONFIRMED (Green) | UNCLEAR (Yellow) | MISSING (Pink) */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden xl:inline-block w-[1px] h-10 bg-[#34343C] mr-1" aria-hidden="true" />

              <button
                type="button"
                onClick={() => {
                  setPrimaryTab('brief_v1');
                  setBriefSubView('findings');
                  setFindingFilter('CONFIRMED');
                  scrollToWorkspace();
                }}
                className="bg-[#3CD07A] hover:brightness-105 text-[#0B0B0B] rounded-[6px] border-2 border-[#0B0B0B] px-4 py-1.5 text-center min-w-[96px] cursor-pointer shadow-[2px_2px_0_#000000]"
              >
                <div className="font-sans font-extrabold text-xl leading-none">
                  {review.gate.confirmedCount}
                </div>
                <div className="font-cinema font-bold text-[12px] uppercase tracking-wider mt-0.5">
                  CONFIRMED
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrimaryTab('brief_v1');
                  setBriefSubView('findings');
                  setFindingFilter('UNCLEAR');
                  scrollToWorkspace();
                }}
                className="bg-[#FFD400] hover:brightness-105 text-[#0B0B0B] rounded-[6px] border-2 border-[#0B0B0B] px-4 py-1.5 text-center min-w-[96px] cursor-pointer shadow-[2px_2px_0_#000000]"
              >
                <div className="font-sans font-extrabold text-xl leading-none">
                  {review.gate.unclearCount}
                </div>
                <div className="font-cinema font-bold text-[12px] uppercase tracking-wider mt-0.5">
                  UNCLEAR
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrimaryTab('brief_v1');
                  setBriefSubView('findings');
                  setFindingFilter('MISSING');
                  scrollToWorkspace();
                }}
                className="bg-[#EC5B82] hover:brightness-105 text-[#0B0B0B] rounded-[6px] border-2 border-[#0B0B0B] px-4 py-1.5 text-center min-w-[96px] cursor-pointer shadow-[2px_2px_0_#000000]"
              >
                <div className="font-sans font-extrabold text-xl leading-none">
                  {review.gate.missingCount}
                </div>
                <div className="font-cinema font-bold text-[12px] uppercase tracking-wider mt-0.5">
                  MISSING
                </div>
              </button>
            </div>
          </div>

          {/* BOTTOM CREAM-IVORY 4-TAB SWITCHER BAR — Exact 1:1 Reference Match */}
          <div
            className="bg-[#F2ECE1] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[8px] shadow-[6px_6px_0_#0B0B0B] px-3 sm:px-5 py-2"
            role="tablist"
            aria-label="Review Studio Output Views"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 items-center">
              {(
                [
                  {
                    id: 'brief_v1',
                    label: 'COMPILED BRIEF (v1)',
                    icon: CheckCircle2,
                  },
                  {
                    id: 'brief_v2',
                    label: review.version >= 2 ? `BRIEF (v${review.version})` : 'BRIEF (v2)',
                    icon: FileText,
                  },
                  {
                    id: 'questions',
                    label: 'A/B/C QUESTIONS',
                    icon: MessageSquareMore,
                  },
                  {
                    id: 'reply',
                    label: 'REPLY LOOP',
                    icon: RefreshCw,
                  },
                ] as const
              ).map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = primaryTab === tab.id;
                return (
                  <div key={tab.id} className="flex items-center">
                    {idx > 0 ? (
                      <span
                        className="hidden lg:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/30 mr-3 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setPrimaryTab(tab.id);
                        scrollToWorkspace();
                      }}
                      className={`w-full inline-flex items-center justify-center gap-2 font-cinema font-bold text-[15px] uppercase tracking-[0.04em] px-4 py-2 rounded-[6px] cursor-pointer transition-all ${
                        isActive
                          ? 'bg-[#FFD400] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B] shadow-[2px_2px_0_#0B0B0B]'
                          : 'bg-transparent hover:bg-[#0B0B0B]/5 text-[#0B0B0B] border-[1.5px] border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4 stroke-[2.2] shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BELOW-THE-FOLD WORKSPACE DETAILS */}
        <div ref={detailRef} className="px-2 sm:px-5 pt-2">
          {isRunning ? (
            <StudioReviewSkeleton activeStage={loadingStage} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT PANE: Highlighted Original Request & Scan Signals */}
              <div className="lg:col-span-5 lg:sticky lg:top-20">
                <HighlightedRequest
                  review={review}
                  activeItemId={activeItemId}
                  onSelectItem={(id) => {
                    setActiveItemId(id);
                    setPrimaryTab('brief_v1');
                    setBriefSubView('findings');
                    setFindingFilter('ALL');
                  }}
                />
              </div>

              {/* RIGHT PANE: Active Output View */}
              <div className="lg:col-span-7 space-y-4">
                {/* TAB 1: COMPILED BRIEF (v1) + FINDINGS + AUDIT SUB-SWITCHER */}
                {primaryTab === 'brief_v1' ? (
                  <div className="space-y-4">
                    {/* Sub-view Bar */}
                    <div className="bg-[#161619] border-2 border-[#ECE7DC] rounded-[8px] p-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setBriefSubView('compiled')}
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 rounded-[5px] cursor-pointer ${
                            briefSubView === 'compiled'
                              ? 'bg-[#FFD400] text-[#0B0B0B]'
                              : 'bg-[#0E0E10] text-[#ECECEF] hover:bg-[#242429]'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Compiled Brief &amp; Checklist
                        </button>
                        <button
                          type="button"
                          onClick={() => setBriefSubView('findings')}
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 rounded-[5px] cursor-pointer ${
                            briefSubView === 'findings'
                              ? 'bg-[#3CD07A] text-[#0B0B0B]'
                              : 'bg-[#0E0E10] text-[#ECECEF] hover:bg-[#242429]'
                          }`}
                        >
                          <ListChecks className="w-3.5 h-3.5" />
                          Verified Findings ({review.items.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setBriefSubView('audit')}
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 rounded-[5px] cursor-pointer ${
                            briefSubView === 'audit'
                              ? 'bg-[#EC5B82] text-[#0B0B0B]'
                              : 'bg-[#0E0E10] text-[#ECECEF] hover:bg-[#242429]'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Receipt Audit ({review.auditLog.length})
                        </button>
                      </div>
                    </div>

                    {briefSubView === 'compiled' ? renderCompiledBriefContent() : null}

                    {/* SUB-VIEW: FINDINGS CARDS */}
                    {briefSubView === 'findings' ? (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161619] text-[#F5F7F0] border-2 border-[#ECE7DC] rounded-[8px] p-3">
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
                                className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-[4px] border cursor-pointer ${
                                  findingFilter === key
                                    ? 'bg-[#FFD400] text-[#0B0B0B] border-[#0B0B0B]'
                                    : 'bg-[#0E0E10] text-[#F5F5F0] border-[#32323B]'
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
                                className="sm:col-span-2 bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 text-sm font-medium"
                              />
                              <select
                                value={newCategory}
                                onChange={(e) => setNewCategory(e.target.value as ReviewCategory)}
                                className="bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-2 font-mono text-xs font-bold"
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
                              className="w-full bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 text-sm"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                              <select
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value as ReviewLabel)}
                                className="bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-2.5 py-2 font-mono text-xs font-bold"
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
                                className="bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-3 py-2 font-mono text-xs disabled:opacity-50"
                              />
                              <label className="inline-flex items-center gap-2 font-mono text-xs font-bold">
                                <input
                                  type="checkbox"
                                  checked={newBlocking}
                                  onChange={(e) => setNewBlocking(e.target.checked)}
                                  className="accent-[#0B0B0B]"
                                />
                                Blocking decision
                              </label>
                            </div>
                            <div className="flex justify-end gap-2">
                              <BrutalButton
                                variant="white"
                                size="sm"
                                onClick={() => setShowAddForm(false)}
                              >
                                Cancel
                              </BrutalButton>
                              <BrutalButton variant="green" size="sm" onClick={handleAddCustomItem}>
                                Verify &amp; Add
                              </BrutalButton>
                            </div>
                          </TerminalWindow>
                        ) : null}

                        {filteredItems.length === 0 ? (
                          <div className="bg-[#161619] border-2 border-[#ECE7DC] rounded-[8px] text-[#F5F7F0] p-8 text-center font-mono text-sm">
                            No findings match this filter.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredItems.map((item) => {
                              const isSelected = activeItemId === item.id;
                              const isEditing = editingItemId === item.id;
                              const leftStripe =
                                item.label === 'CONFIRMED'
                                  ? 'border-l-[8px] border-l-[#3CD07A]'
                                  : item.label === 'UNCLEAR'
                                    ? 'border-l-[8px] border-l-[#FFD400]'
                                    : 'border-l-[8px] border-l-[#EC5B82]';

                              return (
                                <div
                                  key={item.id}
                                  onClick={() => setActiveItemId(item.id)}
                                  className={`bg-[#161619] text-[#F5F7F0] rounded-[8px] border-2 border-[#34343C] p-4 space-y-2.5 transition-all cursor-pointer ${leftStripe} ${
                                    isSelected
                                      ? 'ring-2 ring-[#FFD400] shadow-[6px_6px_0_#000000]'
                                      : 'shadow-[4px_4px_0_#000000]'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <LabelBadge label={item.label} />
                                      <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#0E0E10] text-[#F5F5F0] border border-[#32323B]">
                                        {CATEGORY_META[item.category].shortLabel}
                                      </span>
                                      <SourceBadge source={item.source} />
                                      {item.blocking && item.label !== 'CONFIRMED' ? (
                                        <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#EC5B82] text-[#0B0B0B] border border-[#0B0B0B]">
                                          BLOCKING
                                        </span>
                                      ) : null}
                                      {item.demoted ? (
                                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#0E0E10] text-[#FFD400] border border-[#FFD400]/50">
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
                                        className="p-1.5 bg-[#0E0E10] text-[#F5F5F0] rounded-[4px] border border-[#32323B] hover:bg-[#FFD400] hover:text-[#0B0B0B] cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteItem(item.id)}
                                        aria-label={`Remove ${item.title}`}
                                        className="p-1.5 bg-[#0E0E10] text-[#F5F5F0] rounded-[4px] border border-[#32323B] hover:bg-[#EC5B82] hover:text-[#0B0B0B] cursor-pointer"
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
                                        className="w-full p-2.5 bg-[#0E0E10] text-[#F5F5F0] border-2 border-[#32323B] text-sm"
                                      />
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <select
                                            value={editLabel}
                                            onChange={(e) =>
                                              setEditLabel(e.target.value as ReviewLabel)
                                            }
                                            className="font-mono text-xs font-bold bg-[#171717] text-[#F5F7F0] border-2 border-[#32323B] px-2 py-1"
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
                                              className="accent-[#FFD400]"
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
                                    <p className="text-sm text-[#E4E4E7] leading-relaxed">
                                      {item.summary}
                                    </p>
                                  )}

                                  {item.quote ? (
                                    <div className="bg-[#0E0E10] text-[#F5F5F0] rounded-[5px] border border-[#32323B] px-3 py-2 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
                                      <span>
                                        <strong className="uppercase text-[#FFD400]">
                                          Receipt:
                                        </strong>{' '}
                                        &ldquo;{item.quote}&rdquo;
                                      </span>
                                      {item.receiptSpan ? (
                                        <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#3CD07A] px-2 py-0.5 rounded-[3px]">
                                          VERIFIED ✓
                                        </span>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {item.replyQuote ? (
                                    <div className="bg-[#0E0E10] text-[#F5F5F0] rounded-[5px] border border-[#32323B] px-3 py-2 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
                                      <span>
                                        <strong className="uppercase text-[#3CD07A]">
                                          Reply v{item.originVersion} Receipt:
                                        </strong>{' '}
                                        &ldquo;{item.replyQuote}&rdquo;
                                      </span>
                                      <span className="text-[10px] font-bold bg-[#3CD07A] text-[#0B0B0B] px-2 py-0.5 rounded-[3px]">
                                        COLLAPSED ✓
                                      </span>
                                    </div>
                                  ) : null}

                                  {item.demotionReason ? (
                                    <p className="font-mono text-[11px] text-[#FFD400] font-semibold">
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

                    {/* SUB-VIEW: RECEIPT VERIFIER AUDIT LOG */}
                    {briefSubView === 'audit' ? (
                      <div className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
                        <div className="bg-[#121214] px-4 py-2.5 border-b border-[#323238] flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-[#ECECEF]">
                            ~/4_verify_audit.log &mdash; Deterministic Code Receipt Verifier
                          </span>
                          <span className="font-mono text-[10px] font-bold bg-[#3CD07A] text-[#0B0B0B] px-2.5 py-0.5 rounded-[3px]">
                            0 UNSUPPORTED CONFIRMED
                          </span>
                        </div>
                        <div className="p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0E0E10] text-[#F5F5F0] rounded-[6px] border border-[#32323B] p-3.5">
                            <div className="text-xs font-mono leading-relaxed max-w-md">
                              Every candidate item (AI or rule) is checked verbatim against the
                              masked request after case/whitespace normalization. Invented quotes
                              are demoted automatically.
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
                                className={`rounded-[6px] border-2 p-3 font-mono text-xs space-y-1.5 ${
                                  entry.demoted
                                    ? 'bg-[#FFD400] text-[#0B0B0B] border-[#0B0B0B]'
                                    : 'bg-[#0E0E10] text-[#F5F7F0] border-[#2E2E34]'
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
                                        <span className="line-through opacity-60">
                                          {entry.candidateLabel}
                                        </span>
                                        <span>-&gt;</span>
                                      </>
                                    ) : null}
                                    <LabelBadge label={entry.finalLabel} />
                                  </div>
                                </div>

                                <div
                                  className={`text-[11px] ${
                                    entry.demoted ? 'text-[#18181B] font-medium' : 'text-[#D4D4D8]'
                                  }`}
                                >
                                  {entry.reason}
                                </div>
                                {entry.quote ? (
                                  <div className="text-[11px] bg-[#161619] text-[#F5F5F0] rounded-[4px] border border-[#32323B] px-2 py-1">
                                    quote: &ldquo;{entry.quote}&rdquo;
                                    {entry.span
                                      ? ` [chars ${entry.span.start}..${entry.span.end}]`
                                      : ''}
                                  </div>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              ) : null}

                {/* TAB 2: BRIEF (v2) — Post-Reply Upgraded Brief + Patch Diff */}
                {primaryTab === 'brief_v2' ? (
                  <div className="space-y-5">
                    {review.version < 2 ? (
                      <div className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] p-6 space-y-4">
                        <div className="inline-block bg-[#FFD400] text-[#0B0B0B] font-mono text-xs font-bold uppercase px-2.5 py-1 rounded-[4px]">
                          AWAITING CLIENT REPLY TO COMPILE BRIEF v2
                        </div>
                        <h3 className="font-display font-bold text-2xl text-[#FFFFFF]">
                          Collapse open blockers into Brief v2
                        </h3>
                        <p className="text-sm text-[#D4D4DC] leading-relaxed">
                          Brief v1 keeps all {review.gate.blockingCount} unverified decisions marked{' '}
                          <strong className="text-[#FFD400]">&ldquo;To be confirmed&rdquo;</strong>.
                          Send the A/B/C Questions to your client and apply their reply in the Reply
                          Loop — or click below to test with a realistic client reply right now.
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1">
                          {activePresetObj?.sampleReply ? (
                            <BrutalButton
                              variant="yellow"
                              size="md"
                              onClick={() => handleApplyReply(activePresetObj.sampleReply)}
                            >
                              <Sparkles className="w-4 h-4" />
                              Simulate Client Reply &amp; Compile Brief v2
                            </BrutalButton>
                          ) : null}
                          <BrutalButton
                            variant="white"
                            size="md"
                            onClick={() => setPrimaryTab('reply')}
                          >
                            <RefreshCw className="w-4 h-4" />
                            Open Reply Loop
                          </BrutalButton>
                        </div>
                      </div>
                    ) : (
                      <>
                        {renderCompiledBriefContent()}
                        {review.replyHistory.map((diff) => (
                          <div
                            key={`${diff.fromVersion}-${diff.toVersion}-${diff.appliedAt}`}
                            className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden"
                          >
                            <div className="bg-[#121214] px-4 py-2.5 border-b border-[#323238] flex items-center justify-between">
                              <span className="font-mono text-xs text-[#ECECEF]">
                                ~/diff_v{diff.fromVersion}_to_v{diff.toVersion}.patch
                              </span>
                              <span className="font-mono text-[10px] font-bold bg-[#3CD07A] text-[#0B0B0B] px-2.5 py-0.5 rounded-[3px]">
                                {diff.previousGate.status} -&gt; {diff.newGate.status}
                              </span>
                            </div>
                            <div className="p-5 space-y-3">
                              <div className="font-mono text-xs font-bold uppercase text-[#FFD400]">
                                Collapsed Items ({diff.resolved.length}):
                              </div>
                              {diff.resolved.map((entry) => (
                                <div
                                  key={entry.itemId}
                                  className="rounded-[5px] border border-[#323238] bg-[#0E0E10] p-3 space-y-1"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-[10px] font-bold line-through bg-[#EC5B82] text-[#0B0B0B] px-1.5 py-0.5 rounded-[3px]">
                                      {entry.previousLabel}
                                    </span>
                                    <span className="font-mono text-xs font-bold">-&gt;</span>
                                    <LabelBadge label={entry.newLabel} />
                                    <span className="font-display font-bold text-sm">
                                      {entry.title}
                                    </span>
                                  </div>
                                  <div className="font-mono text-xs text-[#3CD07A]">
                                    + verified reply receipt: &ldquo;{entry.replyQuote}&rdquo;
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                ) : null}

                {/* TAB 3: ONE-TAP A/B/C COLLAPSE QUESTION PACK */}
                {primaryTab === 'questions' ? (
                  <div className="space-y-4">
                    <div className="bg-[#161619] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
                      <div className="bg-[#121214] px-4 py-2.5 border-b border-[#323238] font-mono text-xs text-[#ECECEF]">
                        ~/question_pack.md &mdash; Prioritised Blocking-First A/B/C Questions
                      </div>
                      <div className="p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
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
                                className={`font-mono text-xs font-bold px-3 py-1.5 rounded-[5px] border cursor-pointer ${
                                  qFormat === fmt
                                    ? 'bg-[#FFD400] text-[#0B0B0B] border-[#0B0B0B]'
                                    : 'bg-[#0E0E10] text-[#F5F7F0] border-[#32323B]'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Languages className="w-4 h-4 text-[#FFD400]" />
                            <button
                              type="button"
                              onClick={() => setQTone('en')}
                              className={`font-mono text-xs font-bold px-2.5 py-1 rounded-[4px] border cursor-pointer ${
                                qTone === 'en'
                                  ? 'bg-[#FFD400] text-[#0B0B0B] border-[#0B0B0B]'
                                  : 'bg-[#0E0E10] text-[#F5F7F0] border-[#32323B]'
                              }`}
                            >
                              English
                            </button>
                            <button
                              type="button"
                              onClick={() => setQTone('hinglish')}
                              className={`font-mono text-xs font-bold px-2.5 py-1 rounded-[4px] border cursor-pointer ${
                                qTone === 'hinglish'
                                  ? 'bg-[#3CD07A] text-[#0B0B0B] border-[#0B0B0B]'
                                  : 'bg-[#0E0E10] text-[#F5F7F0] border-[#32323B]'
                              }`}
                            >
                              Hinglish
                            </button>
                          </div>
                        </div>

                        <div className="bg-[#0E0E10] text-[#ECECEF] rounded-[6px] border border-[#32323B] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                          {formattedQuestionText}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="font-mono text-xs font-bold text-[#D4D4DC]">
                            {review.questions.filter((q) => q.selected).length} of{' '}
                            {review.questions.length} questions included
                          </span>
                          <BrutalButton
                            variant="yellow"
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
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                            Copy{' '}
                            {qFormat === 'whatsapp'
                              ? 'WhatsApp'
                              : qFormat === 'email'
                                ? 'Email'
                                : 'Markdown'}{' '}
                            Pack
                          </BrutalButton>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {review.questions.length === 0 ? (
                        <div className="rounded-[8px] border-2 border-[#0B0B0B] bg-[#3CD07A] text-[#0B0B0B] p-5 font-mono text-sm font-bold">
                          Zero open questions remain — every decision has a verified receipt!
                        </div>
                      ) : (
                        review.questions.map((q) => (
                          <div
                            key={q.id}
                            className={`bg-[#161619] text-[#F5F7F0] rounded-[8px] border-2 border-[#34343C] p-4 space-y-2.5 ${
                              q.selected ? 'shadow-[4px_4px_0_#000000]' : 'opacity-60'
                            }`}
                          >
                            <label className="flex items-start gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={q.selected}
                                onChange={() => handleToggleQuestion(q.id)}
                                className="mt-1 w-4 h-4 accent-[#FFD400]"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                  <span className="font-mono text-xs font-bold bg-[#FFD400] text-[#0B0B0B] px-1.5 py-0.5 rounded-[3px]">
                                    Q{q.number}
                                  </span>
                                  <span className="font-mono text-[10px] font-bold uppercase bg-[#0E0E10] text-[#F5F5F0] px-1.5 py-0.5 rounded-[3px] border border-[#32323B]">
                                    {CATEGORY_META[q.category].shortLabel}
                                  </span>
                                  {q.blocking ? (
                                    <span className="font-mono text-[10px] font-bold uppercase bg-[#EC5B82] text-[#0B0B0B] px-1.5 py-0.5 rounded-[3px]">
                                      BLOCKING FIRST
                                    </span>
                                  ) : null}
                                </div>
                                <p className="font-display font-bold text-base">
                                  {qTone === 'hinglish' ? q.promptHinglish : q.promptEn}
                                </p>
                              </div>
                            </label>
                    ))}
                  </div>
                </TerminalWindow>
              ) : null}

                            <div className="grid grid-cols-1 gap-1.5 pl-6">
                              {q.options.map((opt) => (
                                <div
                                  key={opt.key}
                                  className="font-mono text-xs bg-[#0E0E10] text-[#F5F5F0] rounded-[4px] border border-[#2E2E34] px-2.5 py-1.5 flex items-baseline gap-2"
                                >
                                  <span className="font-bold bg-[#27272A] text-[#FFD400] px-1.5 py-0.5 rounded-[3px] text-[10px]">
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
                {primaryTab === 'reply' ? (
                  <div className="space-y-5">
                    <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2px] border-[#0B0B0B] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
                      <div className="bg-[#161619] text-[#ECECEF] px-4 py-2.5 border-b-2 border-[#0B0B0B] font-mono text-xs">
                        ~/reply_loop.md &mdash; Paste Client Answers -&gt; Compile Brief v
                        {review.version + 1} + Diff
                      </div>
                      <div className="p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold">
                            Paste the client&rsquo;s WhatsApp or email reply (option codes like{' '}
                            <span className="font-mono bg-[#161619] text-[#FFD400] px-1.5 py-0.5 rounded-[3px]">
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
                          className="w-full p-3.5 bg-[#121214] text-[#F4F4F5] rounded-[6px] border-2 border-[#0B0B0B] font-mono text-xs sm:text-sm leading-relaxed"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="font-mono text-[11px] font-semibold text-[#27272A]">
                            Every collapsed item stores the client&rsquo;s exact reply phrase as its
                            new verified receipt.
                          </span>
                          <BrutalButton
                            variant="yellow"
                            size="md"
                            onClick={() => handleApplyReply()}
                          >
                            <RefreshCw className="w-4 h-4" />
                            Apply Reply -&gt; Brief v{review.version + 1}
                          </BrutalButton>
                        </div>
                      </div>
                    </div>

                    {review.replyHistory.length === 0 ? (
                      <div className="bg-[#161619] border-2 border-[#ECE7DC] rounded-[10px] text-[#F5F7F0] p-6 space-y-2">
                        <h3 className="font-display font-bold text-lg">
                          No client replies applied yet
                        </h3>
                        <p className="text-sm text-[#A1A1AA]">
                          Copy the A/B/C Question Pack, send it to your client, and paste their
                          answer above. UnFOG will collapse Missing/Unclear items into Confirmed
                          receipts and generate Brief v2 + a patch diff.
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Quick Bottom Engine & Save Strip */}
                <div className="bg-[#161619] border-2 border-[#34343C] rounded-[8px] text-[#ECECEF] p-3.5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <BookmarkCheck className="w-4 h-4 text-[#FFD400]" />
                    Engine: {review.providerLabel} &middot; {review.processingMs}ms
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="text-[#FFD400] underline font-bold cursor-pointer hover:text-[#FFFFFF]"
                  >
                    Save to Local Drafts Vault
                  </button>
                </div>
              </div>
            </div>
          )}
    </section>
  );
}
