import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  List,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  ScrollText,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from "lucide-react";
import { DiagramLightbox, DiagramPreviewItem, toDiagramVariantSrc } from "@/components/present/DiagramLightbox";
import { PresentNavBar } from "@/components/present/PresentNavBar";
import {
  BookPage,
  SrsBlock,
  TocEntry,
  buildSrsBook,
  searchSrsBook,
  tokenizeInline,
} from "@/components/present/SrsBookParser";
import { cn } from "@/lib/ui/cn";

type ViewMode = "spread" | "single" | "scroll";
type DrawerTab = "chapters" | "search" | "bookmarks";

interface TurnState {
  dir: 1 | -1;
  fromCursor: number;
  toCursor: number;
  frontPage?: BookPage;
  backPage?: BookPage;
}

const STORAGE_LAST_PAGE = "aayojon_srs_last_page";
const STORAGE_BOOKMARKS = "aayojon_srs_bookmarks";

function readStoredNumber(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = Number(raw || "0");
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function readStoredBookmarks(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((n) => Number(n))
      .filter((n) => Number.isFinite(n) && n >= 1)
      .sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function playPageTurnSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.09;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1450;
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.onended = () => {
      void ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio context restrictions gracefully.
  }
}

function HighlightedSpan({ text, query }: { text: string; query?: string }) {
  const q = query?.trim();
  if (!q || q.length < 2) return <>{text}</>;
  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  if (!lowerText.includes(lowerQ)) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let idx = lowerText.indexOf(lowerQ, cursor);
  let key = 0;
  while (idx !== -1) {
    if (idx > cursor) parts.push(text.slice(cursor, idx));
    parts.push(
      <mark key={key++} className="rounded bg-brand-100 px-0.5 font-semibold text-ink">
        {text.slice(idx, idx + q.length)}
      </mark>
    );
    cursor = idx + q.length;
    idx = lowerText.indexOf(lowerQ, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

function RichTextWithCode({ text, highlightQuery }: { text: string; highlightQuery?: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length >= 2 ? (
          <code
            key={i}
            className="break-words rounded border border-brand-100 bg-brand-50 px-1 py-0.5 font-mono text-[0.84em] font-semibold text-brand-700"
          >
            <HighlightedSpan text={part.slice(1, -1)} query={highlightQuery} />
          </code>
        ) : (
          <React.Fragment key={i}>
            <HighlightedSpan text={part} query={highlightQuery} />
          </React.Fragment>
        )
      )}
    </>
  );
}

function InlineRichText({ text, highlightQuery }: { text: string; highlightQuery?: string }) {
  const tokens = useMemo(() => tokenizeInline(text), [text]);
  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.type === "bold") {
          return (
            <strong key={i} className="font-bold text-ink">
              <RichTextWithCode text={tok.value} highlightQuery={highlightQuery} />
            </strong>
          );
        }
        if (tok.type === "italic") {
          return (
            <em key={i} className="italic">
              <RichTextWithCode text={tok.value} highlightQuery={highlightQuery} />
            </em>
          );
        }
        if (tok.type === "code") {
          return (
            <code
              key={i}
              className="break-words rounded border border-brand-100 bg-brand-50 px-1 py-0.5 font-mono text-[0.84em] font-semibold text-brand-700"
            >
              <HighlightedSpan text={tok.value} query={highlightQuery} />
            </code>
          );
        }
        if (tok.type === "link") {
          const isCsv = tok.href.endsWith(".csv");
          return (
            <a
              key={i}
              href={tok.href}
              target={tok.href.startsWith("#") ? undefined : "_blank"}
              rel={tok.href.startsWith("#") ? undefined : "noopener noreferrer"}
              download={isCsv ? "" : undefined}
              className="inline-flex items-center gap-1 break-words font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-600"
            >
              {isCsv && <FileSpreadsheet className="inline size-3.5 shrink-0" />}
              <HighlightedSpan text={tok.label} query={highlightQuery} />
            </a>
          );
        }
        return (
          <React.Fragment key={i}>
            <HighlightedSpan text={tok.value} query={highlightQuery} />
          </React.Fragment>
        );
      })}
    </>
  );
}

function resolveContentsItemTarget(
  item: string,
  tocEntries?: TocEntry[],
  orderedIndex?: number
): TocEntry | undefined {
  if (!tocEntries || tocEntries.length === 0) return undefined;
  const plain = item.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*]/g, "").trim();
  const subMatch = plain.match(/^(\d+(?:\.\d+)+)\b/);
  if (subMatch) {
    const code = subMatch[1];
    const hit = tocEntries.find(
      (e) =>
        e.title.startsWith(`${code} `) ||
        e.title.startsWith(`${code}.`) ||
        e.title.toLowerCase() === code
    );
    if (hit) return hit;
  }

  const topMatch = plain.match(/^(\d+)\.\s+/);
  if (topMatch) {
    const chapNum = topMatch[1];
    const topHit = tocEntries.find((e) => e.level === 2 && e.title.startsWith(`${chapNum}. `));
    if (topHit) return topHit;
  }

  const labelOnly = plain
    .replace(/\([^)]*\)/g, "")
    .replace(/^\d+\.\s*/, "")
    .trim()
    .toLowerCase();
  if (labelOnly.length >= 3) {
    const byName = tocEntries.find((e) => {
      const normalized = e.title.replace(/^\d+(\.\d+)?\.?\s*/, "").trim().toLowerCase();
      return normalized.startsWith(labelOnly) || labelOnly.startsWith(normalized);
    });
    if (byName) return byName;
  }

  if (orderedIndex !== undefined) {
    return tocEntries.find((e) => e.level === 2 && e.title.startsWith(`${orderedIndex}. `));
  }
  return undefined;
}

