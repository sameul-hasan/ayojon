"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  QrCode,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  History,
  ShieldCheck,
  Camera,
  ScanLine,
  Upload,
  Banknote,
  X,
} from "lucide-react";
import type { CheckInScanResult, DatabaseState, TicketRecord } from "@/lib/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { Badge } from "@/components/ui/Badge";
import { AlponaRosette, CornerQuarterMandalas, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";
import { formatBDT } from "@/lib/seed";

function extractGateToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.startsWith("{")) {
      const parsed = JSON.parse(trimmed) as { qr_token?: string; token?: string };
      if (parsed.qr_token) return parsed.qr_token.trim();
      if (parsed.token) return parsed.token.trim();
    }
    if (/^https?:\/\//i.test(trimmed)) {
      const u = new URL(trimmed);
      const qToken = u.searchParams.get("token");
      if (qToken) return qToken.trim();
    }
  } catch {
    // Fall through to regex/raw extraction
  }
  const match = trimmed.match(/(AAYOJON-TKT-[A-Z0-9-]+)/i);
  return match ? match[1] : trimmed;
}

export interface CheckInScannerProps {
  db: DatabaseState;
  initialToken?: string;
  initialEventId?: string;
  onAction: (
    action: string,
    payload: Record<string, unknown>,
    overrideActorId?: string
  ) => Promise<unknown>;
}

type ScannerTab = "scanner" | "history" | "payments";

