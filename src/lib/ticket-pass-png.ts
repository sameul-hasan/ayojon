export interface TicketPassPngData {
  ticketId: string;
  qrToken?: string;
  tokenHash: string;
  eventTitle: string;
  organizerName?: string;
  dateText: string;
  timeText: string;
  venueName: string;
  venueAddress?: string;
  attendeeName: string;
  attendeeEmail: string;
  tierName: string;
  orderRef: string;
  isValid: boolean;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Fill remaining words and truncate with ellipsis if needed
        const rest = [current, ...words.slice(i + 1)].join(" ");
        let trimmed = rest;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(trimmed === rest ? rest : `${trimmed}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawDeterministicQr(
  ctx: CanvasRenderingContext2D,
  tokenHash: string,
  originX: number,
  originY: number,
  size: number
) {
  const grid = 21;
  const cells: boolean[][] = Array.from({ length: grid }, () =>
    Array.from({ length: grid }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[r0 + r][c0 + c] = isBorder || isInner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, grid - 7);
  drawFinder(grid - 7, 0);

  let bitIdx = 0;
  const cleanHex = (tokenHash || "ayojon2027bd").padEnd(64, "f");

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= grid - 8;
      const inBottomLeft = r >= grid - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const hexChar = cleanHex[bitIdx % cleanHex.length];
      const val = parseInt(hexChar, 16) || 0;
      const bit = ((val >> (bitIdx % 4)) & 1) === 1;
      cells[r][c] = bit || (r + c) % 5 === 0;
      bitIdx++;
    }
  }

  const padding = 20;
  drawRoundedRect(ctx, originX, originY, size, size, 24);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#E4E4E7";
  ctx.stroke();

  const cellSize = (size - padding * 2) / grid;
  ctx.fillStyle = "#0F172A";
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (cells[r][c]) {
        ctx.fillRect(
          originX + padding + c * cellSize,
          originY + padding + r * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize)
        );
      }
    }
  }
}

export async function downloadTicketPassPng(data: TicketPassPngData): Promise<void> {
  if (typeof document === "undefined") return;

  const W = 1080;
  const H = 1520;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Outer card background
  ctx.fillStyle = "#F4F4F5";
  ctx.fillRect(0, 0, W, H);

  const cardX = 44;
  const cardY = 44;
  const cardW = W - 88;
  const cardH = H - 88;
  const headerH = 380;

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();

  // White body
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // MagicPath Sapphire Header Band
  const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
  grad.addColorStop(0, "#090D18");
  grad.addColorStop(0.5, "#132952");
  grad.addColorStop(1, "#1E40AF");
  ctx.fillStyle = grad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  // Subtle corner Alpona arcs in header
  ctx.strokeStyle = "rgba(147, 197, 253, 0.22)";
  ctx.lineWidth = 2;
  for (const r of [90, 145, 200]) {
    ctx.beginPath();
    ctx.arc(cardX + cardW, cardY, r, Math.PI * 0.5, Math.PI);
    ctx.stroke();
  }

  // Jamdani diamond strip at bottom of header
  const stripY = cardY + headerH - 22;
  ctx.strokeStyle = "rgba(147, 197, 253, 0.35)";
  ctx.lineWidth = 1.5;
  for (let x = cardX; x < cardX + cardW; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, stripY + 11);
    ctx.lineTo(x + 14, stripY + 2);
    ctx.lineTo(x + 28, stripY + 11);
    ctx.lineTo(x + 14, stripY + 20);
    ctx.closePath();
    ctx.stroke();
  }

  // Header Brand & Status Pill
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("AYOJON", cardX + 52, cardY + 76);

  ctx.fillStyle = "#BFDBFE";
  ctx.font = "700 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("OFFICIAL ADMISSION PASS", cardX + 216, cardY + 74);

  const badgeText = data.isValid ? "VALID PASS" : "ALREADY USED";
  const badgeW = 196;
  const badgeX = cardX + cardW - 52 - badgeW;
  const badgeY = cardY + 42;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, 46, 23);
  ctx.fillStyle = data.isValid ? "rgba(16, 185, 129, 0.22)" : "rgba(245, 158, 11, 0.22)";
  ctx.fill();
  ctx.strokeStyle = data.isValid ? "rgba(52, 211, 153, 0.55)" : "rgba(251, 191, 36, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = data.isValid ? "#A7F3D0" : "#FDE68A";
  ctx.font = "800 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + 29);
  ctx.textAlign = "left";

  // Event Title & Host
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 44px 'Plus Jakarta Sans', system-ui, sans-serif";
  const titleLines = wrapLines(ctx, data.eventTitle, cardW - 104, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, cardX + 52, cardY + 178 + idx * 54);
  });

  if (data.organizerName) {
    ctx.fillStyle = "#93C5FD";
    ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(`Hosted by ${data.organizerName}`, cardX + 52, cardY + 308);
  }

  // 2x2 Metadata Tiles
  const metaStartY = cardY + headerH + 44;
  const tileW = (cardW - 104 - 24) / 2;
  const tileH = 166;
  const tiles = [
    { label: "DATE & TIME", primary: data.dateText, secondary: `${data.timeText} (BST)` },
    { label: "VENUE & LOCATION", primary: data.venueName, secondary: data.venueAddress || "Dhaka, Bangladesh" },
    { label: "PASS HOLDER", primary: data.attendeeName, secondary: data.attendeeEmail },
    { label: "TICKET TIER & REF", primary: data.tierName, secondary: `Order ${data.orderRef}` },
  ];

  tiles.forEach((t, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const tx = cardX + 52 + col * (tileW + 24);
    const ty = metaStartY + row * (tileH + 22);

    drawRoundedRect(ctx, tx, ty, tileW, tileH, 20);
    ctx.fillStyle = "#FAFAFA";
    ctx.fill();
    ctx.strokeStyle = "#E4E4E7";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#71717A";
    ctx.font = "700 16px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(t.label, tx + 24, ty + 38);

    ctx.fillStyle = "#09090B";
    ctx.font = "700 24px 'Plus Jakarta Sans', system-ui, sans-serif";
    const pLines = wrapLines(ctx, t.primary, tileW - 48, 2);
    pLines.forEach((pl, i) => {
      ctx.fillText(pl, tx + 24, ty + 78 + i * 30);
    });

    ctx.fillStyle = "#52525B";
    ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
    const sLine = wrapLines(ctx, t.secondary, tileW - 48, 1)[0];
    ctx.fillText(sLine, tx + 24, ty + 142);
  });

  // Perforated Dashed Line
  const perfY = metaStartY + 2 * tileH + 54;
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "#D4D4D8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cardX + 36, perfY);
  ctx.lineTo(cardX + cardW - 36, perfY);
  ctx.stroke();
  ctx.restore();

  // QR Stub Area
  ctx.fillStyle = "#2563EB";
  ctx.font = "800 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ADMIT ONE", W / 2, perfY + 54);

  const qrSize = 310;
  drawDeterministicQr(ctx, data.tokenHash || data.ticketId, (W - qrSize) / 2, perfY + 78, qrSize);

  ctx.fillStyle = "#09090B";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(data.ticketId, W / 2, perfY + 78 + qrSize + 44);

  ctx.fillStyle = "#71717A";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("SHA-256 Tamper-Evident Pass · ayojon.select", W / 2, perfY + 78 + qrSize + 80);

  ctx.restore();

  // Outer card border + semi-circular punch notches
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.strokeStyle = "#E4E4E7";
  ctx.lineWidth = 2;
  ctx.stroke();

  for (const nx of [cardX, cardX + cardW]) {
    ctx.beginPath();
    ctx.arc(nx, perfY, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#F4F4F5";
    ctx.fill();
    ctx.strokeStyle = "#E4E4E7";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Trigger download
  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve();
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${data.ticketId}-ayojon-pass.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, "image/png");
  });
}
