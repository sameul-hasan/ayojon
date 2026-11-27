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
  UserCheck,
  Camera,
  ScanLine,
  Upload,
} from "lucide-react";
import type { CheckInScanResult, DatabaseState, TicketRecord } from "@/lib/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { QrMatrixSvg } from "@/components/QrMatrixSvg";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialEventId || "ALL"
  );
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
            "Camera preview active. Native BarcodeDetector unavailable here — use Scan QR Image or enter token below."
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

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
              <QrCode className="size-3.5" />
              <span>STAFF CHECK-IN & GATE SCANNER TERMINAL</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink mt-1">
              Cryptographic QR Gate Validator
            </h1>
            <p className="text-xs text-ink-muted">
              Authenticates offline/online attendee QR tokens using HMAC SHA-256 verification and prevents double check-ins.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="brand" className="px-3 py-1 text-xs">
              Staff: {currentUser?.displayName || currentUser?.email?.split("@")[0] || "Gate Operator"}
            </Badge>
          </div>
        </div>
      </div>

      {/* DEDICATED STAFF: PENDING PAYMENT VERIFICATIONS */}
      {staffVerifyNotice && (
        <div className="rounded-btn border border-brand-200 bg-brand-50 px-4 py-3 text-xs font-medium text-brand-800 flex items-center justify-between gap-2">
          <span>{staffVerifyNotice}</span>
          <button
            type="button"
            onClick={() => setStaffVerifyNotice(null)}
            className="text-brand-700 font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {pendingStaffOrders.length > 0 && (
        <Card className="p-5 border-amber-300 bg-amber-50/70 shadow-card space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-amber-950">
                  Dedicated Staff: Pending Payment Verifications ({pendingStaffOrders.length})
                </h2>
                <p className="text-xs text-amber-800">
                  Verify attendee MFS / Gateway payment proofs to issue their QR gate passes.
                </p>
              </div>
            </div>
            <Badge tone="warning" className="self-start sm:self-center">
              Action Required
            </Badge>
          </div>

          <div className="space-y-2">
            {pendingStaffOrders.map((order) => {
              const ev = db.events.find((e) => e.id === order.event_id);
              const buyer = order.buyer_user_id
                ? db.profiles.find((p) => p.id === order.buyer_user_id)
                : undefined;
              const isBusy = verifyingOrderId === order.id;
              return (
                <div
                  key={order.id}
                  className="rounded-btn border border-amber-200 bg-surface p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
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
                      <span className="font-bold text-ink">
                        {formatBDT(order.total_minor)}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      Attendee: <strong className="text-ink">{buyer?.display_name || order.attendee_name || order.buyer_user_id || "Guest"}</strong>
                      {order.sender_number ? ` · Sender: ${order.sender_number}` : ""}
                      {ev ? ` · Event: ${ev.title}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleStaffVerifyOrder(order.id, true)}
                    >
                      <CheckCircle2 className="size-3.5 mr-1" />
                      Accept &amp; Verify
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleStaffVerifyOrder(order.id, false)}
                      className="text-danger border-danger/30 hover:bg-danger/10"
                    >
                      <XCircle className="size-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* METRIC OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Gate Check-Ins"
          value={eventCheckIns}
          icon={<UserCheck className="size-5 text-brand-600" />}
          hint={targetEvent ? `For ${targetEvent.title}` : "Across all active events"}
        />
        <StatCard
          label="Total Issued Event Passes"
          value={scopedTickets.length}
          icon={<QrCode className="size-5 text-brand-600" />}
          hint={`${scopedTickets.filter((t) => t.status === "VALID").length} valid / ${scopedTickets.filter((t) => t.status === "USED").length} used`}
        />
        <StatCard
          label="Security Protocol"
          value="SHA-256"
          icon={<ShieldCheck className="size-5 text-success" />}
          hint="Anti-counterfeiting token hash active"
        />
      </div>

      {/* MAIN SCANNER INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Scanner Terminal */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <ScanLine className="size-4 text-brand-600" />
                <span>Gate Scan Input</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleQrImageUpload}
                />
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Upload className="size-3.5" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Scan QR Image
                </Button>
                <Button
                  variant={cameraActive ? "primary" : "outline"}
                  size="sm"
                  leftIcon={<Camera className="size-3.5" />}
                  onClick={() => setCameraActive(!cameraActive)}
                >
                  {cameraActive ? "Close Camera" : "Open Camera Scanner"}
                </Button>
              </div>
            </div>

            {cameraError && (
              <div className="rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-xs text-danger">
                {cameraError}
              </div>
            )}

            {cameraActive && (
              <div className="rounded-card border border-brand-200 bg-brand-50/50 p-4 text-center space-y-2.5">
                <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-xl border-2 border-brand-500 bg-black shadow-inner">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="h-56 w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 bg-brand-400/80 shadow-[0_0_8px_rgba(124,58,237,0.8)] animate-pulse" />
                </div>
                <p className="text-xs text-ink-muted">
                  {cameraStatus || "Starting rear camera for QR gate scanning..."}
                </p>
              </div>
            )}

            <div>
              <Select
                label="Target Event Filter"
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
              >
                <option value="ALL">All Assigned Events</option>
                {scopedEvents.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.title} ({evt.status})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Input
                label="Scan Token or Raw Hash"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Enter raw AAYOJON-TKT token or paste camera stream..."
              />
            </div>

            <Button
              loading={isScanning}
              onClick={() => handleScan()}
              className="w-full text-xs font-bold"
              leftIcon={<Search className="size-3.5" />}
            >
              Verify Ticket & Check In
            </Button>
          </Card>

          {/* SCAN RESULT BANNER */}
          {lastScanResult && (
            <Card
              className={`p-6 shadow-card border-2 transition-all ${
                lastScanResult.result === "VALID"
                  ? "border-green-400 bg-green-50/60"
                  : lastScanResult.result === "ALREADY_USED"
                  ? "border-amber-400 bg-amber-50/60"
                  : "border-red-400 bg-red-50/60"
              }`}
            >
              <div className="flex items-start gap-3">
                {lastScanResult.result === "VALID" && (
                  <CheckCircle2 className="size-8 text-success shrink-0" />
                )}
                {lastScanResult.result === "ALREADY_USED" && (
                  <AlertTriangle className="size-8 text-warning shrink-0" />
                )}
                {lastScanResult.result === "INVALID" && (
                  <XCircle className="size-8 text-danger shrink-0" />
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
                    STATUS: {lastScanResult.result}
                  </Badge>
                  <h3 className="text-base font-bold text-ink">
                    {lastScanResult.message}
                  </h3>
                  {lastScanResult.ticket && (
                    <div className="pt-2 text-xs text-ink space-y-1">
                      <p>
                        Attendee: <strong>{lastScanResult.ticket.attendee_name}</strong> (
                        {lastScanResult.ticket.attendee_email})
                      </p>
                      <p>
                        Pass Type: <span className="font-semibold text-brand-700">{lastScanResult.ticket.ticket_type_name}</span>
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted">
                        Token Hash: {lastScanResult.ticket.token_hash.slice(0, 24)}...
                      </p>
                    </div>
                  )}
                  {lastScanResult.previousCheckIn && (
                    <p className="text-xs text-amber-800 font-semibold pt-1">
                      Originally Checked In:{" "}
                      {new Date(lastScanResult.previousCheckIn.checkedInAt).toLocaleTimeString("en-GB")} by{" "}
                      {lastScanResult.previousCheckIn.staffName}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Quick Test Tokens & Check-In History */}
        <div className="lg:col-span-5 space-y-6">
          {/* Preset Test Passes */}
          <Card className="p-4 shadow-card space-y-3">
            <h3 className="text-sm font-bold text-ink border-b border-line pb-2">
              Issued Event Passes (Quick Gate Lookup)
            </h3>
            <div className="space-y-2">
              {scopedTickets.length === 0 ? (
                <p className="text-xs text-ink-muted text-center py-4">
                  No issued passes for your organization&apos;s events yet.
                </p>
              ) : (
                scopedTickets.slice(0, 4).map((tkt) => {
                  const evt = scopedEvents.find((e) => e.id === tkt.event_id);
                  return (
                    <div
                      key={tkt.id}
                      onClick={() => handleScan(tkt.qr_token)}
                      className="rounded-btn border border-line bg-canvas-alt p-2.5 text-xs hover:border-brand-600 transition cursor-pointer flex items-center justify-between"
                    >
                      <div className="truncate pr-2">
                        <span className="font-bold text-ink">{tkt.attendee_name}</span>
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
                        className="text-[10px]"
                      >
                        {tkt.status}
                      </Badge>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* Live Check-In Audit Log */}
          <Card className="p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                <History className="size-4 text-brand-600" />
                <span>Recent Gate Check-Ins ({scopedCheckIns.length})</span>
              </h3>
            </div>

            {scopedCheckIns.length === 0 ? (
              <p className="text-xs text-ink-muted text-center py-4">No check-ins logged yet today.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {scopedCheckIns.map((chk) => {
                  const tkt = scopedTickets.find((t) => t.id === chk.ticket_id);
                  const evt = scopedEvents.find((e) => e.id === chk.event_id);
                  return (
                    <div
                      key={chk.id}
                      className="rounded-btn border border-line bg-canvas-alt p-2.5 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-ink">
                          {tkt?.attendee_name || "Verified Attendee"}
                        </span>
                        <span className="text-[10px] text-ink-muted font-mono">
                          {new Date(chk.checked_in_at).toLocaleTimeString("en-GB")}
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted truncate">{evt?.title}</p>
                      <p className="text-[10px] text-brand-700 font-semibold">
                        Staff: {chk.staff_name}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