export function CheckInScanner({
  db,
  initialToken,
  initialEventId,
  onAction,
}: CheckInScannerProps) {
  const { currentUser } = useAuth();
  const staffActorId = currentUser?.uid || "";
  const isAdminActor =
    currentUser?.platform_role === "ADMIN" || currentUser?.platform_role === "SUPER_ADMIN";

  const staffOrgIds = new Set(
    [
      ...(db.organizations || [])
        .filter((o) => o.owner_id === staffActorId)
        .map((o) => o.id),
      ...(db.organization_members || [])
        .filter((m) => m.user_id === staffActorId && m.status === "ACTIVE")
        .map((m) => m.organization_id),
    ].filter(Boolean)
  );

  const scopedEvents = (db.events || []).filter(
    (e) =>
      isAdminActor ||
      e.organizer_user_id === staffActorId ||
      staffOrgIds.has(e.organization_id)
  );
  const scopedEventIds = new Set(scopedEvents.map((e) => e.id));
  const scopedTickets = (db.tickets || []).filter((t) => scopedEventIds.has(t.event_id));
  const scopedCheckIns = (db.check_ins || []).filter((c) => scopedEventIds.has(c.event_id));

  const [activeTab, setActiveTab] = useState<ScannerTab>("scanner");
  const [selectedEventId, setSelectedEventId] = useState<string>(initialEventId || "ALL");
  const [qrInput, setQrInput] = useState<string>(initialToken || "");
  const [isScanning, setIsScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraStatus, setCameraStatus] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [lastScanResult, setLastScanResult] = useState<{
    result: CheckInScanResult;
    message: string;
    ticket?: TicketRecord;
    checkedInAt?: string;
    previousCheckIn?: { checkedInAt: string; staffName: string };
  } | null>(null);

  useEffect(() => {
    if (initialToken) setQrInput(initialToken);
    if (initialEventId) setSelectedEventId(initialEventId);
  }, [initialToken, initialEventId]);

  const handleScan = async (tokenToScan?: string) => {
    const token = extractGateToken(tokenToScan ?? qrInput);
    if (!token) return;
    setQrInput(token);
    setIsScanning(true);

    try {
      const res = (await onAction(
        "SCAN_TICKET_QR",
        {
          qrToken: token,
          eventId: selectedEventId === "ALL" ? undefined : selectedEventId,
        },
        staffActorId
      )) as {
        result: {
          result: CheckInScanResult;
          message: string;
          ticket?: TicketRecord;
          checkedInAt?: string;
          previousCheckIn?: { checkedInAt: string; staffName: string };
        };
      };
      if (res?.result) {
        setLastScanResult(res.result);
      } else {
        setLastScanResult({
          result: "INVALID",
          message: "Unable to validate ticket QR right now. Please retry.",
        });
      }
    } catch (err: any) {
      setLastScanResult({
        result: "INVALID",
        message: err?.message || "Gate validation failed. Please check connection.",
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Live WebRTC Camera + BarcodeDetector QR Scanner
  useEffect(() => {
    if (!cameraActive) {
      setCameraStatus("");
      return;
    }

    let stopped = false;
    let stream: MediaStream | null = null;
    let scanInterval: number | undefined;
    setCameraError(null);

    const startCamera = async () => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera access is not supported in this browser.");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const Detector =
          typeof window !== "undefined" ? (window as any).BarcodeDetector : undefined;
        if (Detector) {
          const detector = new Detector({ formats: ["qr_code"] });
          setCameraStatus("Live optical QR scanner active — point at attendee pass.");
          scanInterval = window.setInterval(async () => {
            if (stopped || !videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              const rawVal = codes?.[0]?.rawValue;
              if (rawVal) {
                stopped = true;
                if (scanInterval) window.clearInterval(scanInterval);
                stream?.getTracks().forEach((t) => t.stop());
                setCameraActive(false);
                handleScan(rawVal);
              }
            } catch {
              // Ignore transient frame decode error
            }
          }, 300);
        } else {
          setCameraStatus(
            "Camera preview active. Native BarcodeDetector unavailable here — use Upload QR Image or enter token below."
          );
        }
      } catch (err: any) {
        if (!stopped) {
          setCameraError(err?.message || "Camera permission denied or unavailable.");
        }
      }
    };

    startCamera();

    return () => {
      stopped = true;
      if (scanInterval) window.clearInterval(scanInterval);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraActive]);

  const handleQrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCameraError(null);

    const Detector = typeof window !== "undefined" ? (window as any).BarcodeDetector : undefined;
    if (!Detector) {
      setCameraError("QR image decoding requires Chrome/Edge/Android BarcodeDetector support.");
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new Detector({ formats: ["qr_code"] });
      const codes = await detector.detect(bitmap);
      bitmap.close?.();
      const rawVal = codes?.[0]?.rawValue;
      if (!rawVal) {
        setCameraError("No QR code found in the selected image.");
        return;
      }
      await handleScan(rawVal);
    } catch (err: any) {
      setCameraError(err?.message || "Could not decode QR image.");
    }
  };

  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [staffVerifyNotice, setStaffVerifyNotice] = useState<string | null>(null);

  const pendingStaffOrders = db.orders.filter(
    (o) =>
      o.status === "AWAITING_VERIFICATION" &&
      scopedEventIds.has(o.event_id) &&
      (selectedEventId === "ALL" || o.event_id === selectedEventId)
  );

  const handleStaffVerifyOrder = async (orderId: string, approve: boolean) => {
    setVerifyingOrderId(orderId);
    setStaffVerifyNotice(null);
    try {
      await onAction(
        "VERIFY_ORDER_PAYMENT",
        {
          orderId,
          approve,
          reason: approve
            ? undefined
            : "Payment proof rejected by dedicated event staff",
        },
        staffActorId
      );
      setStaffVerifyNotice(
        approve
          ? `Verified payment for ${orderId}. QR tickets have been issued to the attendee.`
          : `Rejected payment for ${orderId} and released ticket inventory.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      setStaffVerifyNotice(`Verification error for ${orderId}: ${msg}`);
    } finally {
      setVerifyingOrderId(null);
    }
  };

  const totalCheckIns = scopedCheckIns.length;
  const targetEvent = scopedEvents.find((e) => e.id === selectedEventId);
  const eventCheckIns = targetEvent
    ? scopedCheckIns.filter((c) => c.event_id === targetEvent.id).length
    : totalCheckIns;
  const validPassesCount = scopedTickets.filter((t) => t.status === "VALID").length;

  const navItems: Array<{ id: ScannerTab; label: string; mobileLabel: string; icon: React.ReactNode; count?: number }> = [
    { id: "scanner", label: "Scanner", mobileLabel: "Scanner", icon: <ScanLine className="size-3.5" /> },
    { id: "history", label: "Recent Check-Ins", mobileLabel: "Check-Ins", icon: <History className="size-3.5" />, count: scopedCheckIns.length },
    { id: "payments", label: "Door Payments", mobileLabel: "Payments", icon: <Banknote className="size-3.5" />, count: pendingStaffOrders.length },
  ];

  return (
    <div className="space-y-6">
      {/* Unified Gate Terminal Hero (CornerQuarterMandalas A1 + JamdaniBorderStrip, no eyebrow pill) */}
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-card">
        <CornerQuarterMandalas className="text-brand-600/20 dark:text-brand-400/25" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#1E40AF] text-white shadow-sm">
                <ScanLine className="size-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
                  Gate Check-In Terminal
                </h1>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                  <span>
                    Operator: <strong className="text-ink">{currentUser?.displayName || currentUser?.email?.split("@")[0] || "Gate Staff"}</strong>
                  </span>
                  <span aria-hidden className="hidden sm:inline">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <ShieldCheck className="size-3 shrink-0" /> SHA-256 Verified
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2 text-center">
                <p className="text-lg sm:text-xl font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">
                  {eventCheckIns}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Checked In</p>
              </div>
              <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2 text-center">
                <p className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {validPassesCount}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Valid Left</p>
              </div>
              <div className="rounded-2xl border border-line bg-canvas-alt/70 dark:bg-white/[0.03] px-3.5 py-2 text-center">
                <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
                  {pendingStaffOrders.length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Door Queue</p>
              </div>
            </div>
          </div>

          {/* Integrated Event Scope Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 border-t border-line pt-4">
            <label htmlFor="gate-event-select" className="text-xs font-bold uppercase tracking-wider text-ink-muted shrink-0">
              Active Gate Event:
            </label>
            <select
              id="gate-event-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="h-9 flex-1 rounded-full border border-line bg-surface dark:bg-[#09090B] px-4 text-xs font-semibold text-ink focus:border-brand-500 focus:outline-none"
            >
              <option value="ALL">All Assigned Events ({scopedEvents.length})</option>
              {scopedEvents.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.title} ({evt.status})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative z-10 mt-5 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 text-brand-600/25 dark:text-brand-400/30">
          <JamdaniBorderStrip />
        </div>
      </div>

      {/* 3-Tab Alpona Pill Switcher */}
      <nav
        aria-label="Gate terminal sections"
        className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto items-center gap-1 rounded-2xl sm:rounded-full border border-line bg-surface/90 dark:bg-[#18181B]/90 p-1 shadow-xs backdrop-blur-md"
      >
        {navItems.map((it) => {
          const active = activeTab === it.id;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => setActiveTab(it.id)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-w-0 justify-center shrink-0 cursor-pointer items-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-full px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-semibold transition-all ${
                active
                  ? "btn-aurora text-white shadow-sm"
                  : "text-ink-muted hover:bg-canvas-alt hover:text-ink"
              }`}
            >
              {active ? <AlponaRosette className="size-3.5 shrink-0 opacity-90" /> : it.icon}
              <span className="sm:hidden truncate">{it.mobileLabel}</span>
              <span className="hidden sm:inline">{it.label}</span>
              {typeof it.count === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0 ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-canvas-alt dark:bg-white/[0.06] text-ink-muted"
                  }`}
                >
                  {it.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {staffVerifyNotice && (
        <div className="rounded-2xl border border-brand-200 dark:border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 px-4 py-3 text-xs font-medium text-brand-800 dark:text-brand-300 flex items-center justify-between gap-2">
          <span>{staffVerifyNotice}</span>
          <button
            type="button"
            onClick={() => setStaffVerifyNotice(null)}
            className="font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================
          1. SCANNER (Mobile-First Gate Cockpit)
         ======================================================== */}
      {activeTab === "scanner" && (
        <div className="space-y-5">
          {/* High-Contrast ADMIT / DUPLICATE / INVALID Verdict Card */}
          {lastScanResult && (
            <div
              role="status"
              aria-live="polite"
              className={`relative rounded-[20px] border-2 p-5 shadow-card transition-all ${
                lastScanResult.result === "VALID"
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50"
                  : lastScanResult.result === "ALREADY_USED"
                  ? "border-amber-500 bg-amber-50 dark:bg-amber-950/50"
                  : "border-rose-500 bg-rose-50 dark:bg-rose-950/50"
              }`}
            >
              <button
                type="button"
                onClick={() => setLastScanResult(null)}
                aria-label="Dismiss verdict"
                className="absolute right-4 top-4 rounded-lg p-1 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="size-4" />
              </button>
              <div className="flex items-start gap-3.5 pr-6">
                {lastScanResult.result === "VALID" && (
                  <CheckCircle2 className="size-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {lastScanResult.result === "ALREADY_USED" && (
                  <AlertTriangle className="size-8 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
                {lastScanResult.result === "INVALID" && (
                  <XCircle className="size-8 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <div className="space-y-1">
                  <Badge
                    tone={
                      lastScanResult.result === "VALID"
                        ? "success"
                        : lastScanResult.result === "ALREADY_USED"
                        ? "warning"
                        : "danger"
                    }
                    className="text-xs uppercase font-extrabold"
                  >
                    {lastScanResult.result === "VALID"
                      ? "ADMIT — VALID PASS"
                      : lastScanResult.result === "ALREADY_USED"
                      ? "DUPLICATE — ALREADY USED"
                      : "DENIED — INVALID PASS"}
                  </Badge>
                  <h2 className="text-base sm:text-lg font-bold text-ink">{lastScanResult.message}</h2>
                  {lastScanResult.ticket && (
                    <div className="pt-1 text-xs text-ink-muted space-y-0.5">
                      <p>
                        Attendee: <strong className="text-ink">{lastScanResult.ticket.attendee_name}</strong> (
                        {lastScanResult.ticket.attendee_email})
                      </p>
                      <p>
                        Tier:{" "}
                        <span className="font-semibold text-brand-600 dark:text-brand-400">
                          {lastScanResult.ticket.ticket_type_name}
                        </span>
                      </p>
                    </div>
                  )}
                  {lastScanResult.previousCheckIn && (
                    <p className="text-xs text-amber-700 dark:text-amber-300 font-semibold pt-1">
                      First scanned at{" "}
                      {new Date(lastScanResult.previousCheckIn.checkedInAt).toLocaleTimeString("en-GB")} by{" "}
                      {lastScanResult.previousCheckIn.staffName}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Glowing Sapphire Viewfinder + Manual Token Bar */}
          <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-card space-y-5">
            <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />

            <div className="relative z-10 space-y-4">
              {cameraError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                  {cameraError}
                </div>
              )}

              {/* Viewfinder Frame */}
              <div className="rounded-2xl border border-brand-500/30 bg-[#09090B] p-4 sm:p-6 text-center space-y-4">
                {cameraActive ? (
                  <>
                    <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-xl border-2 border-[#60A5FA] bg-black shadow-[0_0_24px_rgba(59,130,246,0.35)]">
                      <video
                        ref={videoRef}
                        playsInline
                        muted
                        autoPlay
                        className="h-60 w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 bg-[#60A5FA] shadow-[0_0_12px_rgba(96,165,250,0.9)] animate-pulse" />
                    </div>
                    <p className="text-xs text-[#A1A1AA]">
                      {cameraStatus || "Starting rear camera for QR gate scanning..."}
                    </p>
                  </>
                ) : (
                  <div className="py-4 space-y-3">
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#60A5FA]/30 bg-[#3B82F6]/10 text-[#60A5FA]">
                      <QrCode className="size-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white">Optical Gate Scanner Ready</p>
                      <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto">
                        Point your camera at an attendee&apos;s Ayojon QR pass, upload a screenshot, or paste a token below.
                      </p>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleQrImageUpload}
                />

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-md mx-auto">
                  <button
                    type="button"
                    onClick={() => setCameraActive(!cameraActive)}
                    className="btn-aurora w-full sm:w-auto sm:flex-1 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition"
                  >
                    <Camera className="size-4" />
                    <span>{cameraActive ? "Stop Camera" : "Start Camera Scanner"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    <Upload className="size-4 text-[#60A5FA]" />
                    <span>Upload QR Image</span>
                  </button>
                </div>
              </div>

              {/* Manual Token Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleScan();
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-3 size-4 text-ink-muted" />
                  <input
                    type="text"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    placeholder="Paste AAYOJON-TKT token or scan payload..."
                    className="h-11 w-full rounded-full border border-line bg-surface dark:bg-[#09090B] pl-10 pr-4 text-xs sm:text-sm font-mono text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isScanning || !qrInput.trim()}
                  className="btn-aurora inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-xs sm:text-sm font-semibold text-white disabled:opacity-50 transition shrink-0"
                >
                  <ScanLine className="size-4" />
                  <span>{isScanning ? "Verifying..." : "Verify Pass"}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Quick Gate Lookup */}
          <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-ink border-b border-line pb-2.5">
              Issued Event Passes (Tap to Test Scan)
            </h2>
            {scopedTickets.length === 0 ? (
              <p className="text-xs text-ink-muted text-center py-4">
                No issued passes for your assigned events yet.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {scopedTickets.slice(0, 6).map((tkt) => {
                  const evt = scopedEvents.find((e) => e.id === tkt.event_id);
                  return (
                    <button
                      key={tkt.id}
                      type="button"
                      onClick={() => handleScan(tkt.qr_token)}
                      className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-3.5 py-2.5 text-left text-xs hover:border-brand-400 transition cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-ink truncate">{tkt.attendee_name}</p>
                        <p className="text-[11px] text-ink-muted truncate">{evt?.title}</p>
                      </div>
                      <Badge
                        tone={
                          tkt.status === "VALID"
                            ? "success"
                            : tkt.status === "USED"
                            ? "warning"
                            : "danger"
                        }
                        className="text-[10px] shrink-0"
                      >
                        {tkt.status}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          2. RECENT CHECK-INS
         ======================================================== */}
      {activeTab === "history" && (
        <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h2 className="text-base font-bold text-ink">Recent Gate Check-Ins ({scopedCheckIns.length})</h2>
              <p className="text-xs text-ink-muted">Live audit log of admitted passes</p>
            </div>
          </div>

          {scopedCheckIns.length === 0 ? (
            <p className="text-xs text-ink-muted text-center py-8">No check-ins logged yet today.</p>
          ) : (
            <div className="space-y-2.5">
              {scopedCheckIns.map((chk) => {
                const tkt = scopedTickets.find((t) => t.id === chk.ticket_id);
                const evt = scopedEvents.find((e) => e.id === chk.event_id);
                return (
                  <div
                    key={chk.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-bold text-ink">{tkt?.attendee_name || "Verified Attendee"}</p>
                      <p className="text-[11px] text-ink-muted truncate">{evt?.title}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                        Staff: {chk.staff_name}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {new Date(chk.checked_in_at).toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka" })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          3. DOOR PAYMENTS
         ======================================================== */}
      {activeTab === "payments" && (
        <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h2 className="text-base font-bold text-ink">
                Pending Door Payments ({pendingStaffOrders.length})
              </h2>
              <p className="text-xs text-ink-muted">
                Verify attendee MFS / Gateway TrxID proofs to issue their QR gate passes
              </p>
            </div>
          </div>

          {pendingStaffOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <CheckCircle2 className="size-6" />
              </div>
              <p className="text-sm font-bold text-ink">No pending door payments</p>
              <p className="text-xs text-ink-muted">
                All attendee MFS and Card submissions for your events have been verified.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingStaffOrders.map((order) => {
                const ev = db.events.find((e) => e.id === order.event_id);
                const buyer = order.buyer_user_id
                  ? db.profiles.find((p) => p.id === order.buyer_user_id)
                  : undefined;
                const isBusy = verifyingOrderId === order.id;
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-ink">{order.id}</span>
                        <Badge tone="brand" className="text-[10px]">
                          {order.payment_provider || "MFS"}
                        </Badge>
                        <span className="font-mono font-semibold text-ink">
                          TrxID: {order.payment_reference || "—"}
                        </span>
                        <span className="font-extrabold text-ink tabular-nums">
                          {formatBDT(order.total_minor)}
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted">
                        Attendee:{" "}
                        <strong className="text-ink">
                          {buyer?.display_name || order.attendee_name || order.buyer_user_id || "Guest"}
                        </strong>
                        {order.sender_number ? ` · Sender: ${order.sender_number}` : ""}
                        {ev ? ` · Event: ${ev.title}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStaffVerifyOrder(order.id, true)}
                        className="btn-aurora inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        <CheckCircle2 className="size-3.5" />
                        <span>Accept &amp; Verify</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStaffVerifyOrder(order.id, false)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
                      >
                        <XCircle className="size-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
