"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "@/components/ui/Link";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  ArrowUp,
  Square,
  SquarePen,
  PanelLeft,
  PanelLeftClose,
  Search,
  Trash2,
  Pencil,
  Check,
  Copy,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  ArrowDown,
  ChevronDown,
  Building2,
  Calendar,
  Calculator,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Compass,
  Wrench,
  SlidersHorizontal,
  ExternalLink,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CornerQuarterMandalas, DiagonalCornerBlooms } from "@/components/ui/AlponaPattern";
import { formatBDT } from "@/lib/public-events-shared";
import { useAuth } from "@/lib/firebase/auth-context";
import { getFirebaseConfig } from "@/lib/firebase/config";
import { dispatchStateAction, fetchDatabaseState } from "@/lib/client-api";
import { PARTNER_VENUES } from "@/lib/venues-catalog";
import type { VenueRequest } from "@/lib/types";
import {
  buildFallbackRagResponse,
  mapDocsToRagItems,
  retrieveTopContext,
  type RagContextItem,
  type RagMode,
  type RagSourceItem,
} from "../../../api/rag-chat";

export interface AIMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  structuredRfq?: Partial<VenueRequest>;
  savedRfqId?: string;
  savedToAccount?: boolean;
  dispatchedCount?: number;
  sources?: RagSourceItem[];
  followUps?: string[];
  feedback?: "up" | "down";
  budgetBreakdown?: {
    venue: number;
    soundLighting: number;
    catering: number;
    stageFabrication: number;
    contingency: number;
    total: number;
  };
  timestamp: string;
}

interface ChatThread {
  id: string;
  title: string;
  mode: RagMode;
  messages: AIMessage[];
  createdAt: string;
  updatedAt: string;
}

const MODE_OPTIONS: Array<{
  id: RagMode;
  label: string;
  shortLabel: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "auto",
    label: "Auto · Smart Chat & RAG",
    shortLabel: "Ayojon AI",
    desc: "Natural conversation + automatic event, pricing & RFQ lookup",
    icon: Sparkles,
  },
  {
    id: "planner",
    label: "Event & Budget Architect",
    shortLabel: "Budget Architect",
    desc: "Detailed BDT splits, production pillars & Managed Firm RFQs",
    icon: Calculator,
  },
  {
    id: "explorer",
    label: "Live Catalog Explorer",
    shortLabel: "Catalog Explorer",
    desc: "Search published Ayojon events & campus gatherings",
    icon: Compass,
  },
  {
    id: "coach",
    label: "Pricing & Ops Coach",
    shortLabel: "Pricing & Ops",
    desc: "5% Self-Serve vs 12%/8% Managed Firm quotes & logistics",
    icon: Wrench,
  },
];

const STARTER_CARDS: Array<{
  title: string;
  subtitle: string;
  mode: RagMode;
  query: string;
}> = [
  {
    title: "Plan a 500-student DIU/BUET Campus Tech Fest",
    subtitle: "BDT budget split, 8% campus fee & QR gate checklist",
    mode: "planner",
    query:
      "Plan a 500-student university tech fest in Dhaka with BDT budget split, 8% campus management fee estimate, and offline QR gate check-in.",
  },
  {
    title: "Estimate a Managed Event Firm quote",
    subtitle: "Decor, lighting/AV, security, seating & printings breakdown",
    mode: "planner",
    query:
      "Estimate an itemized Managed Event Firm quotation for 450 guests in Dhaka including venue decoration, lighting, security, tables & chairs, printings, and gate maintenance.",
  },
  {
    title: "Recommend events happening in Dhaka",
    subtitle: "Free & paid concerts, workshops, and campus fests on Ayojon",
    mode: "explorer",
    query: "What upcoming free and paid events are currently listed on Ayojon in Dhaka?",
  },
  {
    title: "Compare Self-Serve 5% vs. Managed Firm pricing",
    subtitle: "Hosting plans, 12%/8% fee & 30%/50%/20% milestones",
    mode: "coach",
    query:
      "Compare Ayojon's 5% Self-Serve Organizer ticketing against the Managed Event Firm (10% ticketing + 12% or 8% campus management fee and 30/50/20 milestones).",
  },
];

