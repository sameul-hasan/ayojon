export type InlineToken =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "italic"; value: string }
  | { type: "code"; value: string }
  | { type: "link"; label: string; href: string };

export type SrsBlock =
  | { kind: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[]; startIndex?: number }
  | { kind: "table"; headers: string[]; rows: string[][]; continued?: boolean }
  | { kind: "code"; lang: string; code: string }
  | { kind: "hr" }
  | { kind: "diagram"; src: string; alt: string };

export interface BookPage {
  pageNumber: number;
  chapterTitle: string;
  blocks: SrsBlock[];
}

export interface TocEntry {
  title: string;
  pageNumber: number;
  level: 2 | 3;
}

export interface ParsedSrsBook {
  title: string;
  allBlocks: SrsBlock[];
  pages: BookPage[];
  toc: TocEntry[];
}

export interface SrsSearchHit {
  pageNumber: number;
  chapterTitle: string;
  snippet: string;
}

const PAGE_CONTENT_BUDGET_PX = 588;

export function remapSrsHref(rawHref: string): string {
  const trimmed = rawHref.trim();
  if (trimmed.startsWith("../diagrams/svg/")) {
    return `/present/diagrams/${trimmed.slice("../diagrams/svg/".length)}`;
  }
  if (trimmed.startsWith("../diagrams/png/")) {
    return `/present/diagrams/${trimmed.slice("../diagrams/png/".length)}`;
  }
  if (trimmed.startsWith("../testing/")) {
    return `/present/testing/${trimmed.slice("../testing/".length)}`;
  }
  if (trimmed.startsWith("../diagrams/")) {
    return `/present/diagrams/${trimmed.slice("../diagrams/".length)}`;
  }
  return trimmed;
}

/**
 * Parses inline markdown syntax (***bold italic***, **bold**, *italic*, `code`, [label](href)) into safe React tokens.
 */