function SrsBlocksRenderer({
  blocks,
  onZoomDiagram,
  highlightQuery,
  isContentsPage = false,
  tocEntries,
  onJumpToPage,
  bwDiagrams = false,
}: {
  blocks: SrsBlock[];
  onZoomDiagram?: (item: DiagramPreviewItem) => void;
  highlightQuery?: string;
  isContentsPage?: boolean;
  tocEntries?: TocEntry[];
  onJumpToPage?: (pageNumber: number) => void;
  bwDiagrams?: boolean;
}) {
  return (
    <div className="space-y-2.5">
      {blocks.map((block, idx) => {
        switch (block.kind) {
          case "heading": {
            if (block.level === 2) {
              return (
                <h2
                  key={idx}
                  className="mt-1 border-b-2 border-brand-600/80 pb-1.5 text-[17.5px] font-bold tracking-tight text-ink uppercase"
                >
                  <InlineRichText text={block.text} highlightQuery={highlightQuery} />
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={idx} className="mt-1.5 text-[15px] font-bold text-brand-700">
                  <InlineRichText text={block.text} highlightQuery={highlightQuery} />
                </h3>
              );
            }
            if (block.level === 4) {
              return (
                <h4 key={idx} className="mt-1 text-[13.5px] font-bold italic text-ink underline decoration-brand-200 underline-offset-4">
                  <InlineRichText text={block.text} highlightQuery={highlightQuery} />
                </h4>
              );
            }
            return (
              <h5 key={idx} className="mt-1 text-[12px] font-bold tracking-wide text-ink-muted uppercase">
                <InlineRichText text={block.text} highlightQuery={highlightQuery} />
              </h5>
            );
          }

          case "paragraph":
            return (
              <p key={idx} className="break-words text-justify leading-[1.56] text-ink">
                <InlineRichText text={block.text} highlightQuery={highlightQuery} />
              </p>
            );

          case "list":
            return block.ordered ? (
              <ol
                key={idx}
                start={block.startIndex ?? 1}
                className="ml-5 list-decimal space-y-1 text-ink"
              >
                {block.items.map((item, ii) => {
                  const target =
                    isContentsPage && onJumpToPage
                      ? resolveContentsItemTarget(item, tocEntries, (block.startIndex ?? 1) + ii)
                      : undefined;
                  return (
                    <li key={ii} className="break-words pl-1 leading-[1.5]">
                      {target && onJumpToPage ? (
                        <button
                          type="button"
                          onClick={() => onJumpToPage(target.pageNumber)}
                          className="group flex w-full items-baseline justify-between gap-2 rounded-md px-1.5 py-0.5 text-left transition hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
                        >
                          <span className="min-w-0 flex-1">
                            <InlineRichText text={item} highlightQuery={highlightQuery} />
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-bold text-brand-700/75 group-hover:text-brand-700">
                            p.{target.pageNumber}
                          </span>
                        </button>
                      ) : (
                        <InlineRichText text={item} highlightQuery={highlightQuery} />
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <ul key={idx} className="ml-5 list-disc space-y-1 text-ink">
                {block.items.map((item, ii) => {
                  const target =
                    isContentsPage && onJumpToPage
                      ? resolveContentsItemTarget(item, tocEntries)
                      : undefined;
                  return (
                    <li key={ii} className="break-words pl-1 leading-[1.5]">
                      {target && onJumpToPage ? (
                        <button
                          type="button"
                          onClick={() => onJumpToPage(target.pageNumber)}
                          className="group flex w-full items-baseline justify-between gap-2 rounded-md px-1.5 py-0.5 text-left transition hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
                        >
                          <span className="min-w-0 flex-1">
                            <InlineRichText text={item} highlightQuery={highlightQuery} />
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-bold text-brand-700/75 group-hover:text-brand-700">
                            p.{target.pageNumber}
                          </span>
                        </button>
                      ) : (
                        <InlineRichText text={item} highlightQuery={highlightQuery} />
                      )}
                    </li>
                  );
                })}
              </ul>
            );

          case "table":
            return (
              <div key={idx} className="my-2 w-full min-w-0 overflow-hidden rounded-md border border-brand-200/90 bg-white">
                {block.continued && (
                  <div className="border-b border-brand-100 bg-brand-50 px-2.5 py-0.5 text-[10.5px] font-semibold italic text-brand-700">
                    Table (continued)
                  </div>
                )}
                <table className="w-full table-fixed border-collapse text-left text-[11px] leading-snug">
                  <thead>
                    <tr className="bg-brand-50">
                      {block.headers.map((h, hi) => (
                        <th key={hi} className="break-words border-b border-r border-brand-200/80 px-2 py-1.5 font-bold text-ink last:border-r-0">
                          <InlineRichText text={h} highlightQuery={highlightQuery} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className={ri % 2 === 1 ? "bg-canvas-alt/45" : "bg-white"}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="break-words border-b border-r border-line px-2 py-1.5 align-top text-ink last:border-r-0">
                            <InlineRichText text={cell} highlightQuery={highlightQuery} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "code":
            return (
              <pre
                key={idx}
                className="my-2 w-full min-w-0 overflow-x-auto rounded-md border border-brand-200 bg-canvas-alt p-2.5 font-mono text-[10.5px] leading-relaxed text-ink"
              >
                <code>{block.code}</code>
              </pre>
            );

          case "diagram": {
            const diagramSrc = toDiagramVariantSrc(block.src, Boolean(bwDiagrams));
            return (
              <figure key={idx} className="my-2 rounded-lg border border-line bg-white p-2 shadow-2xs">
                <button
                  type="button"
                  onClick={() => onZoomDiagram?.({ src: diagramSrc, caption: block.alt })}
                  className={cn(
                    "group relative block w-full overflow-hidden rounded bg-white text-center",
                    onZoomDiagram ? "cursor-zoom-in" : "cursor-default"
                  )}
                >
                  <img
                    src={diagramSrc}
                    alt={block.alt}
                    className="mx-auto block h-auto max-h-[295px] w-full object-contain"
                  />
                  {onZoomDiagram && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 font-sans text-[10.5px] font-semibold text-brand-700 group-hover:bg-brand-600 group-hover:text-white">
                      <ZoomIn className="size-3" />
                      Click to Zoom Diagram
                    </span>
                  )}
                </button>
                <figcaption className="mt-1 text-center text-[11.5px] font-bold text-ink">
                  {block.alt}
                </figcaption>
              </figure>
            );
          }

          case "hr":
            return <hr key={idx} className="my-2 border-t border-line" />;
        }
      })}
    </div>
  );
}

function BookPaperLeaf({
  page,
  totalPages,
  fontScale,
  side = "single",
  onZoomDiagram,
  onCornerPrev,
  onCornerNext,
  isBookmarked = false,
  onToggleBookmark,
  highlightQuery,
  tocEntries,
  onJumpToPage,
  disableOverflowScroll = false,
  isPrint = false,
  bwDiagrams = false,
}: {
  page?: BookPage;
  totalPages: number;
  fontScale: number;
  side?: "left" | "right" | "single";
  onZoomDiagram?: (item: DiagramPreviewItem) => void;
  onCornerPrev?: () => void;
  onCornerNext?: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (pageNumber: number) => void;
  highlightQuery?: string;
  tocEntries?: TocEntry[];
  onJumpToPage?: (pageNumber: number) => void;
  disableOverflowScroll?: boolean;
  isPrint?: boolean;
  bwDiagrams?: boolean;
}) {
  const allowZoomScroll = !disableOverflowScroll && fontScale > 13.5;

  return (
    <article
      style={{
        fontFamily: "'Times New Roman', Times, Georgia, serif",
        fontSize: `${fontScale}px`,
      }}
      className={cn(
        "relative flex w-full min-w-0 shrink-0 flex-col justify-between bg-canvas px-7 py-5 text-ink sm:px-8 sm:py-5",
        !isPrint && "min-h-[660px] lg:h-[720px] lg:w-[580px]",
        side === "left" && "rounded-l-2xl border-r border-brand-200/80",
        side === "right" && "rounded-r-2xl",
        side === "single" && "rounded-2xl border border-brand-200"
      )}
    >
      {/* Satin Bookmark Ribbon when page is bookmarked */}
      {isBookmarked && page && !isPrint && (
        <div
          aria-label={`Page ${page.pageNumber} bookmarked`}
          className="book-ribbon pointer-events-none absolute top-0 right-7 z-20 h-7 w-4 bg-brand-600 shadow-xs"
        />
      )}

      {/* Realistic Spine Gutter Shading */}
      {side === "left" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10"
          style={{
            background: "linear-gradient(270deg, rgba(36,20,59,0.09) 0%, rgba(109,40,217,0.025) 50%, transparent 100%)",
          }}
        />
      )}
      {side === "right" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10"
          style={{
            background: "linear-gradient(90deg, rgba(36,20,59,0.09) 0%, rgba(109,40,217,0.025) 50%, transparent 100%)",
          }}
        />
      )}

      {/* Uniform Running Header */}
      <div className="shrink-0">
        <div className="mb-3 flex items-center justify-between gap-2 border-b-2 border-double border-brand-200 pb-2 text-[10.5px] font-bold tracking-widest text-ink-muted uppercase">
          {side === "left" ? (
            <>
              <span className="truncate">Aayojon — Software Requirements Specification</span>
              <div className="flex shrink-0 items-center gap-2">
                {page && onToggleBookmark && !isPrint && (
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(page.pageNumber)}
                    title={isBookmarked ? "Remove bookmark" : "Bookmark this page"}
                    aria-label={isBookmarked ? `Remove bookmark on page ${page.pageNumber}` : `Bookmark page ${page.pageNumber}`}
                    className={cn(
                      "rounded p-0.5 transition cursor-pointer",
                      isBookmarked ? "text-brand-600" : "text-ink-muted/65 hover:text-brand-700"
                    )}
                  >
                    <Bookmark className={cn("size-3.5", isBookmarked && "fill-brand-600")} />
                  </button>
                )}
                <span className="text-brand-700">Folio</span>
              </div>
            </>
          ) : (
            <>
              <span className="min-w-0 truncate">{page?.chapterTitle || "Endleaf"}</span>
              <div className="flex shrink-0 items-center gap-2">
                {page && onToggleBookmark && !isPrint && (
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(page.pageNumber)}
                    title={isBookmarked ? "Remove bookmark" : "Bookmark this page"}
                    aria-label={isBookmarked ? `Remove bookmark on page ${page.pageNumber}` : `Bookmark page ${page.pageNumber}`}
                    className={cn(
                      "rounded p-0.5 transition cursor-pointer",
                      isBookmarked ? "text-brand-600" : "text-ink-muted/65 hover:text-brand-700"
                    )}
                  >
                    <Bookmark className={cn("size-3.5", isBookmarked && "fill-brand-600")} />
                  </button>
                )}
                <span className="text-brand-700">SRS Edition</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area (strictly bounded inside fixed 580x760 leaf) */}
      <div
        className={cn(
          "min-h-0 min-w-0 flex-1",
          allowZoomScroll ? "overflow-y-auto pr-1" : "overflow-hidden"
        )}
      >
        {page ? (
          <SrsBlocksRenderer
            blocks={page.blocks}
            onZoomDiagram={onZoomDiagram}
            highlightQuery={highlightQuery}
            isContentsPage={!isPrint && page.chapterTitle === "Contents"}
            tocEntries={tocEntries}
            onJumpToPage={onJumpToPage}
            bwDiagrams={bwDiagrams}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center text-ink-muted">
            <img src="/logo-icon.png" alt="Aayojon" className="h-7 w-auto opacity-75 object-contain" />
            <p className="mt-3 text-xs italic tracking-wider uppercase">
              End of Software Requirements Specification
            </p>
          </div>
        )}
      </div>

      {/* Classic Book Folio Footer */}
      <footer className="relative mt-3 flex shrink-0 items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-ink-muted">
        {side === "left" ? (
          <>
            <span className="text-ink">{page ? `Page ${page.pageNumber}` : ""}</span>
            <span className="font-sans text-[10px] tracking-wider text-brand-700/75 uppercase">
              Aayojon SRS
            </span>
          </>
        ) : side === "right" ? (
          <>
            <span className="font-sans text-[10px] tracking-wider text-brand-700/75 uppercase">
              Page {page?.pageNumber ?? totalPages} of {totalPages}
            </span>
            <span className="text-ink">{page ? `Page ${page.pageNumber}` : ""}</span>
          </>
        ) : (
          <span className="w-full text-center text-ink">
            — Page {page?.pageNumber ?? totalPages} of {totalPages} —
          </span>
        )}
      </footer>

      {/* Tactile Dog-Ear Corner Flip Hotzones */}
      {onCornerPrev && page && page.pageNumber > 1 && (
        <button
          type="button"
          onClick={onCornerPrev}
          aria-label="Flip back to previous spread"
          title="Flip back (←)"
          className="group absolute bottom-0 left-0 z-20 size-12 cursor-pointer overflow-hidden rounded-bl-2xl print:hidden"
        >
          <span className="book-corner-curl-left block size-full origin-bottom-left opacity-0 transition-all duration-200 group-hover:scale-105 group-hover:opacity-100" />
        </button>
      )}
      {onCornerNext && page && page.pageNumber < totalPages && (
        <button
          type="button"
          onClick={onCornerNext}
          aria-label="Flip forward to next spread"
          title="Flip page (→)"
          className="group absolute right-0 bottom-0 z-20 size-12 cursor-pointer overflow-hidden rounded-br-2xl print:hidden"
        >
          <span className="book-corner-curl-right block size-full origin-bottom-right opacity-0 transition-all duration-200 group-hover:scale-105 group-hover:opacity-100" />
        </button>
      )}
    </article>
  );
}

export function PresentSrsPage() {
  const [searchParams] = useSearchParams();
  const [markdown, setMarkdown] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [pageCursor, setPageCursor] = useState(0);
  const [turnState, setTurnState] = useState<TurnState | null>(null);
  const [singleDir, setSingleDir] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("spread");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("chapters");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeHighlight, setActiveHighlight] = useState("");

  const [bookmarks, setBookmarks] = useState<number[]>(() => readStoredBookmarks());
  const [savedLastPage, setSavedLastPage] = useState<number>(() => readStoredNumber(STORAGE_LAST_PAGE));
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpValue, setJumpValue] = useState("");

  const [fontScale, setFontScale] = useState(13);
  const [focusMode, setFocusMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [bwDiagrams, setBwDiagrams] = useState(false);
  const [zoomDiagram, setZoomDiagram] = useState<DiagramPreviewItem | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const jumpInputRef = useRef<HTMLInputElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const initialQueryHandledRef = useRef(false);

  const shouldReduceMotion = useReducedMotion();

  const loadSrs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/present/AYOJON_SRS.md", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setMarkdown(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load SRS book");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSrs();
  }, [loadSrs]);

  const book = useMemo(() => (markdown ? buildSrsBook(markdown) : null), [markdown]);
  const totalPages = book?.pages.length ?? 0;

  const searchHits = useMemo(() => {
    if (!book || searchQuery.trim().length < 2) return [];
    return searchSrsBook(book, searchQuery);
  }, [book, searchQuery]);

  // Apply ?page=N query parameter on initial load
  useEffect(() => {
    if (!book || totalPages === 0 || initialQueryHandledRef.current) return;
    initialQueryHandledRef.current = true;
    const rawPage = Number(searchParams.get("page") || "0");
    if (Number.isFinite(rawPage) && rawPage >= 1) {
      const clamped = Math.min(totalPages, Math.floor(rawPage));
      const normalized = viewMode === "spread" && clamped % 2 === 0 ? Math.max(1, clamped - 1) : clamped;
      setPageCursor(normalized);
    }
  }, [book, totalPages, searchParams, viewMode]);

  // Persist reading position + keep URL ?page=N cleanly in sync
  useEffect(() => {
    if (!book || totalPages === 0) return;
    if (pageCursor > 0) {
      setSavedLastPage(pageCursor);
      try {
        window.localStorage.setItem(STORAGE_LAST_PAGE, String(pageCursor));
      } catch {
        // Ignore storage quota errors.
      }
      if (typeof window !== "undefined") {
        const nextUrl = `${window.location.pathname}?page=${pageCursor}`;
        window.history.replaceState(null, "", nextUrl);
      }
    } else if (typeof window !== "undefined" && initialQueryHandledRef.current) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [book, pageCursor, totalPages]);

  const isSpreadEffective = viewMode === "spread";

  const goToPage = useCallback(
    (targetPage: number, highlightTerm?: string) => {
      if (!book || turnState) return;
      if (highlightTerm !== undefined) {
        setActiveHighlight(highlightTerm);
      }
      const clamped = Math.max(0, Math.min(totalPages, targetPage));
      let normalized = clamped;
      if (isSpreadEffective && normalized > 0 && normalized % 2 === 0) {
        normalized = Math.max(1, normalized - 1);
      }
      if (normalized === pageCursor) return;

      if (soundEnabled) playPageTurnSound();

      if (!isSpreadEffective || pageCursor === 0 || normalized === 0 || shouldReduceMotion) {
        setSingleDir(normalized >= pageCursor ? 1 : -1);
        setPageCursor(normalized);
        return;
      }

      const dir: 1 | -1 = normalized > pageCursor ? 1 : -1;
      if (dir === 1) {
        setTurnState({
          dir: 1,
          fromCursor: pageCursor,
          toCursor: normalized,
          frontPage: book.pages[pageCursor],
          backPage: book.pages[normalized - 1],
        });
      } else {
        setTurnState({
          dir: -1,
          fromCursor: pageCursor,
          toCursor: normalized,
          frontPage: book.pages[normalized],
          backPage: book.pages[pageCursor - 1],
        });
      }
    },
    [book, isSpreadEffective, pageCursor, shouldReduceMotion, soundEnabled, totalPages, turnState]
  );

  const nextStep = useCallback(() => {
    if (!book || turnState) return;
    if (pageCursor === 0) {
      goToPage(1);
      return;
    }
    const step = isSpreadEffective ? 2 : 1;
    if (pageCursor + step <= totalPages) {
      goToPage(pageCursor + step);
    } else if (pageCursor < totalPages && !isSpreadEffective) {
      goToPage(totalPages);
    }
  }, [book, goToPage, isSpreadEffective, pageCursor, totalPages, turnState]);

  const prevStep = useCallback(() => {
    if (pageCursor <= 0 || turnState) return;
    if (pageCursor === 1) {
      goToPage(0);
      return;
    }
    const step = isSpreadEffective ? 2 : 1;
    goToPage(Math.max(1, pageCursor - step));
  }, [goToPage, isSpreadEffective, pageCursor, turnState]);

  const toggleBookmark = useCallback((pageNumber: number) => {
    setBookmarks((prev) => {
      const exists = prev.includes(pageNumber);
      const next = exists
        ? prev.filter((p) => p !== pageNumber)
        : [...prev, pageNumber].sort((a, b) => a - b);
      try {
        window.localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const openSearchDrawer = useCallback(() => {
    setDrawerOpen(true);
    setDrawerTab("search");
    setTimeout(() => searchInputRef.current?.focus(), 40);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (typeof window === "undefined" || zoomDiagram) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchDrawer();
        return;
      }

      const t = e.target;
      const inInput = t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement;

      if (e.key === "Escape") {
        if (inInput && t instanceof HTMLElement) {
          t.blur();
          setJumpOpen(false);
          return;
        }
        if (focusMode) {
          setFocusMode(false);
          return;
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
      }

      if (e.metaKey || e.ctrlKey || e.altKey || inInput) return;

      if (e.key === "/") {
        e.preventDefault();
        openSearchDrawer();
        return;
      }
      if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        setDrawerOpen((v) => !v);
        setDrawerTab("chapters");
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setFocusMode((v) => !v);
        return;
      }

      if (viewMode === "scroll") return;

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        nextStep();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prevStep();
      } else if (e.key === "Home") {
        e.preventDefault();
        goToPage(0);
      } else if (e.key === "End" && totalPages > 0) {
        e.preventDefault();
        goToPage(totalPages);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, focusMode, goToPage, nextStep, openSearchDrawer, prevStep, totalPages, viewMode, zoomDiagram]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartXRef.current === null || viewMode === "scroll") return;
      const endX = e.changedTouches[0]?.clientX;
      if (endX === undefined) return;
      const delta = endX - touchStartXRef.current;
      touchStartXRef.current = null;
      if (delta < -50) nextStep();
      else if (delta > 50) prevStep();
    },
    [nextStep, prevStep, viewMode]
  );

  const spreadBaseLeft = useMemo(() => {
    if (!book || pageCursor <= 0) return undefined;
    if (!turnState) return book.pages[pageCursor - 1];
    if (turnState.dir === 1) return book.pages[turnState.fromCursor - 1];
    return book.pages[turnState.toCursor - 1];
  }, [book, pageCursor, turnState]);

  const spreadBaseRight = useMemo(() => {
    if (!book || pageCursor <= 0 || !isSpreadEffective) return undefined;
    if (!turnState) return book.pages[pageCursor];
    if (turnState.dir === 1) return book.pages[turnState.toCursor];
    return book.pages[turnState.fromCursor];
  }, [book, isSpreadEffective, pageCursor, turnState]);

  const singlePage = pageCursor > 0 && book ? book.pages[pageCursor - 1] : undefined;

  const currentPrimaryPage = isSpreadEffective
    ? spreadBaseLeft?.pageNumber ?? pageCursor
    : singlePage?.pageNumber ?? pageCursor;
  const currentFurthestPage = isSpreadEffective
    ? spreadBaseRight?.pageNumber ?? spreadBaseLeft?.pageNumber ?? pageCursor
    : singlePage?.pageNumber ?? pageCursor;
  const currentChapterTitle =
    (isSpreadEffective ? spreadBaseLeft?.chapterTitle : singlePage?.chapterTitle) || "SRS";
  const progressPct = totalPages > 0 && pageCursor > 0 ? Math.min(100, Math.round((currentFurthestPage / totalPages) * 100)) : 0;

  const isSpreadBookmarked = Boolean(
    (spreadBaseLeft && bookmarks.includes(spreadBaseLeft.pageNumber)) ||
      (spreadBaseRight && bookmarks.includes(spreadBaseRight.pageNumber))
  );

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(jumpValue);
    if (Number.isFinite(target) && target >= 1 && target <= totalPages) {
      goToPage(Math.floor(target));
    }
    setJumpOpen(false);
    setJumpValue("");
  };

  const renderReadingDock = (maxWidthClass: string) => (
    <div className={cn("mx-auto mt-2.5 w-full rounded-2xl border border-line bg-white px-4 py-2 shadow-2xs", maxWidthClass)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={prevStep}
          disabled={Boolean(turnState)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-1.5 text-xs font-bold text-ink transition hover:border-brand-200 hover:bg-brand-50 disabled:opacity-50 cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          <span>{pageCursor === 1 ? "Cover" : "Prev"}</span>
        </button>

        {/* Interactive Scrubber + Progress + Page Jump */}
        <div className="flex min-w-[220px] flex-1 flex-col gap-1 px-1 sm:px-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="max-w-[230px] truncate font-semibold text-ink-muted">
              {currentChapterTitle}
            </span>

            <div className="flex items-center gap-2">
              {jumpOpen ? (
                <form onSubmit={handleJumpSubmit} className="inline-flex items-center gap-1">
                  <input
                    ref={jumpInputRef}
                    type="number"
                    min={1}
                    max={totalPages}
                    value={jumpValue}
                    onChange={(e) => setJumpValue(e.target.value)}
                    placeholder={String(currentPrimaryPage)}
                    aria-label="Go to page number"
                    className="w-14 rounded-lg border border-brand-300 bg-canvas px-1.5 py-0.5 text-center font-mono text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                  >
                    Go
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setJumpValue(String(currentPrimaryPage));
                    setJumpOpen(true);
                    setTimeout(() => jumpInputRef.current?.select(), 20);
                  }}
                  title="Click to jump to any page"
                  className="rounded-md px-1.5 py-0.5 font-mono text-xs font-bold text-ink transition hover:bg-brand-50 hover:text-brand-700 cursor-pointer"
                >
                  {isSpreadEffective && spreadBaseRight
                    ? `Pages ${spreadBaseLeft?.pageNumber}–${spreadBaseRight.pageNumber} of ${totalPages}`
                    : `Page ${currentPrimaryPage} of ${totalPages}`}
                </button>
              )}

              <span className="rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700">
                {progressPct}%
              </span>
            </div>
          </div>

          <input
            type="range"
            min={1}
            max={Math.max(1, totalPages)}
            value={Math.max(1, currentPrimaryPage)}
            onChange={(e) => goToPage(Number(e.target.value))}
            aria-label="Scrub through SRS book pages"
            className="h-1.5 w-full cursor-pointer accent-brand-600"
          />
        </div>

        <div className="flex items-center gap-2">
          {currentPrimaryPage > 0 && (
            <button
              type="button"
              onClick={() => toggleBookmark(currentPrimaryPage)}
              title={isSpreadBookmarked ? "Remove bookmark" : "Bookmark this page"}
              className={cn(
                "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                isSpreadBookmarked
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-line bg-canvas text-ink-muted hover:border-brand-200 hover:text-ink"
              )}
            >
              <Bookmark className={cn("size-3.5", isSpreadBookmarked && "fill-brand-600")} />
              <span className="hidden sm:inline">{isSpreadBookmarked ? "Saved" : "Save"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={nextStep}
            disabled={
              Boolean(turnState) ||
              (isSpreadEffective ? pageCursor + (spreadBaseRight ? 2 : 1) > totalPages : pageCursor >= totalPages)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f0fa] text-ink print:bg-white">
      {!focusMode && (
        <PresentNavBar
          active="srs"
          actions={
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (drawerOpen && drawerTab === "chapters") setDrawerOpen(false);
                  else {
                    setDrawerOpen(true);
                    setDrawerTab("chapters");
                  }
                }}
                title="Chapters, Search & Bookmarks (T)"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                  drawerOpen && drawerTab === "chapters"
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50"
                )}
              >
                <List className="size-3.5" />
                <span>Chapters</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (drawerOpen && drawerTab === "search") setDrawerOpen(false);
                  else openSearchDrawer();
                }}
                title="Search SRS book (/)"
                aria-label="Search SRS book"
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition cursor-pointer",
                  drawerOpen && drawerTab === "search"
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50"
                )}
              >
                <Search className="size-3.5" />
                <span className="hidden 2xl:inline">Search</span>
              </button>

              <div className="hidden items-center rounded-xl border border-line bg-white p-0.5 md:flex">
                {(
                  [
                    ["spread", "Spread"],
                    ["single", "Single"],
                    ["scroll", "Scroll"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setTurnState(null);
                      setViewMode(mode);
                      if (mode !== "scroll" && pageCursor === 0) setPageCursor(1);
                    }}
                    className={cn(
                      "rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer",
                      viewMode === mode
                        ? "bg-brand-600 text-white"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="hidden items-center gap-0.5 rounded-xl border border-line bg-white px-1 py-0.5 sm:flex">
                <button
                  type="button"
                  aria-label="Decrease book font size"
                  onClick={() => setFontScale((s) => Math.max(11.5, s - 0.5))}
                  className="rounded-lg p-1 text-ink hover:bg-brand-50 cursor-pointer"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="px-1 font-mono text-[10.5px] font-bold text-ink-muted">Aa</span>
                <button
                  type="button"
                  aria-label="Increase book font size"
                  onClick={() => setFontScale((s) => Math.min(16, s + 0.5))}
                  className="rounded-lg p-1 text-ink hover:bg-brand-50 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-label={soundEnabled ? "Mute page flip sound" : "Enable gentle page flip sound"}
                title={soundEnabled ? "Page flip sound: ON" : "Page flip sound: OFF"}
                className={cn(
                  "hidden rounded-xl border p-1.5 transition sm:inline-flex cursor-pointer",
                  soundEnabled
                    ? "border-brand-300 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-ink-muted hover:border-brand-200 hover:text-ink"
                )}
              >
                {soundEnabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setFocusMode(true)}
                aria-label="Distraction-free focus reading"
                title="Distraction-free focus reading (F)"
                className="hidden items-center gap-1 rounded-xl border border-line bg-white p-1.5 text-xs font-semibold text-ink hover:border-brand-200 hover:bg-brand-50 sm:inline-flex cursor-pointer"
              >
                <Maximize2 className="size-3.5 text-brand-700" />
              </button>

              <button
                type="button"
                onClick={() => setBwDiagrams((prev) => !prev)}
                aria-pressed={bwDiagrams}
                title="Switch diagrams between Color and Black & White"
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                  bwDiagrams
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50"
                )}
              >
                <span>{bwDiagrams ? "Color Diagrams" : "B&W Diagrams"}</span>
              </button>

              <a
                href="/present/AYOJON_SRS.pdf"
                download="AYOJON_SRS.pdf"
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-brand-200 hover:bg-brand-50"
              >
                <Download className="size-3.5 text-brand-700" />
                <span className="hidden sm:inline">PDF</span>
              </a>

              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="inline-flex items-center gap-1 rounded-xl bg-festive-cta px-2.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 cursor-pointer"
              >
                <Printer className="size-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
            </div>
          }
        />
      )}

      {/* Floating Focus-Mode Pill */}
      {focusMode && (
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={openSearchDrawer}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-card backdrop-blur-xs hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
          >
            <Search className="size-3.5 text-brand-700" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-card backdrop-blur-xs hover:bg-brand-600 hover:text-white cursor-pointer"
          >
            <Minimize2 className="size-3.5" />
            <span>Exit Focus (Esc)</span>
          </button>
        </div>
      )}

      {/* Active Search Highlight Banner */}
      {activeHighlight && pageCursor > 0 && (
        <div className="mx-auto mt-3 flex max-w-[1160px] items-center justify-between rounded-xl border border-brand-200 bg-white/90 px-4 py-1.5 text-xs print:hidden">
          <span className="text-ink-muted">
            Highlighting search matches for{" "}
            <strong className="font-bold text-brand-700">“{activeHighlight}”</strong>
          </span>
          <button
            type="button"
            onClick={() => setActiveHighlight("")}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-semibold text-brand-700 hover:bg-brand-50 cursor-pointer"
          >
            <X className="size-3" />
            Clear
          </button>
        </div>
      )}

      {/* Reading Desk Container */}
      <div
        className={cn(
          "mx-auto flex max-w-[1440px] gap-5 px-3 sm:px-6 print:hidden",
          focusMode ? "py-5" : "py-3"
        )}
      >
        {/* Collapsible Chapters / Search / Bookmarks Drawer */}
        {drawerOpen && book && (
          <aside className="w-76 shrink-0 self-start rounded-2xl border border-line bg-white p-4 shadow-card">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <div className="flex items-center gap-1 rounded-xl bg-canvas p-0.5 text-[11px] font-bold">
                {(
                  [
                    ["chapters", "Chapters", null],
                    ["search", "Search", null],
                    ["bookmarks", "Saved", bookmarks.length || null],
                  ] as const
                ).map(([tabId, label, badge]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setDrawerTab(tabId)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition cursor-pointer",
                      drawerTab === tabId
                        ? "bg-brand-600 text-white"
                        : "text-ink-muted hover:text-ink"
                    )}
                  >
                    <span>{label}</span>
                    {badge !== null && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-[9.5px]",
                          drawerTab === tabId ? "bg-white/25 text-white" : "bg-brand-100 text-brand-700"
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-brand-50 cursor-pointer"
                aria-label="Close reader drawer"
              >
                <X className="size-4" />
              </button>
            </div>

            {drawerTab === "chapters" && (
              <div className="mt-3 max-h-[70vh] space-y-1 overflow-y-auto pr-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("spread");
                    goToPage(0);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-bold transition cursor-pointer",
                    pageCursor === 0 && viewMode !== "scroll"
                      ? "bg-brand-600 text-white"
                      : "text-ink hover:bg-brand-50"
                  )}
                >
                  <span>Cover Page</span>
                  <span className="font-mono text-[10px]">0</span>
                </button>

                {book.toc.map((entry, idx) => {
                  const isActive =
                    viewMode !== "scroll" &&
                    (pageCursor === entry.pageNumber ||
                      (isSpreadEffective && pageCursor + 1 === entry.pageNumber));
                  return (
                    <button
                      key={`${entry.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (viewMode === "scroll") setViewMode("spread");
                        goToPage(entry.pageNumber);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition cursor-pointer",
                        entry.level === 3 && "pl-5 text-[11px]",
                        entry.level === 2 && "font-bold",
                        isActive
                          ? "border-l-2 border-brand-600 bg-brand-50 text-brand-700"
                          : "text-ink hover:bg-brand-50"
                      )}
                    >
                      <span className="truncate">{entry.title}</span>
                      <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                        p.{entry.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {drawerTab === "search" && (
              <div className="mt-3 space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-ink-muted" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search requirements, APIs, ERD..."
                    className="w-full rounded-xl border border-line bg-canvas py-2 pr-7 pl-8 text-xs text-ink placeholder:text-ink-muted focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveHighlight("");
                      }}
                      aria-label="Clear search query"
                      className="absolute top-2 right-2 rounded p-0.5 text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                <div className="max-h-[62vh] space-y-1.5 overflow-y-auto pr-1 text-xs">
                  {searchQuery.trim().length < 2 ? (
                    <p className="py-6 text-center text-[11px] text-ink-muted">
                      Type at least 2 characters to search all {totalPages} pages.
                    </p>
                  ) : searchHits.length === 0 ? (
                    <p className="py-6 text-center text-[11px] text-ink-muted">
                      No matches found for “{searchQuery}”.
                    </p>
                  ) : (
                    searchHits.map((hit) => (
                      <button
                        key={`hit-${hit.pageNumber}`}
                        type="button"
                        onClick={() => {
                          if (viewMode === "scroll") setViewMode("spread");
                          goToPage(hit.pageNumber, searchQuery.trim());
                        }}
                        className="block w-full rounded-xl border border-line/80 bg-canvas/70 p-2.5 text-left transition hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold text-brand-700">
                            {hit.chapterTitle}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-bold text-ink">
                            p.{hit.pageNumber}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                          <HighlightedSpan text={hit.snippet} query={searchQuery} />
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {drawerTab === "bookmarks" && (
              <div className="mt-3 max-h-[68vh] space-y-1.5 overflow-y-auto pr-1 text-xs">
                {bookmarks.length === 0 ? (
                  <div className="py-8 text-center">
                    <Bookmark className="mx-auto size-5 text-brand-300" />
                    <p className="mt-2 text-[11px] text-ink-muted">
                      No bookmarks yet. Click the bookmark icon on any page to save it here.
                    </p>
                  </div>
                ) : (
                  bookmarks.map((pageNum) => {
                    const matched = book.pages[pageNum - 1];
                    return (
                      <div
                        key={`bm-${pageNum}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-canvas/70 px-2.5 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (viewMode === "scroll") setViewMode("spread");
                            goToPage(pageNum);
                          }}
                          className="min-w-0 flex-1 text-left transition hover:text-brand-700 cursor-pointer"
                        >
                          <p className="font-mono text-[11px] font-bold text-brand-700">
                            Page {pageNum}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {matched?.chapterTitle || "SRS Page"}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(pageNum)}
                          aria-label={`Delete bookmark for page ${pageNum}`}
                          className="rounded-lg p-1 text-ink-muted hover:bg-brand-50 hover:text-ink cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </aside>
        )}

        {/* Main Book Viewport */}
        <main className="min-w-0 flex-1">
          {loading && (
            <div className="mx-auto w-full max-w-[580px] rounded-2xl border border-line bg-white p-12 text-center shadow-card lg:h-[720px]">
              <div className="mx-auto size-8 animate-spin rounded-full border-3 border-brand-600 border-t-transparent" />
              <p className="mt-3 font-serif text-sm text-ink-muted">
                Opening Aayojon Software Requirements Specification...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card">
              <h2 className="font-display text-lg font-bold text-ink">Unable to load SRS Book</h2>
              <p className="mt-1 text-sm text-ink-muted">{error}</p>
              <button
                type="button"
                onClick={() => void loadSrs()}
                className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* PAGE 0: HARDBOUND BRAND BOOK COVER (Locked 580x760 leaf dimensions) */}
          {!loading && book && viewMode !== "scroll" && pageCursor === 0 && (
            <div className="mx-auto w-full max-w-[580px] lg:w-[580px]">
              <motion.section
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                style={{ fontFamily: "'Times New Roman', Times, Georgia, serif" }}
                className="bg-festive-wash relative flex w-full flex-col justify-between overflow-hidden rounded-r-3xl rounded-l-lg border border-brand-200 bg-white p-8 shadow-[18px_22px_50px_-14px_rgba(36,20,59,0.22),-7px_0_0_#5b21b6] sm:p-10 lg:h-[720px] lg:w-[580px]"
              >
                <div className="bg-festive-ribbon absolute inset-x-0 top-0 h-2" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#24143b]/10 to-transparent"
                />

                <div className="relative flex flex-1 flex-col justify-between pl-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <img src="/logo.png" alt="Aayojon" className="h-9 w-auto object-contain" />
                    <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 font-sans text-[11px] font-bold tracking-wider text-brand-700 uppercase">
                      {totalPages} Uniform Pages
                    </span>
                  </div>

                  <div className="border-y-2 border-brand-600/85 py-7">
                    <p className="font-sans text-xs font-bold tracking-widest text-brand-700 uppercase">
                      Software Requirements Specification
                    </p>
                    <h1 className="mt-2 text-3xl font-bold leading-tight text-ink">
                      {book.title}
                    </h1>
                    <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
                      Complete engineering reference covering Introduction, Stakeholders, Functional &amp; Non-Functional Requirements, Block Diagrams, Use Cases, DFD Levels 0–1, Activity, 6 Sequence Diagrams, Class Diagram, ERD, Testing, and User Manual.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 rounded-xl border border-brand-200/80 bg-canvas-alt p-4 font-sans text-xs">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">Sections</p>
                      <p className="mt-0.5 font-bold text-ink">1.0 to 11.0</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">Diagrams</p>
                      <p className="mt-0.5 font-bold text-ink">17 Diagrams</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">Test Suites</p>
                      <p className="mt-0.5 font-bold text-ink">3 CSVs · 76 Auto Tests</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 font-sans">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => goToPage(1)}
                        className="inline-flex items-center gap-2 rounded-xl bg-festive-cta px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 cursor-pointer"
                      >
                        <BookOpen className="size-4" />
                        Open Book &amp; Read
                        <ChevronRight className="size-4" />
                      </button>

                      {savedLastPage > 1 && savedLastPage <= totalPages && (
                        <button
                          type="button"
                          onClick={() => goToPage(savedLastPage)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100 cursor-pointer"
                        >
                          <RotateCcw className="size-3.5" />
                          Resume p.{savedLastPage}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setViewMode("scroll")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:border-brand-200 hover:bg-brand-50 cursor-pointer"
                    >
                      <ScrollText className="size-3.5 text-brand-700" />
                      Full Scroll
                    </button>
                  </div>
                </div>
              </motion.section>
            </div>
          )}

          {/* OPEN BOOK SPREAD: STRICTLY FIXED 1160px (580px + 580px) x 760px */}
          {!loading && book && viewMode === "spread" && pageCursor > 0 && (
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative mx-auto w-full max-w-[1184px]"
            >
              {/* Floating Flanking Turn Arrows on Wide Screens */}
              <button
                type="button"
                onClick={prevStep}
                disabled={Boolean(turnState)}
                aria-label="Previous spread"
                title="Previous spread (←)"
                className="hidden xl:flex size-10 items-center justify-center rounded-full border border-brand-200 bg-white/95 text-brand-700 shadow-card transition hover:bg-brand-600 hover:text-white disabled:opacity-35 xl:absolute xl:top-1/2 xl:-left-11 xl:z-30 xl:-translate-y-1/2 cursor-pointer"
              >
                <ChevronLeft className="size-5" />
              </button>

              <button
                type="button"
                onClick={nextStep}
                disabled={Boolean(turnState) || pageCursor + (spreadBaseRight ? 2 : 1) > totalPages}
                aria-label="Next spread"
                title="Next spread (→)"
                className="hidden xl:flex size-10 items-center justify-center rounded-full border border-brand-200 bg-white/95 text-brand-700 shadow-card transition hover:bg-brand-600 hover:text-white disabled:opacity-35 xl:absolute xl:top-1/2 xl:-right-11 xl:z-30 xl:-translate-y-1/2 cursor-pointer"
              >
                <ChevronRight className="size-5" />
              </button>

              <div className="book-scene relative mx-auto px-3">
                <div className="book-stack-left book-stack-right relative mx-auto grid w-full grid-cols-1 rounded-2xl border border-brand-200 bg-canvas shadow-[0_26px_65px_-20px_rgba(36,20,59,0.24)] lg:w-[1160px] lg:grid-cols-[580px_580px]">
                  <BookPaperLeaf
                    page={spreadBaseLeft}
                    totalPages={totalPages}
                    fontScale={fontScale}
                    side="left"
                    onZoomDiagram={setZoomDiagram}
                    onCornerPrev={prevStep}
                    isBookmarked={Boolean(spreadBaseLeft && bookmarks.includes(spreadBaseLeft.pageNumber))}
                    onToggleBookmark={toggleBookmark}
                    highlightQuery={activeHighlight}
                    tocEntries={book.toc}
                    onJumpToPage={(pageNum) => goToPage(pageNum)}
                    bwDiagrams={bwDiagrams}
                  />
                  <BookPaperLeaf
                    page={spreadBaseRight}
                    totalPages={totalPages}
                    fontScale={fontScale}
                    side="right"
                    onZoomDiagram={setZoomDiagram}
                    onCornerNext={nextStep}
                    isBookmarked={Boolean(spreadBaseRight && bookmarks.includes(spreadBaseRight.pageNumber))}
                    onToggleBookmark={toggleBookmark}
                    highlightQuery={activeHighlight}
                    tocEntries={book.toc}
                    onJumpToPage={(pageNum) => goToPage(pageNum)}
                    bwDiagrams={bwDiagrams}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-brand-200 lg:block"
                  />

                  {/* True 3D Physical Leaf-Turn Overlay */}
                  {turnState && !shouldReduceMotion && (
                    <motion.div
                      key={`turn-${turnState.fromCursor}-${turnState.toCursor}`}
                      initial={{ rotateY: turnState.dir === 1 ? 0 : -180 }}
                      animate={{ rotateY: turnState.dir === 1 ? -180 : 0 }}
                      transition={{ duration: 0.56, ease: [0.645, 0.045, 0.355, 1] }}
                      onAnimationComplete={() => {
                        setPageCursor(turnState.toCursor);
                        setTurnState(null);
                      }}
                      className="book-turn-leaf pointer-events-none absolute inset-y-0 left-1/2 z-30 hidden w-[580px] origin-left lg:block"
                    >
                      <div className="book-turn-face absolute inset-0 overflow-hidden rounded-r-2xl shadow-lg">
                        <BookPaperLeaf
                          page={turnState.frontPage}
                          totalPages={totalPages}
                          fontScale={fontScale}
                          side="right"
                          disableOverflowScroll
                        />
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.14, 0] }}
                          transition={{ duration: 0.56 }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#24143b] via-transparent to-transparent"
                        />
                      </div>

                      <div className="book-turn-back absolute inset-0 overflow-hidden rounded-l-2xl shadow-lg">
                        <BookPaperLeaf
                          page={turnState.backPage}
                          totalPages={totalPages}
                          fontScale={fontScale}
                          side="left"
                          disableOverflowScroll
                        />
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.14, 0] }}
                          transition={{ duration: 0.56 }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#24143b] via-transparent to-transparent"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {renderReadingDock("max-w-[1160px]")}
            </div>
          )}

          {/* SINGLE LEAF MODE: STRICTLY FIXED 580x760 */}
          {!loading && book && viewMode === "single" && pageCursor > 0 && singlePage && (
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="mx-auto w-full max-w-[580px] lg:w-[580px]"
            >
              <div className="book-scene">
                <AnimatePresence mode="wait" custom={singleDir}>
                  <motion.div
                    key={`single-${pageCursor}`}
                    custom={singleDir}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0.4, rotateY: singleDir > 0 ? 35 : -35 }
                    }
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0.3, rotateY: singleDir > 0 ? -45 : 45 }
                    }
                    transition={{ duration: shouldReduceMotion ? 0.01 : 0.28, ease: "easeOut" }}
                    style={{ transformOrigin: "left center" }}
                    className="book-stack-right rounded-2xl shadow-[0_22px_55px_-16px_rgba(36,20,59,0.22)]"
                  >
                    <BookPaperLeaf
                      page={singlePage}
                      totalPages={totalPages}
                      fontScale={fontScale}
                      side="single"
                      onZoomDiagram={setZoomDiagram}
                      onCornerPrev={prevStep}
                      onCornerNext={nextStep}
                      isBookmarked={bookmarks.includes(singlePage.pageNumber)}
                      onToggleBookmark={toggleBookmark}
                      highlightQuery={activeHighlight}
                      tocEntries={book.toc}
                      onJumpToPage={(pageNum) => goToPage(pageNum)}
                      bwDiagrams={bwDiagrams}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {renderReadingDock("max-w-[580px]")}
            </div>
          )}

          {/* FULL SCROLL CONTINUOUS BOOK MODE: UNIFORM 580x760 LEAVES */}
          {!loading && book && viewMode === "scroll" && (
            <div className="mx-auto flex w-full max-w-[580px] flex-col items-center space-y-6 lg:w-[580px]">
              {book.pages.map((page) => (
                <BookPaperLeaf
                  key={page.pageNumber}
                  page={page}
                  totalPages={totalPages}
                  fontScale={fontScale}
                  side="single"
                  onZoomDiagram={setZoomDiagram}
                  isBookmarked={bookmarks.includes(page.pageNumber)}
                  onToggleBookmark={toggleBookmark}
                  highlightQuery={activeHighlight}
                  tocEntries={book.toc}
                  onJumpToPage={(pageNum) => {
                    setViewMode("spread");
                    goToPage(pageNum);
                  }}
                  bwDiagrams={bwDiagrams}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <DiagramLightbox diagram={zoomDiagram} onClose={() => setZoomDiagram(null)} />

      {/* Print-Only Complete Sequentially Paginated SRS */}
      {book && (
        <div className="hidden print:block">
          {book.pages.map((page) => (
            <div key={page.pageNumber} className="present-print-book-page">
              <BookPaperLeaf
                page={page}
                totalPages={totalPages}
                fontScale={12}
                side="single"
                isPrint
                disableOverflowScroll
                bwDiagrams={bwDiagrams}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