function createEmptyThread(mode: RagMode = "auto"): ChatThread {
  const now = new Date().toISOString();
  return {
    id: `thr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: "New Chat",
    mode,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function isSameDay(isoA: string, isoB: string): boolean {
  return isoA.slice(0, 10) === isoB.slice(0, 10);
}

function renderInlineFormatted(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded-md bg-canvas-alt px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700 border border-line"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FormattedChatText({ text, isUser }: { text: string; isUser: boolean }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line === "---" || line === "***") {
          return <hr key={idx} className="border-line my-2" />;
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="text-base font-bold tracking-tight text-ink pt-1.5">
              {renderInlineFormatted(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-sm sm:text-base font-bold tracking-tight text-ink pt-1">
              {renderInlineFormatted(line.slice(4))}
            </h4>
          );
        }
        const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (orderedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-0.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700 border border-brand-200">
                {orderedMatch[1]}
              </span>
              <span className="flex-1">{renderInlineFormatted(orderedMatch[2])}</span>
            </div>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span
                className={`mt-2 size-1.5 rounded-full shrink-0 ${
                  isUser ? "bg-brand-600" : "bg-brand-500"
                }`}
              />
              <span className="flex-1">{renderInlineFormatted(line.slice(2))}</span>
            </div>
          );
        }
        if (line.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-brand-400 bg-canvas-alt/60 rounded-r-xl pl-3.5 pr-3 py-2 italic text-ink-muted"
            >
              {renderInlineFormatted(line.slice(2).replace(/^\*|\*$/g, ""))}
            </blockquote>
          );
        }
        return <p key={idx}>{renderInlineFormatted(line)}</p>;
      })}
    </div>
  );
}

interface AIAssistantWidgetProps {
  onTransferToRfq?: (rfq: Partial<VenueRequest>) => void;
  standalone?: boolean;
  fullPage?: boolean;
}

export function AIAssistantWidget({
  onTransferToRfq,
  standalone = false,
  fullPage = false,
}: AIAssistantWidgetProps) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const threadsStorageKey = currentUser?.uid
    ? `aayojon_ai_threads_v2_${currentUser.uid}`
    : null;
  const legacyStorageKey = currentUser?.uid
    ? `aayojon_ai_chat_history_${currentUser.uid}`
    : null;

  const [threads, setThreads] = useState<ChatThread[]>(() => [createEmptyThread("auto")]);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(Boolean(fullPage));
  const [threadSearch, setThreadSearch] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");

  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [promptMenuOpen, setPromptMenuOpen] = useState(false);

  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [broadcastingMsgId, setBroadcastingMsgId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const modeMenuRef = useRef<HTMLDivElement>(null);

  // Restore saved threads per user (migrating legacy v1 chat if present)
  useEffect(() => {
    if (!threadsStorageKey) {
      const fresh = createEmptyThread("auto");
      setThreads([fresh]);
      setActiveThreadId(fresh.id);
      setLoadedKey(null);
      return;
    }

    try {
      const rawV2 = window.localStorage.getItem(threadsStorageKey);
      if (rawV2) {
        const parsed = JSON.parse(rawV2) as ChatThread[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setThreads(parsed);
          setActiveThreadId(parsed[0].id);
          setLoadedKey(threadsStorageKey);
          return;
        }
      }

      if (legacyStorageKey) {
        const rawV1 = window.localStorage.getItem(legacyStorageKey);
        if (rawV1) {
          const parsedV1 = JSON.parse(rawV1) as AIMessage[];
          const meaningful = Array.isArray(parsedV1)
            ? parsedV1.filter((m) => m.id !== "msg-welcome")
            : [];
          if (meaningful.length > 0) {
            const firstUser = meaningful.find((m) => m.sender === "user")?.text || "Saved Plan";
            const migrated: ChatThread = {
              id: `thr-migrated-${Date.now().toString(36)}`,
              title: firstUser.slice(0, 42),
              mode: "auto",
              messages: meaningful,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            setThreads([migrated]);
            setActiveThreadId(migrated.id);
            setLoadedKey(threadsStorageKey);
            return;
          }
        }
      }
    } catch {
      // Ignore storage parsing errors
    }

    const fresh = createEmptyThread("auto");
    setThreads([fresh]);
    setActiveThreadId(fresh.id);
    setLoadedKey(threadsStorageKey);
  }, [threadsStorageKey, legacyStorageKey]);

  // Persist threads on change
  useEffect(() => {
    if (!threadsStorageKey || loadedKey !== threadsStorageKey) return;
    try {
      window.localStorage.setItem(threadsStorageKey, JSON.stringify(threads.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [threads, threadsStorageKey, loadedKey]);

  // Close mode menu on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (modeMenuRef.current && !modeMenuRef.current.contains(e.target as Node)) {
        setModeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Cleanup timers/abort on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

  const activeThread = useMemo(() => {
    return threads.find((t) => t.id === activeThreadId) || threads[0];
  }, [threads, activeThreadId]);

  const activeModeMeta = useMemo(() => {
    return MODE_OPTIONS.find((m) => m.id === (activeThread?.mode || "auto")) || MODE_OPTIONS[0];
  }, [activeThread?.mode]);

  const firstName = useMemo(() => {
    const name = currentUser?.displayName || currentUser?.email?.split("@")[0] || "Organizer";
    return name.split(" ")[0];
  }, [currentUser?.displayName, currentUser?.email]);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  useEffect(() => {
    resizeTextarea(textareaRef.current);
  }, [input]);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeThread?.messages.length, isGenerating, streamingText]);

  const handleScrollContainer = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 120);
  };

  const updateActiveThread = (updater: (t: ChatThread) => ChatThread) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === (activeThread?.id || activeThreadId) ? updater(t) : t))
    );
  };

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setStreamingMsgId(null);
    setStreamingText("");
    setIsGenerating(false);
  };

  const handleNewChat = (presetMode?: RagMode) => {
    handleStopGeneration();
    const fresh = createEmptyThread(presetMode || activeThread?.mode || "auto");
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(fresh.id);
    setInput("");
    setModeMenuOpen(false);
    setPromptMenuOpen(false);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleDeleteThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = threads.filter((t) => t.id !== threadId);
    if (remaining.length === 0) {
      const fresh = createEmptyThread("auto");
      setThreads([fresh]);
      setActiveThreadId(fresh.id);
    } else {
      setThreads(remaining);
      if (activeThreadId === threadId) {
        setActiveThreadId(remaining[0].id);
      }
    }
  };

  const handleSaveRename = (threadId: string) => {
    const clean = renameText.trim();
    if (clean) {
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, title: clean.slice(0, 60) } : t))
      );
    }
    setRenamingId(null);
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const streamRevealMessage = (msgId: string, fullText: string) => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (fullText.length < 40) {
      setStreamingMsgId(null);
      setStreamingText("");
      setIsGenerating(false);
      return;
    }

    let cursor = 0;
    const step = Math.max(8, Math.ceil(fullText.length / 26));
    setStreamingMsgId(msgId);
    setStreamingText(fullText.slice(0, step));
    cursor = step;

    streamTimerRef.current = window.setInterval(() => {
      cursor += step;
      if (cursor >= fullText.length) {
        if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setStreamingMsgId(null);
        setStreamingText("");
        setIsGenerating(false);
      } else {
        setStreamingText(fullText.slice(0, cursor));
      }
    }, 18);
  };

  const runAssistantTurn = async (
    query: string,
    modeOverride?: RagMode,
    baseMessagesOverride?: AIMessage[]
  ) => {
    const thread = activeThread || createEmptyThread("auto");
    const effectiveMode = modeOverride || thread.mode || "auto";
    const priorMessages = baseMessagesOverride ?? thread.messages;

    const userMsg: AIMessage = {
      id: `usr-${Date.now().toString(36)}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = baseMessagesOverride ? [...priorMessages] : [...priorMessages, userMsg];
    const shouldAutoTitle = thread.title === "New Chat" || priorMessages.length === 0;
    const nowIso = new Date().toISOString();

    setThreads((prev) =>
      prev.map((t) =>
        t.id === thread.id
          ? {
              ...t,
              title: shouldAutoTitle ? query.slice(0, 42) + (query.length > 42 ? "…" : "") : t.title,
              mode: effectiveMode,
              messages: nextMessages,
              updatedAt: nowIso,
            }
          : t
      )
    );
    setIsGenerating(true);

    const historyPayload = nextMessages.slice(-6).map((m) => ({ sender: m.sender, text: m.text }));
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let responseData: {
      replyText?: string;
      budgetBreakdown?: AIMessage["budgetBreakdown"];
      structuredRfq?: Partial<VenueRequest>;
      sources?: RagSourceItem[];
      followUps?: string[];
    } | null = null;

    let catalogItems: RagContextItem[] = [];
    try {
      const db = await fetchDatabaseState();
      catalogItems = mapDocsToRagItems({
        venues: db.venue_profiles,
        partnerVenues: PARTNER_VENUES,
        venueDocs: db.venues,
        vendors: db.vendor_services,
        events: db.events,
        ticketTypes: db.ticket_types,
      });
    } catch {
      catalogItems = mapDocsToRagItems({ partnerVenues: PARTNER_VENUES });
    }

    try {
      const ragRes = await fetch("/api/rag-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          query,
          mode: effectiveMode,
          history: historyPayload,
          projectId: getFirebaseConfig().projectId || "",
          fallbackItems: catalogItems,
        }),
      });
      const ct = ragRes.headers.get("content-type") || "";
      if (ragRes.ok && ct.includes("application/json")) {
        responseData = await ragRes.json();
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setIsGenerating(false);
        return;
      }
      // Static hosting / offline fallback proceeds below
    }

    if (controller.signal.aborted) {
      setIsGenerating(false);
      return;
    }

    if (!responseData?.replyText) {
      try {
        const combinedContext = [
          ...nextMessages
            .filter((m) => m.sender === "user")
            .slice(-4)
            .map((m) => m.text),
          query,
        ].join(" ");
        const isFollowUpModification =
          nextMessages.length > 1 &&
          /\b(move|switch|change|update|make|adjust|increase|reduce|same)\b/i.test(query);
        const retrievalQuery = isFollowUpModification ? combinedContext : query;
        const retrieved = retrieveTopContext(retrievalQuery, catalogItems, 6, effectiveMode);
        responseData = buildFallbackRagResponse(query, retrieved, combinedContext, effectiveMode);
      } catch {
        responseData = buildFallbackRagResponse(query, [], query, effectiveMode);
      }
    }

    const aiMsg: AIMessage = {
      id: `ai-${Date.now().toString(36)}`,
      sender: "ai",
      text: responseData?.replyText || "How can I help plan your next event on Aayojon?",
      structuredRfq: responseData?.structuredRfq,
      savedToAccount: false,
      budgetBreakdown: responseData?.budgetBreakdown,
      sources: responseData?.sources,
      followUps: responseData?.followUps,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    updateActiveThread((t) => ({
      ...t,
      messages: [...nextMessages, aiMsg],
      updatedAt: new Date().toISOString(),
    }));
    abortControllerRef.current = null;
    streamRevealMessage(aiMsg.id, aiMsg.text);
  };

  const handleSend = (textToSend?: string, modeOverride?: RagMode) => {
    const query = (textToSend ?? input).trim();
    if (!query || isGenerating) return;
    if (!textToSend) {
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }
    setPromptMenuOpen(false);
    void runAssistantTurn(query, modeOverride);
  };

  const handleRegenerateLast = () => {
    if (!activeThread || isGenerating) return;
    const msgs = [...activeThread.messages];
    const last = msgs[msgs.length - 1];
    if (!last || last.sender !== "ai") return;
    const withoutLastAi = msgs.slice(0, -1);
    const lastUser = [...withoutLastAi].reverse().find((m) => m.sender === "user");
    if (!lastUser) return;
    void runAssistantTurn(lastUser.text, activeThread.mode, withoutLastAi);
  };

  const updateMessageRfq = (
    msgId: string,
    updater: (rfq: Partial<VenueRequest>) => Partial<VenueRequest>
  ) => {
    updateActiveThread((t) => ({
      ...t,
      messages: t.messages.map((m) =>
        m.id === msgId && m.structuredRfq
          ? { ...m, structuredRfq: updater(m.structuredRfq) }
          : m
      ),
    }));
  };

  const handleFeedback = (msgId: string, vote: "up" | "down") => {
    updateActiveThread((t) => ({
      ...t,
      messages: t.messages.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === vote ? undefined : vote } : m
      ),
    }));
  };

  const handleConfirmAndBroadcastRfq = async (msgId: string) => {
    const target = activeThread?.messages.find((m) => m.id === msgId);
    if (!target?.structuredRfq || !currentUser?.uid || broadcastingMsgId) return;

    setBroadcastingMsgId(msgId);
    try {
      const defaultDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
      const rfqCity = target.structuredRfq.location_requirements?.city?.trim() || "Dhaka";
      const rfqPayload = {
        ...target.structuredRfq,
        event_date: target.structuredRfq.event_date?.trim() || defaultDate,
        start_time: target.structuredRfq.start_time?.trim() || "09:00",
        end_time: target.structuredRfq.end_time?.trim() || "21:00",
        organizer_user_id: currentUser.uid,
        additional_services: target.structuredRfq.additional_services || [],
        target_provider_ids: target.structuredRfq.target_provider_ids || [],
        attachments: target.structuredRfq.attachments || [],
        location_requirements: {
          ...(target.structuredRfq.location_requirements || {}),
          city: rfqCity,
          preferred_areas: target.structuredRfq.location_requirements?.preferred_areas?.length
            ? target.structuredRfq.location_requirements.preferred_areas
            : [rfqCity],
          indoor_outdoor: target.structuredRfq.location_requirements?.indoor_outdoor || "INDOOR",
          required_facilities: target.structuredRfq.location_requirements?.required_facilities?.length
            ? target.structuredRfq.location_requirements.required_facilities
            : ["AC", "GENERATOR"],
        },
        status: "SUBMITTED",
      };
      const res = (await dispatchStateAction(
        "SUBMIT_VENUE_RFQ",
        rfqPayload,
        currentUser.uid
      )) as { result?: VenueRequest };

      if (res?.result?.id) {
        const dispatchedCount = res.result.target_provider_ids?.length || 0;
        updateActiveThread((t) => ({
          ...t,
          messages: t.messages.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  savedRfqId: res.result!.id,
                  savedToAccount: true,
                  dispatchedCount,
                  structuredRfq: res.result,
                }
              : m
          ),
        }));
      }
    } catch (err) {
      console.warn("[AI Assistant] RFQ broadcast error:", err);
    } finally {
      setBroadcastingMsgId(null);
    }
  };

  const handleApplyRfq = (rfqData?: Partial<VenueRequest>) => {
    if (!rfqData) return;
    if (onTransferToRfq) {
      onTransferToRfq(rfqData);
    } else {
      try {
        sessionStorage.setItem("aayojon_ai_prefilled_rfq", JSON.stringify(rfqData));
      } catch {
        // ignore
      }
      navigate("/organizer?rfq=new");
    }
  };

  if (!currentUser) {
    return (
      <div className="relative mx-auto max-w-xl my-10 overflow-hidden rounded-card border border-line bg-surface/95 p-8 text-center shadow-card backdrop-blur-md space-y-4 dark:border-[#60A5FA]/30 dark:bg-[#18181B]/95">
        <DiagonalCornerBlooms className="text-[#1E40AF]/20 dark:text-[#93C5FD]/34" />
        <div className="relative z-10 mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/45 dark:text-[#60A5FA]">
          <Sparkles className="size-6" />
        </div>
        <div className="relative z-10 space-y-1.5">
          <h3 className="text-lg font-bold text-ink">Sign In Required for Ayojon AI</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Sign in to chat with our live-DB RAG planner, keep multi-thread planning history, and send plans straight to a Live RFQ.
          </p>
        </div>
        <Link
          href="/login?returnUrl=/ai-event-assistant"
          className="btn-aurora relative z-10 inline-flex items-center gap-2 rounded-btn px-5 py-2.5 text-xs font-semibold transition"
        >
          <span>Sign In to Continue</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  const todayIso = new Date().toISOString();
  const filteredThreads = threads.filter((t) =>
    !threadSearch.trim()
      ? true
      : t.title.toLowerCase().includes(threadSearch.toLowerCase()) ||
        t.messages.some((m) => m.text.toLowerCase().includes(threadSearch.toLowerCase()))
  );
  const todayThreads = filteredThreads.filter((t) => isSameDay(t.updatedAt, todayIso));
  const earlierThreads = filteredThreads.filter((t) => !isSameDay(t.updatedAt, todayIso));
  const currentMessages = activeThread?.messages || [];
  const hasMessages = currentMessages.length > 0;

  return (
    <div
      className={`relative flex w-full overflow-hidden bg-transparent ${
        fullPage
          ? "flex-1 min-h-0"
          : standalone
          ? "h-[calc(100dvh-10rem)] min-h-[500px] max-h-[760px] rounded-card border border-line shadow-card"
          : "h-full min-h-[480px] rounded-card border border-line shadow-card"
      }`}
    >
      {/* MOBILE SIDEBAR BACKDROP */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* CHATGPT-STYLE THREAD SIDEBAR */}
      {sidebarOpen && (
        <aside
          aria-label="Conversation history"
          className="fixed md:static inset-y-0 left-0 z-40 w-72 shrink-0 flex flex-col border-r border-line bg-canvas-alt/70 backdrop-blur-md"
        >
          <div className="flex items-center justify-between px-3 py-3 border-b border-line/70">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="flex size-9 items-center justify-center rounded-xl text-ink-muted hover:bg-surface hover:text-ink transition cursor-pointer"
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              <PanelLeftClose className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNewChat()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:border-brand-300 hover:text-brand-700 transition cursor-pointer"
            >
              <SquarePen className="size-3.5 text-brand-600" />
              <span>New chat</span>
            </button>
          </div>

          <div className="p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-3.5 text-ink-muted" />
              <input
                type="text"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search chats..."
                className="h-9 w-full rounded-xl border border-line bg-surface pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
            {[
              { label: "Today", list: todayThreads },
              { label: "Previous", list: earlierThreads },
            ].map(
              (group) =>
                group.list.length > 0 && (
                  <div key={group.label} className="space-y-1">
                    <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                      {group.label}
                    </p>
                    {group.list.map((thr) => {
                      const isActive = thr.id === activeThread?.id;
                      const hasRfq = thr.messages.some((m) => Boolean(m.structuredRfq));
                      return (
                        <div
                          key={thr.id}
                          onClick={() => {
                            if (renamingId === thr.id) return;
                            handleStopGeneration();
                            setActiveThreadId(thr.id);
                            if (typeof window !== "undefined" && window.innerWidth < 768) {
                              setSidebarOpen(false);
                            }
                          }}
                          className={`group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition cursor-pointer ${
                            isActive
                              ? "bg-surface text-ink font-semibold shadow-2xs border border-line"
                              : "text-ink-muted hover:bg-surface/70 hover:text-ink"
                          }`}
                        >
                          {renamingId === thr.id ? (
                            <div className="flex flex-1 items-center gap-1">
                              <input
                                type="text"
                                autoFocus
                                value={renameText}
                                onChange={(e) => setRenameText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveRename(thr.id);
                                  if (e.key === "Escape") setRenamingId(null);
                                }}
                                className="flex-1 min-w-0 rounded-lg border border-brand-400 bg-surface px-2 py-0.5 text-xs text-ink focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveRename(thr.id)}
                                className="p-1 text-emerald-600 hover:text-emerald-700"
                                aria-label="Save title"
                              >
                                <Check className="size-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex min-w-0 flex-1 items-center gap-2">
                                <MessageSquare className="size-3.5 shrink-0 text-brand-600/80" />
                                <span className="truncate">{thr.title}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {hasRfq && (
                                  <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-700 border border-brand-200">
                                    RFQ
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenamingId(thr.id);
                                    setRenameText(thr.title);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-ink-muted hover:text-ink transition cursor-pointer"
                                  aria-label={`Rename ${thr.title}`}
                                >
                                  <Pencil className="size-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteThread(thr.id, e)}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-ink-muted hover:text-danger transition cursor-pointer"
                                  aria-label={`Delete ${thr.title}`}
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
            )}
          </div>

          <div className="border-t border-line/70 p-3 space-y-2 text-[11px]">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="size-2 rounded-full bg-emerald-500" />
                Live Catalog RAG
              </span>
              <span className="font-mono text-[10px]">BDT · GPT UI</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/services#quote-builder"
                className="flex items-center justify-center gap-1 rounded-lg border border-line bg-surface py-1.5 font-semibold text-ink-muted hover:text-brand-700 hover:border-brand-300 transition"
              >
                <Building2 className="size-3" />
                <span>Live RFQ</span>
              </Link>
              <Link
                href="/organizer"
                className="flex items-center justify-center gap-1 rounded-lg border border-line bg-surface py-1.5 font-semibold text-ink-muted hover:text-brand-700 hover:border-brand-300 transition"
              >
                <SlidersHorizontal className="size-3" />
                <span>Studio</span>
              </Link>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN CHAT WORKSPACE */}
      <div className="relative flex flex-1 min-w-0 flex-col bg-transparent">
        {/* TOP MINIMAL HEADER */}
        <header className="flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-line/60 bg-surface/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-2 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex size-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted hover:text-ink hover:bg-canvas-alt transition cursor-pointer"
                aria-label="Open chat history"
                title="Open chat history"
              >
                <PanelLeft className="size-4" />
              </button>
            )}

            <div className="relative" ref={modeMenuRef}>
              <button
                type="button"
                onClick={() => setModeMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-bold text-ink hover:bg-canvas-alt transition cursor-pointer"
                aria-expanded={modeMenuOpen}
              >
                <span className="flex size-6 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <activeModeMeta.icon className="size-3.5" />
                </span>
                <span>{activeModeMeta.shortLabel}</span>
                <ChevronDown className="size-3.5 text-ink-muted" />
              </button>

              {modeMenuOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-72 rounded-2xl border border-line bg-surface p-1.5 shadow-pop z-30">
                  {MODE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = activeModeMeta.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          updateActiveThread((t) => ({ ...t, mode: opt.id }));
                          setModeMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                          selected ? "bg-brand-50 text-brand-700" : "hover:bg-canvas-alt text-ink"
                        }`}
                      >
                        <Icon className="size-4 mt-0.5 shrink-0 text-brand-600" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>{opt.label}</span>
                            {selected && <Check className="size-3.5 text-brand-600" />}
                          </div>
                          <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {hasMessages && (
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    "full-thread",
                    currentMessages
                      .map((m) => `${m.sender === "user" ? "You" : "Aayojon AI"}: ${m.text}`)
                      .join("\n\n")
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink hover:bg-canvas-alt transition cursor-pointer"
                aria-label="Copy conversation"
              >
                {copiedId === "full-thread" ? (
                  <>
                    <Check className="size-3.5 text-emerald-600" />
                    <span className="hidden sm:inline text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    <span className="hidden sm:inline">Copy chat</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNewChat()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-canvas-alt transition cursor-pointer"
              aria-label="New chat"
            >
              <SquarePen className="size-3.5 text-brand-600" />
              <span className="hidden sm:inline">New chat</span>
            </button>
          </div>
        </header>

        {/* SCROLLABLE MESSAGE STREAM OR ZERO-STATE WELCOME */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScrollContainer}
          className="flex-1 overflow-y-auto px-3 sm:px-6"
        >
          {!hasMessages ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center py-6 sm:py-10">
              <div className="relative w-full overflow-hidden rounded-3xl border border-line bg-surface/90 p-6 sm:p-8 shadow-card backdrop-blur-md dark:border-[#60A5FA]/30 dark:bg-[#18181B]/90">
                <CornerQuarterMandalas className="text-[#1E40AF]/20 dark:text-[#93C5FD]/34" />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="btn-aurora flex size-12 items-center justify-center rounded-2xl mb-4">
                    <Sparkles className="size-6" />
                  </div>
                  <h2 className="text-center text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                    What event are we planning, {firstName}?
                  </h2>
                  <p className="mt-2 max-w-lg text-center text-xs sm:text-sm text-ink-muted">
                    Ask naturally in English or mention your city, guest count, and event style — backed by live Ayojon events, Managed Firm packages, and Bangladesh BDT benchmarks.
                  </p>

                  <div className="mt-7 grid w-full grid-cols-1 sm:grid-cols-2 gap-3">
                    {STARTER_CARDS.map((card) => (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => handleSend(card.query, card.mode)}
                        className="group rounded-2xl border border-line bg-surface/95 p-4 text-left shadow-2xs hover:border-brand-400 hover:bg-canvas-alt/60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-[#60A5FA]/45 transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-ink group-hover:text-brand-700 dark:group-hover:text-[#93C5FD]">
                            {card.title}
                          </span>
                          <ArrowRight className="size-3.5 shrink-0 text-ink-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">{card.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl py-6 space-y-6">
              {currentMessages.map((msg, idx) => {
                const isUser = msg.sender === "user";
                const isLatestAi = !isUser && idx === currentMessages.length - 1;
                const displayText =
                  streamingMsgId === msg.id ? streamingText : msg.text;

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-[75%] rounded-3xl border border-line bg-canvas-alt px-4 py-2.5 text-sm text-ink shadow-2xs">
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  );
                }

                const budgetTotal = msg.budgetBreakdown?.total || 1;

                return (
                  <div key={msg.id} className="flex items-start gap-3 sm:gap-4">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-brand-700 mt-0.5">
                      <Sparkles className="size-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-3.5">
                      {/* BORDERLESS EDITORIAL RESPONSE TEXT */}
                      <div className="text-ink">
                        <FormattedChatText text={displayText} isUser={false} />
                        {streamingMsgId === msg.id && (
                          <span className="inline-block h-4 w-1.5 align-middle bg-brand-600 animate-pulse ml-1" />
                        )}
                      </div>

                      {/* LIVE DB GROUNDED SOURCES */}
                      {msg.sources && msg.sources.length > 0 && streamingMsgId !== msg.id && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[11px] font-semibold text-ink-muted mr-1">
                            Sources:
                          </span>
                          {msg.sources.map((src, sIdx) => (
                            <Link
                              key={`${src.name}-${sIdx}`}
                              href={src.href}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-alt/70 px-2.5 py-1 text-[11px] font-medium text-ink hover:border-brand-300 hover:text-brand-700 transition"
                            >
                              {src.kind === "event" ? (
                                <Calendar className="size-3 text-brand-600" />
                              ) : (
                                <Building2 className="size-3 text-brand-600" />
                              )}
                              <span className="truncate max-w-[180px]">{src.name}</span>
                              <span className="text-[10px] text-ink-muted">· {src.meta}</span>
                              <ExternalLink className="size-2.5 text-ink-muted" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* VISUAL BUDGET BREAKDOWN CARD */}
                      {msg.budgetBreakdown && streamingMsgId !== msg.id && (
                        <div className="rounded-2xl border border-line bg-canvas-alt/40 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-xs flex items-center gap-1.5 text-ink">
                              <Calculator className="size-4 text-brand-600" />
                              Estimated Budget Allocation
                            </span>
                            <span className="font-extrabold text-sm text-brand-700">
                              {formatBDT(msg.budgetBreakdown.total)}
                            </span>
                          </div>

                          {/* Proportional Horizontal Bar */}
                          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface border border-line">
                            <div
                              style={{
                                width: `${Math.max(8, Math.round((msg.budgetBreakdown.venue / budgetTotal) * 100))}%`,
                              }}
                              className="bg-brand-600"
                              title="Venue"
                            />
                            <div
                              style={{
                                width: `${Math.max(5, Math.round((msg.budgetBreakdown.catering / budgetTotal) * 100))}%`,
                              }}
                              className="bg-violet"
                              title="Catering"
                            />
                            <div
                              style={{
                                width: `${Math.max(5, Math.round((msg.budgetBreakdown.soundLighting / budgetTotal) * 100))}%`,
                              }}
                              className="bg-pink"
                              title="Sound & Lighting"
                            />
                            <div
                              style={{
                                width: `${Math.max(4, Math.round(((msg.budgetBreakdown.stageFabrication + msg.budgetBreakdown.contingency) / budgetTotal) * 100))}%`,
                              }}
                              className="bg-amber-500"
                              title="Stage & Contingency"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <div className="flex justify-between rounded-xl border border-line bg-surface px-3 py-2">
                              <span className="text-ink-muted">Auditorium / Hall</span>
                              <span className="font-semibold">{formatBDT(msg.budgetBreakdown.venue)}</span>
                            </div>
                            <div className="flex justify-between rounded-xl border border-line bg-surface px-3 py-2">
                              <span className="text-ink-muted">Catering &amp; Meals</span>
                              <span className="font-semibold">{formatBDT(msg.budgetBreakdown.catering)}</span>
                            </div>
                            <div className="flex justify-between rounded-xl border border-line bg-surface px-3 py-2">
                              <span className="text-ink-muted">Sound &amp; Lighting</span>
                              <span className="font-semibold">{formatBDT(msg.budgetBreakdown.soundLighting)}</span>
                            </div>
                            <div className="flex justify-between rounded-xl border border-line bg-surface px-3 py-2">
                              <span className="text-ink-muted">Stage Fabrication</span>
                              <span className="font-semibold">{formatBDT(msg.budgetBreakdown.stageFabrication)}</span>
                            </div>
                          </div>

                          <div className="text-[11px] text-ink-muted flex items-center gap-1.5">
                            <ShieldCheck className="size-3.5 text-emerald-600 shrink-0" />
                            <span>
                              Includes ৳{msg.budgetBreakdown.contingency.toLocaleString()} contingency for standby generator diesel &amp; overtime buffer.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* EDITABLE RFQ ARTIFACT CARD */}
                      {msg.structuredRfq && streamingMsgId !== msg.id && (
                        <div className="rounded-2xl border border-brand-300 bg-surface p-4 shadow-xs space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge tone={msg.savedToAccount ? "success" : "brand"}>
                              {msg.savedToAccount
                                ? `✓ Sent to ${msg.dispatchedCount || 0} Providers`
                                : "Editable RFQ Draft"}
                            </Badge>
                            <span className="text-[11px] text-ink-muted font-mono">
                              {msg.savedRfqId
                                ? `Ref: ${msg.savedRfqId}`
                                : msg.structuredRfq.location_requirements?.city || "Dhaka"}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-ink">
                              {msg.structuredRfq.event_title}
                            </h4>
                            <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
                              {msg.structuredRfq.description}
                            </p>
                          </div>

                          {!msg.savedToAccount ? (
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold uppercase text-ink-muted">
                                  City
                                </span>
                                <select
                                  value={msg.structuredRfq.location_requirements?.city || "Dhaka"}
                                  onChange={(e) =>
                                    updateMessageRfq(msg.id, (rfq) => ({
                                      ...rfq,
                                      location_requirements: {
                                        ...(rfq.location_requirements || {
                                          preferred_areas: [e.target.value],
                                          indoor_outdoor: "INDOOR",
                                          required_facilities: ["AC", "GENERATOR"],
                                        }),
                                        city: e.target.value,
                                      },
                                    }))
                                  }
                                  className="h-9 w-full rounded-xl border border-line bg-canvas-alt px-2.5 text-xs font-medium text-ink focus:border-brand-600 focus:outline-none"
                                >
                                  {["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"].map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold uppercase text-ink-muted">
                                  Event Date
                                </span>
                                <input
                                  type="date"
                                  value={
                                    msg.structuredRfq.event_date ||
                                    new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10)
                                  }
                                  onChange={(e) =>
                                    updateMessageRfq(msg.id, (rfq) => ({
                                      ...rfq,
                                      event_date: e.target.value,
                                    }))
                                  }
                                  className="h-9 w-full rounded-xl border border-line bg-canvas-alt px-2.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                                />
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold uppercase text-ink-muted">
                                  Guests
                                </span>
                                <input
                                  type="number"
                                  min={10}
                                  max={10000}
                                  value={msg.structuredRfq.expected_guests || 200}
                                  onChange={(e) => {
                                    const val = Math.max(
                                      10,
                                      parseInt(e.target.value || "200", 10) || 200
                                    );
                                    updateMessageRfq(msg.id, (rfq) => ({
                                      ...rfq,
                                      expected_guests: val,
                                      event_title: rfq.event_title
                                        ? rfq.event_title.replace(/\(\d+\s+Guests\)/i, `(${val} Guests)`)
                                        : rfq.event_title,
                                    }));
                                  }}
                                  className="h-9 w-full rounded-xl border border-line bg-canvas-alt px-2.5 text-xs font-semibold text-ink focus:border-brand-600 focus:outline-none"
                                />
                              </label>
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold uppercase text-ink-muted">
                                  Budget (৳)
                                </span>
                                <input
                                  type="number"
                                  min={1000}
                                  step={1000}
                                  value={msg.structuredRfq.budget?.total_budget_bdt || 0}
                                  onChange={(e) => {
                                    const totalVal = Math.max(
                                      1000,
                                      parseInt(e.target.value || "50000", 10) || 50000
                                    );
                                    updateMessageRfq(msg.id, (rfq) => ({
                                      ...rfq,
                                      budget: {
                                        ...(rfq.budget || { flexible: true }),
                                        total_budget_bdt: totalVal,
                                      },
                                    }));
                                  }}
                                  className="h-9 w-full rounded-xl border border-line bg-canvas-alt px-2.5 text-xs font-semibold text-brand-700 focus:border-brand-600 focus:outline-none"
                                />
                              </label>
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 bg-canvas-alt rounded-xl border border-line">
                              <div>
                                <span className="block text-[10px] text-ink-muted">Guests</span>
                                <span className="font-bold text-ink">
                                  {msg.structuredRfq.expected_guests}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-ink-muted">Date · City</span>
                                <span className="font-bold text-ink truncate block px-1">
                                  {[
                                    msg.structuredRfq.event_date,
                                    msg.structuredRfq.location_requirements?.city,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ") || "Dhaka"}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-ink-muted">Budget</span>
                                <span className="font-bold text-brand-700">
                                  {formatBDT(msg.structuredRfq.budget?.total_budget_bdt || 0)}
                                </span>
                              </div>
                            </div>
                          )}

                          {msg.savedToAccount ? (
                            <Button
                              variant="primary"
                              size="sm"
                              className="w-full gap-2"
                              onClick={() => handleApplyRfq(msg.structuredRfq)}
                            >
                              <span>Open Saved RFQ in Studio</span>
                              <ArrowRight className="size-3.5" />
                            </Button>
                          ) : (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button
                                variant="primary"
                                size="sm"
                                loading={broadcastingMsgId === msg.id}
                                className="flex-1 gap-2"
                                onClick={() => handleConfirmAndBroadcastRfq(msg.id)}
                              >
                                <CheckCircle2 className="size-3.5" />
                                <span>Confirm &amp; Broadcast to Providers</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1.5"
                                onClick={() => handleApplyRfq(msg.structuredRfq)}
                              >
                                <span>Edit in Full Builder</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* MESSAGE ACTION BAR */}
                      {streamingMsgId !== msg.id && (
                        <div className="flex flex-wrap items-center gap-1 text-[11px] text-ink-muted pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleCopyText(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-canvas-alt hover:text-ink transition cursor-pointer"
                            aria-label="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="size-3.5 text-emerald-600" />
                                <span className="text-emerald-700 font-medium">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="size-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {isLatestAi && !isGenerating && (
                            <button
                              type="button"
                              onClick={handleRegenerateLast}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-canvas-alt hover:text-ink transition cursor-pointer"
                              aria-label="Regenerate response"
                            >
                              <RotateCcw className="size-3.5" />
                              <span>Regenerate</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, "up")}
                            className={`rounded-lg p-1.5 transition cursor-pointer ${
                              msg.feedback === "up"
                                ? "bg-brand-50 text-brand-700"
                                : "hover:bg-canvas-alt hover:text-ink"
                            }`}
                            aria-label="Helpful response"
                          >
                            <ThumbsUp className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, "down")}
                            className={`rounded-lg p-1.5 transition cursor-pointer ${
                              msg.feedback === "down"
                                ? "bg-rose-50 text-rose-700"
                                : "hover:bg-canvas-alt hover:text-ink"
                            }`}
                            aria-label="Needs improvement"
                          >
                            <ThumbsDown className="size-3.5" />
                          </button>

                          <Link
                            href="/services#quote-builder"
                            className="ml-auto inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50/80 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100/80 dark:border-[#60A5FA]/35 dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]"
                          >
                            <span>Send Plan to Live RFQ</span>
                            <ArrowRight className="size-3" aria-hidden />
                          </Link>

                          <span className="text-[10px] text-ink-muted">
                            {msg.timestamp}
                          </span>
                        </div>
                      )}

                      {/* CONTEXTUAL FOLLOW-UP CHIPS ON LATEST RESPONSE */}
                      {isLatestAi &&
                        !isGenerating &&
                        msg.followUps &&
                        msg.followUps.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.followUps.map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                onClick={() => handleSend(fq)}
                                className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-brand-300 hover:bg-canvas-alt hover:text-brand-700 transition cursor-pointer"
                              >
                                {fq}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}

              {/* THINKING INDICATOR BEFORE RESPONSE ARRIVES */}
              {isGenerating && !streamingMsgId && (
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-brand-700">
                    <Sparkles className="size-4 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-2 pt-1.5 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-brand-600 animate-bounce" />
                      <span className="size-1.5 rounded-full bg-violet animate-bounce [animation-delay:0.15s]" />
                      <span className="size-1.5 rounded-full bg-pink animate-bounce [animation-delay:0.3s]" />
                    </span>
                    <span>Searching live Aayojon events &amp; venues...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* FLOATING SCROLL TO BOTTOM BUTTON */}
        {showScrollBottom && (
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            className="absolute bottom-28 right-6 z-20 flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-md hover:border-brand-300 hover:text-brand-700 transition cursor-pointer"
            aria-label="Scroll to latest message"
          >
            <ArrowDown className="size-4" />
          </button>
        )}

        {/* CHATGPT FLOATING PILL COMPOSER */}
        <div className="px-3 sm:px-6 pb-3 pt-2 bg-gradient-to-t from-surface via-surface to-transparent">
          <div className="relative mx-auto max-w-3xl">
            {promptMenuOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-full sm:w-96 rounded-2xl border border-line bg-surface p-2 shadow-pop z-30 space-y-1">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Quick Planning Prompts
                  </span>
                  <button
                    type="button"
                    onClick={() => setPromptMenuOpen(false)}
                    className="p-0.5 text-ink-muted hover:text-ink"
                    aria-label="Close prompts"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                {STARTER_CARDS.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => handleSend(p.query, p.mode)}
                    className="w-full rounded-xl px-3 py-2 text-left text-xs hover:bg-canvas-alt transition cursor-pointer"
                  >
                    <p className="font-semibold text-ink">{p.title}</p>
                    <p className="text-[11px] text-ink-muted">{p.subtitle}</p>
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isGenerating) handleStopGeneration();
                else handleSend();
              }}
              className="rounded-3xl border border-line bg-surface px-3.5 sm:px-4 pt-2.5 pb-2 shadow-card focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!isGenerating) handleSend();
                  }
                }}
                placeholder="Ask Ayojon AI anything about events, BDT budgets, or Managed Firm RFQs..."
                className="w-full resize-none bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none max-h-40 leading-relaxed"
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPromptMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas-alt px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-brand-700 hover:border-brand-300 transition cursor-pointer"
                  >
                    <Sparkles className="size-3 text-brand-600" />
                    <span>Prompts</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = MODE_OPTIONS.findIndex((m) => m.id === activeModeMeta.id);
                      const next = MODE_OPTIONS[(idx + 1) % MODE_OPTIONS.length];
                      updateActiveThread((t) => ({ ...t, mode: next.id }));
                    }}
                    className="hidden sm:inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:text-ink transition cursor-pointer"
                    title="Click to cycle AI assistant focus mode"
                  >
                    <span>Mode: {activeModeMeta.shortLabel}</span>
                  </button>
                </div>

                {isGenerating ? (
                  <button
                    type="submit"
                    className="flex size-8 items-center justify-center rounded-full bg-ink text-white hover:bg-ink/85 transition cursor-pointer"
                    aria-label="Stop generating"
                    title="Stop generating"
                  >
                    <Square className="size-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className={`flex size-8 items-center justify-center rounded-full transition ${
                      input.trim()
                        ? "btn-aurora cursor-pointer"
                        : "bg-canvas-alt text-ink-muted/50 cursor-not-allowed"
                    }`}
                    aria-label="Send message"
                    title="Send message"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                )}
              </div>
            </form>

            <p className="mt-1.5 text-center text-[10px] sm:text-[11px] text-ink-muted">
              Aayojon AI grounds answers in live events &amp; verified Bangladesh partner venues. Confirm dates &amp; quotes before broadcasting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