export function tokenizeInline(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*\*(?:`[^`]+`|[^*])+\*\*\*|\*\*(?:`[^`]+`|[^*])+\*\*|\*(?:`[^`]+`|[^*])+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ type: "text", value: input.slice(lastIdx, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith("[")) {
      const closeBracket = raw.indexOf("](");
      const label = raw.slice(1, closeBracket);
      const href = remapSrsHref(raw.slice(closeBracket + 2, -1));
      tokens.push({ type: "link", label, href });
    } else if (raw.startsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else if (raw.startsWith("***")) {
      tokens.push({ type: "bold", value: raw.slice(3, -3) });
    } else if (raw.startsWith("**")) {
      tokens.push({ type: "bold", value: raw.slice(2, -2) });
    } else if (raw.startsWith("*")) {
      tokens.push({ type: "italic", value: raw.slice(1, -1) });
    }
    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < input.length) {
    tokens.push({ type: "text", value: input.slice(lastIdx) });
  }
  return tokens;
}

/**
 * Parses raw AYOJON_SRS.md into ordered block AST nodes.
 */
export function parseSrsMarkdown(md: string): { title: string; blocks: SrsBlock[] } {
  const lines = md.split(/\r?\n/);
  const blocks: SrsBlock[] = [];
  let title = "Aayojon — Software Requirements Specification (SRS)";

  let inCode = false;
  let codeLang = "";
  let codeLines: string[] = [];

  let listOrdered: boolean | null = null;
  let listItems: string[] = [];

  let tableLines: string[] = [];

  const flushList = () => {
    if (listOrdered !== null && listItems.length > 0) {
      blocks.push({ kind: "list", ordered: listOrdered, items: [...listItems] });
    }
    listOrdered = null;
    listItems = [];
  };

  const splitRow = (line: string) =>
    line
      .trim()
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim());

  const flushTable = () => {
    if (tableLines.length === 0) return;
    const headers = splitRow(tableLines[0]);
    const rows: string[][] = [];
    for (let i = 1; i < tableLines.length; i++) {
      const row = splitRow(tableLines[i]);
      const isSeparator = row.every((c) => /^:?-{2,}:?$/.test(c));
      if (isSeparator) continue;
      rows.push(row);
    }
    blocks.push({ kind: "table", headers, rows });
    tableLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      flushList();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLang = trimmed.slice(3).trim();
        codeLines = [];
      } else {
        blocks.push({ kind: "code", lang: codeLang, code: codeLines.join("\n") });
        inCode = false;
        codeLang = "";
        codeLines = [];
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      flushList();
      tableLines.push(line);
      continue;
    } else {
      flushTable();
    }

    const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (hMatch) {
      flushList();
      const level = hMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const text = hMatch[2].trim();
      if (level === 1) {
        title = text.replace(/AAYOJON\.SELECT/gi, "Aayojon");
      }
      blocks.push({ kind: "heading", level, text });
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushList();
      blocks.push({ kind: "hr" });
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList();
      blocks.push({
        kind: "diagram",
        alt: imgMatch[1].trim(),
        src: remapSrsHref(imgMatch[2].trim()),
      });
      continue;
    }

    const ulMatch = line.match(/^\s*[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listOrdered === true) flushList();
      listOrdered = false;
      listItems.push(ulMatch[1].trim());
      continue;
    }

    const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listOrdered === false) flushList();
      listOrdered = true;
      listItems.push(olMatch[1].trim());
      continue;
    }

    if (!trimmed) {
      flushList();
      continue;
    }

    flushList();
    blocks.push({ kind: "paragraph", text: trimmed });
  }

  flushList();
  flushTable();
  return { title, blocks };
}

function stripMarkdownSyntax(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*]/g, "");
}

function estimateListItemHeight(item: string): number {
  const cleanLen = stripMarkdownSyntax(item).length;
  const lines = Math.max(1, Math.ceil(cleanLen / 58));
  return lines * 20 + 6;
}

function estimateTableRowHeight(row: string[], colCount: number): number {
  let maxLines = 1;
  for (let idx = 0; idx < row.length; idx++) {
    const colCap =
      colCount === 2
        ? idx === 0
          ? 20
          : 44
        : Math.max(7, Math.floor(54 / Math.max(1, colCount)));
    const cleanLen = stripMarkdownSyntax(row[idx]).length;
    const lines = Math.max(1, Math.ceil(cleanLen / colCap));
    if (lines > maxLines) maxLines = lines;
  }
  return maxLines * 15 + 12;
}

function estimateStaticBlockHeight(block: SrsBlock): number {
  switch (block.kind) {
    case "heading":
      if (block.level === 2) return 46;
      if (block.level === 3) return 34;
      return 28;
    case "paragraph": {
      const cleanLen = stripMarkdownSyntax(block.text).length;
      const lines = Math.max(1, Math.ceil(cleanLen / 64));
      return lines * 21 + 12;
    }
    case "code": {
      const lineCount = block.code.split("\n").length;
      return Math.min(480, lineCount * 16 + 28);
    }
    case "diagram":
      return 365;
    case "hr":
      return 16;
    case "list":
      return 10 + block.items.reduce((acc, it) => acc + estimateListItemHeight(it), 0);
    case "table":
      return (
        (block.continued ? 22 : 0) +
        36 +
        block.rows.reduce((acc, r) => acc + estimateTableRowHeight(r, block.headers.length), 0)
      );
  }
}

/**
 * Paginates SRS blocks strictly within a fixed pixel budget per 580x760 leaf,
 * dynamically splitting lists item-by-item and tables row-by-row onto subsequent pages.
 */
export function buildSrsBook(md: string): ParsedSrsBook {
  const { title, blocks } = parseSrsMarkdown(md);
  const pages: BookPage[] = [];
  const toc: TocEntry[] = [];

  let currentBlocks: SrsBlock[] = [];
  let usedPx = 0;
  let currentChapter = "Document Overview";
  let pendingToc: Array<{ title: string; level: 2 | 3 }> = [];

  const finalizePage = (carryTrailingHeadings: boolean) => {
    const carriedHeadings: SrsBlock[] = [];
    if (carryTrailingHeadings) {
      while (
        currentBlocks.length > 0 &&
        currentBlocks[currentBlocks.length - 1].kind === "heading"
      ) {
        carriedHeadings.unshift(currentBlocks.pop()!);
      }
    }

    while (currentBlocks.length > 0 && currentBlocks[0].kind === "hr") {
      currentBlocks.shift();
    }
    while (currentBlocks.length > 0 && currentBlocks[currentBlocks.length - 1].kind === "hr") {
      currentBlocks.pop();
    }

    if (currentBlocks.length > 0) {
      const pageNumber = pages.length + 1;
      pages.push({
        pageNumber,
        chapterTitle: currentChapter,
        blocks: currentBlocks,
      });
      const carriedTitles = new Set(
        carriedHeadings
          .filter((h): h is Extract<SrsBlock, { kind: "heading" }> => h.kind === "heading")
          .map((h) => h.text)
      );
      const remainingToc: Array<{ title: string; level: 2 | 3 }> = [];
      for (const item of pendingToc) {
        if (carriedTitles.has(item.title)) {
          remainingToc.push(item);
        } else {
          toc.push({ title: item.title, level: item.level, pageNumber });
        }
      }
      pendingToc = remainingToc;
    }

    currentBlocks = [];
    usedPx = 0;
    for (const h of carriedHeadings) {
      currentBlocks.push(h);
      usedPx += estimateStaticBlockHeight(h);
    }
  };

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.kind === "heading" && b.level === 1) {
      continue;
    }

    if (b.kind === "heading" && b.level === 2) {
      if ((currentChapter === "Contents" && currentBlocks.length > 0) || usedPx > 250) {
        finalizePage(true);
      }
      currentChapter = b.text;
      if (b.text !== "Contents") {
        pendingToc.push({ title: b.text, level: 2 });
      }
      currentBlocks.push(b);
      usedPx += estimateStaticBlockHeight(b);
      continue;
    }

    if (b.kind === "heading" && b.level === 3) {
      const hPx = estimateStaticBlockHeight(b);
      if (usedPx + hPx + 65 > PAGE_CONTENT_BUDGET_PX && usedPx > 120) {
        finalizePage(true);
      }
      pendingToc.push({ title: b.text, level: 3 });
      currentBlocks.push(b);
      usedPx += hPx;
      continue;
    }

    if (b.kind === "list") {
      let itemOffset = 0;
      let remainingItems = [...b.items];
      while (remainingItems.length > 0) {
        const avail = PAGE_CONTENT_BUDGET_PX - usedPx - 12;
        let taken = 0;
        let accum = 0;
        while (taken < remainingItems.length) {
          const ih = estimateListItemHeight(remainingItems[taken]);
          if (accum + ih > avail) break;
          accum += ih;
          taken++;
        }

        if (taken === 0 || (taken === 1 && remainingItems.length > 1 && usedPx > 100)) {
          finalizePage(true);
          // Re-measure on fresh leaf (guaranteed at least 1 item to avoid infinite loop)
          const freshAvail = PAGE_CONTENT_BUDGET_PX - usedPx - 12;
          let freshTaken = 0;
          let freshAccum = 0;
          while (freshTaken < remainingItems.length) {
            const ih = estimateListItemHeight(remainingItems[freshTaken]);
            if (freshTaken > 0 && freshAccum + ih > freshAvail) break;
            freshAccum += ih;
            freshTaken++;
          }
          taken = Math.max(1, freshTaken);
          accum = freshAccum;
        }

        const slice = remainingItems.slice(0, taken);
        currentBlocks.push({
          kind: "list",
          ordered: b.ordered,
          items: slice,
          startIndex: b.ordered ? (b.startIndex ?? 1) + itemOffset : undefined,
        });
        usedPx += accum + 12;
        itemOffset += taken;
        remainingItems = remainingItems.slice(taken);
        if (remainingItems.length > 0) {
          finalizePage(false);
        }
      }
      continue;
    }

    if (b.kind === "table") {
      let rowOffset = 0;
      let remainingRows = [...b.rows];
      while (remainingRows.length > 0) {
        const isCont = rowOffset > 0 || Boolean(b.continued);
        const headerH = (b.headers.length >= 4 ? 54 : 38) + (isCont ? 22 : 0);
        const avail = PAGE_CONTENT_BUDGET_PX - usedPx - headerH;
        let taken = 0;
        let accum = 0;
        while (taken < remainingRows.length) {
          const rh = estimateTableRowHeight(remainingRows[taken], b.headers.length);
          if (accum + rh > avail) break;
          accum += rh;
          taken++;
        }

        if (taken === 0 || (taken === 1 && remainingRows.length > 1 && usedPx > 90)) {
          finalizePage(true);
          const freshAvail = PAGE_CONTENT_BUDGET_PX - usedPx - headerH;
          let freshTaken = 0;
          let freshAccum = 0;
          while (freshTaken < remainingRows.length) {
            const rh = estimateTableRowHeight(remainingRows[freshTaken], b.headers.length);
            if (freshTaken > 0 && freshAccum + rh > freshAvail) break;
            freshAccum += rh;
            freshTaken++;
          }
          taken = Math.max(1, freshTaken);
          accum = freshAccum;
        }

        const slice = remainingRows.slice(0, taken);
        currentBlocks.push({
          kind: "table",
          headers: b.headers,
          rows: slice,
          continued: isCont,
        });
        usedPx += headerH + accum + 10;
        rowOffset += taken;
        remainingRows = remainingRows.slice(taken);
        if (remainingRows.length > 0) {
          finalizePage(false);
        }
      }
      continue;
    }

    const blockPx = estimateStaticBlockHeight(b);
    if (usedPx > 80 && usedPx + blockPx > PAGE_CONTENT_BUDGET_PX) {
      finalizePage(b.kind !== "heading");
    }

    currentBlocks.push(b);
    usedPx += blockPx;
  }

  finalizePage(false);

  return { title, allBlocks: blocks, pages, toc };
}

function extractBlockSearchableText(block: SrsBlock): string {
  switch (block.kind) {
    case "heading":
    case "paragraph":
      return stripMarkdownSyntax(block.text);
    case "list":
      return block.items.map(stripMarkdownSyntax).join(" · ");
    case "table":
      return [
        block.headers.map(stripMarkdownSyntax).join(" | "),
        ...block.rows.map((r) => r.map(stripMarkdownSyntax).join(" | ")),
      ].join(" — ");
    case "code":
      return block.code.replace(/\s+/g, " ").trim();
    case "diagram":
      return block.alt;
    case "hr":
      return "";
  }
}

/**
 * Case-insensitively searches paginated SRS pages and returns clean ~110-char snippets.
 */
export function searchSrsBook(book: ParsedSrsBook, query: string): SrsSearchHit[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];

  const hits: SrsSearchHit[] = [];
  for (const page of book.pages) {
    for (const block of page.blocks) {
      const text = extractBlockSearchableText(block);
      if (!text) continue;
      const lower = text.toLowerCase();
      const idx = lower.indexOf(normalized);
      if (idx === -1) continue;

      const start = Math.max(0, idx - 38);
      const end = Math.min(text.length, start + 110);
      const prefix = start > 0 ? "…" : "";
      const suffix = end < text.length ? "…" : "";
      hits.push({
        pageNumber: page.pageNumber,
        chapterTitle: page.chapterTitle,
        snippet: `${prefix}${text.slice(start, end).trim()}${suffix}`,
      });
      break;
    }
    if (hits.length >= 40) break;
  }
  return hits;
}
