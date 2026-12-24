"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "@/components/ui/Link";
import {
  LayoutDashboard,
  PlusCircle,
  Users,
  TrendingUp,
  Globe,
  Download,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Upload,
  Link2,
  Eye,
  Ticket,
  Banknote,
  ShieldAlert,
  BarChart3,
  Award,
  Calendar,
  CalendarDays,
  Receipt,
  Search,
  ArrowRight,
  Clock,
  MapPin,
  ExternalLink,
  Building2,
  MessageSquare,
  Layers,
  Printer,
  X,
  Bot,
  Zap,
  FileText,
  Trash2,
  Copy,
  Check,
  Pencil,
  RotateCcw,
  ScanLine,
} from "lucide-react";
import {
  DatabaseState,
  PackageCode,
  PaymentProvider,
  Profile,
  VenueRequest,
  Quotation,
  VenueBooking,
} from "@/lib/types";
import { formatBDT } from "@/lib/seed";
import { formatBDT as formatWholeBDT } from "@/lib/public-events-shared";
import {
  PLATFORM_CNAME_TARGET,
  buildEventPreviewHref,
  buildEventSubdomainUrl,
  defaultEventCname,
  isPlatformSubdomain,
  normalizeCustomCname,
  resolveLiveDnsCname,
  formatOrgRoleLabel,
  formatDomainStatusLabel,
} from "@/lib/domain-routing";
import {
  COMMISSION_BPS_BY_PLAN,
  PLATFORM_PAYMENT_ACCOUNTS,
  computeOrganizerNetPayout,
  formatCommissionRate,
  getCommissionBpsForPackage,
  getEffectivePlatformPaymentAccounts,
  summarizeTicketCommissionLedger,
} from "@/lib/commission";
import { PARTNER_VENUES } from "@/lib/venues-catalog";
import { RfqBuilderWizard } from "@/components/venue/RfqBuilderWizard";
import { QuotationComparisonView } from "@/components/venue/QuotationComparisonView";
import { BookingConfirmationModal } from "@/components/venue/BookingConfirmationModal";
import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";
import { RfqMessageThread } from "@/components/venue/RfqMessageThread";
import { ReceivingAccountCard } from "@/components/payments/ReceivingAccountCard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SapphireTrendChart } from "@/components/ui/SapphireTrendChart";
import { CornerQuarterMandalas, DiagonalCornerBlooms, JamdaniBorderStrip } from "@/components/ui/AlponaPattern";

interface OrganizerWorkspaceViewProps {
  db: DatabaseState;
  currentUser: Profile;
  onAction: (
    action: string,
    payload: Record<string, unknown>,
    overrideActorId?: string
  ) => Promise<unknown>;
}

export function OrganizerWorkspaceView({
  db,
  currentUser,
  onAction,
}: OrganizerWorkspaceViewProps) {
  const isPlatformAdmin =
    currentUser.platform_role === "ADMIN" || currentUser.platform_role === "SUPER_ADMIN";

  const preferredOrgId = useMemo(() => {
    const owned = db.organizations.find((o) => o.owner_id === currentUser.id);
    if (owned) return owned.id;
    const member = db.organization_members.find(
      (m) => m.user_id === currentUser.id && m.status === "ACTIVE"
    );
    if (member) return member.organization_id;
    return db.organizations[0]?.id || "";
  }, [db.organizations, db.organization_members, currentUser.id]);

  const [selectedOrgId, setSelectedOrgId] = useState<string>(preferredOrgId);

  useEffect(() => {
    if (!isPlatformAdmin && preferredOrgId && selectedOrgId !== preferredOrgId) {
      setSelectedOrgId(preferredOrgId);
    }
  }, [isPlatformAdmin, preferredOrgId, selectedOrgId]);
  const [subTab, setSubTab] = useState<
    | "OVERVIEW"
    | "EVENTS"
    | "WIZARD"
    | "ATTENDEES"
    | "ORDERS"
    | "ANALYTICS"
    | "SPONSORS"
    | "VENUES_RFQS"
    | "SETTINGS"
  >("OVERVIEW");

  const [isCreatingRfq, setIsCreatingRfq] = useState(false);
  const [prefilledRfqData, setPrefilledRfqData] = useState<Partial<VenueRequest> | undefined>(undefined);
  const [comparingRfq, setComparingRfq] = useState<VenueRequest | null>(null);
  const [activeConfirmQuote, setActiveConfirmQuote] = useState<Quotation | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [activeChatRfq, setActiveChatRfq] = useState<VenueRequest | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "ALL" | "AWAITING_VERIFICATION" | "PAID" | "PENDING" | "FAILED"
  >("ALL");
  const [attendeeSearchQuery, setAttendeeSearchQuery] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<
    "EVENT_MANAGER" | "CHECKIN_STAFF" | "FINANCE_VIEWER"
  >("CHECKIN_STAFF");
  const [memberActionBusy, setMemberActionBusy] = useState(false);

  const activeOrg =
    db.organizations.find((o) => o.id === selectedOrgId) || db.organizations[0];
  const livePlatformAccounts = getEffectivePlatformPaymentAccounts(
    db.platform_payment_accounts
  );
  const orgMembers = useMemo(
    () =>
      db.organization_members.filter(
        (m) => m.organization_id === activeOrg.id && m.status === "ACTIVE"
      ),
    [db.organization_members, activeOrg.id]
  );
  const orgEvents = useMemo(
    () =>
      db.events.filter(
        (e) =>
          e.organization_id === activeOrg.id ||
          (e as any).organizer_user_id === currentUser.id
      ),
    [db.events, activeOrg.id, currentUser.id]
  );

  // Strict tenant-isolated RFQs, quotations, and venue bookings for this organizer/org
  const rfqList = useMemo(() => {
    const orgEvIds = new Set(orgEvents.map((e) => e.id));
    return (db.venue_requests || []).filter(
      (r) =>
        r.status !== "CANCELLED" &&
        (isPlatformAdmin ||
          r.organizer_user_id === currentUser.id ||
          (r.linked_event_id && orgEvIds.has(r.linked_event_id)))
    );
  }, [db.venue_requests, orgEvents, isPlatformAdmin, currentUser.id]);

  const quotationList = useMemo(() => {
    const ownedRfqIds = new Set(rfqList.map((r) => r.id));
    return (db.quotations || []).filter((q) => ownedRfqIds.has(q.rfq_id));
  }, [db.quotations, rfqList]);

  const bookingList = useMemo(
    () =>
      (db.venue_bookings || []).filter(
        (b) => isPlatformAdmin || b.organizer_user_id === currentUser.id
      ),
    [db.venue_bookings, isPlatformAdmin, currentUser.id]
  );

  const totalBudgetCommitmentBdt = useMemo(() => {
    if (bookingList.length > 0) {
      return bookingList.reduce((sum, b) => sum + Number(b.total_agreed_bdt || 0), 0);
    }
    return rfqList.reduce((sum, r) => sum + Number(r.budget?.total_budget_bdt || 0), 0);
  }, [bookingList, rfqList]);

  const totalDepositPaidBdt = useMemo(
    () => bookingList.reduce((sum, b) => sum + Number(b.deposit_paid_bdt || 0), 0),
    [bookingList]
  );

  const [selectedEventId, setSelectedEventId] = useState<string>(
    orgEvents[0]?.id || ""
  );

  useEffect(() => {
    if (orgEvents.length > 0 && !orgEvents.some((e) => e.id === selectedEventId)) {
      setSelectedEventId(orgEvents[0].id);
    } else if (orgEvents.length === 0 && selectedEventId !== "") {
      setSelectedEventId("");
    }
  }, [orgEvents, selectedEventId]);

  // Package & Commission checkout modal state
  const [pkgTargetEventId, setPkgTargetEventId] = useState<string | null>(null);
  const [pkgPaymentMode, setPkgPaymentMode] = useState<"PLAN" | "COMMISSION_5">("PLAN");
  const [chosenPkg, setChosenPkg] = useState<PackageCode>("BASIC");
  const [pkgProvider, setPkgProvider] =
    useState<PaymentProvider>("BKASH_SANDBOX");
  const [pkgSenderNumber, setPkgSenderNumber] = useState(currentUser.phone || "");
  const [pkgTrxId, setPkgTrxId] = useState("");
  const [pkgSubmitting, setPkgSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  // 6-Step Create Event Wizard state (05_UI_UX_Wireframes.docx)
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [wizTitle, setWizTitle] = useState("Dhaka FinTech & Open Banking Forum 2027");
  const [wizCategory, setWizCategory] = useState("cat-conf");
  const [wizDescription, setWizDescription] = useState(
    "A technical symposium bringing together Bangladesh payment engineers, central bank policy analysts, and university researchers."
  );
  const [wizStartsAt, setWizStartsAt] = useState("2027-02-15T10:00");
  const [wizEndsAt, setWizEndsAt] = useState("2027-02-15T17:00");
  const [wizIsOnline, setWizIsOnline] = useState(false);
  const [wizVenueName, setWizVenueName] = useState("BICC Carnival Hall, Agargaon");
  const [wizVenueCity, setWizVenueCity] = useState<
    "Dhaka" | "Chattogram" | "Sylhet" | "Online"
  >("Dhaka");
  const [wizCapacity, setWizCapacity] = useState(200);
  const [wizTicketName, setWizTicketName] = useState("Delegate Pass");
  const [wizTicketPriceBDT, setWizTicketPriceBDT] = useState(500);
  const [wizThemeColor, setWizThemeColor] = useState("#0D9488");
  const [wizCoverImageUrl, setWizCoverImageUrl] = useState("");
  const [wizBannerImageUrl, setWizBannerImageUrl] = useState("");
  const [wizCustomCname, setWizCustomCname] = useState("");

  const resizeImageFileToDataUrl = (
    file: File,
    targetW: number,
    targetH: number
  ): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas not supported."));
            return;
          }
          const srcRatio = img.width / img.height;
          const dstRatio = targetW / targetH;
          let sx = 0;
          let sy = 0;
          let sw = img.width;
          let sh = img.height;
          if (srcRatio > dstRatio) {
            sw = img.height * dstRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / dstRatio;
            sy = (img.height - sh) / 2;
          }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  const [wizPackageChoice, setWizPackageChoice] = useState<
    "DRAFT_ONLY" | PackageCode
  >("DRAFT_ONLY");

  // Edit Event & Banners modal state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStartsAt, setEditStartsAt] = useState("");
  const [editEndsAt, setEditEndsAt] = useState("");
  const [editCapacity, setEditCapacity] = useState<number>(200);
  const [editCoverImageUrl, setEditCoverImageUrl] = useState("");
  const [editBannerImageUrl, setEditBannerImageUrl] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const toLocalDateTimeInput = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openEditEventModal = (evt: DatabaseState["events"][number]) => {
    setEditingEventId(evt.id);
    setEditTitle(evt.title || "");
    setEditDescription(evt.description || "");
    setEditStartsAt(toLocalDateTimeInput(evt.starts_at));
    setEditEndsAt(toLocalDateTimeInput(evt.ends_at));
    setEditCapacity(evt.capacity || 200);
    setEditCoverImageUrl(evt.cover_image_url || "");
    setEditBannerImageUrl(evt.banner_image_url || "");
    setEditError(null);
  };

  const handleSaveEventEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEventId) return;
    if (!editTitle.trim()) {
      setEditError("Event title is required.");
      return;
    }
    setSavingEdit(true);
    setEditError(null);
    try {
      const actorForOrg = currentUser?.id || activeOrg.owner_id;
      await onAction(
        "UPDATE_EVENT",
        {
          eventId: editingEventId,
          title: editTitle.trim(),
          description: editDescription.trim(),
          startsAt: editStartsAt ? new Date(editStartsAt).toISOString() : undefined,
          endsAt: editEndsAt ? new Date(editEndsAt).toISOString() : undefined,
          capacity: Number(editCapacity) || 200,
          coverImageUrl: editCoverImageUrl.trim(),
          bannerImageUrl: editBannerImageUrl.trim(),
        },
        actorForOrg
      );
      setStatusBanner({
        type: "success",
        text: `Updated "${editTitle.trim()}" and synced banners to Cloud Firestore.`,
      });
      setEditingEventId(null);
    } catch (err: any) {
      setEditError(err?.message || "Failed to update event.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Campaign generator state
  const [cmpCode, setCmpCode] = useState("DU-CSE-CLUB");
  const [cmpSource, setCmpSource] = useState("facebook");
  const [cmpMedium, setCmpMedium] = useState("campus_group");
  const [cmpName, setCmpName] = useState("du_ambassador_drive");

  // Custom domain & per-event CNAME state
  const [domainInput, setDomainInput] = useState(
    activeOrg.custom_domain || ""
  );
  useEffect(() => {
    setDomainInput(activeOrg.custom_domain || "");
  }, [activeOrg.id, activeOrg.custom_domain]);
  const [domainBusy, setDomainBusy] = useState(false);
  const [copiedCnameTarget, setCopiedCnameTarget] = useState(false);
  const [eventCnameInputs, setEventCnameInputs] = useState<Record<string, string>>({});
  const [eventCnameBusyId, setEventCnameBusyId] = useState<string | null>(null);

  // Aggregate KPI metrics for active organization
  const totalViews = orgEvents.reduce((acc, e) => acc + e.views_count, 0);
  const orgEventIds = new Set(orgEvents.map((e) => e.id));
  const orgRegistrations = db.registrations.filter((r) =>
    orgEventIds.has(r.event_id)
  );
  const orgTicketsSold = db.ticket_types
    .filter((t) => orgEventIds.has(t.event_id))
    .reduce((acc, t) => acc + t.sold_count, 0);
  const orgOrders = useMemo(
    () => db.orders.filter((o) => orgEventIds.has(o.event_id)),
    [db.orders, orgEventIds]
  );

  const orgLedger = useMemo(
    () => summarizeTicketCommissionLedger(orgOrders, orgEvents),
    [orgOrders, orgEvents]
  );
  const orgTicketRevenueMinor = orgLedger.grossTicketSalesMinor;
  const orgCommissionCutMinor = orgLedger.platformCommissionMinor;
  const orgNetPayoutMinor = orgLedger.organizerNetPayoutMinor;

  const orgSponsors = useMemo(
    () => (db.sponsor_inquiries || []).filter((s) => orgEventIds.has(s.event_id)),
    [db.sponsor_inquiries, orgEventIds]
  );

  const orgCampaignLinks = useMemo(
    () =>
      (db.campaign_links || []).filter(
        (c) => orgEventIds.has(c.event_id) || c.created_by === currentUser.id
      ),
    [db.campaign_links, orgEventIds, currentUser.id]
  );

  const pendingVerifications = useMemo(
    () => orgOrders.filter((o) => o.status === "AWAITING_VERIFICATION"),
    [orgOrders]
  );

  const recentOrders = useMemo(
    () =>
      [...orgOrders].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [orgOrders]
  );

  const activeEventsCount = orgEvents.filter((e) => e.status === "PUBLISHED").length;

  const actorForOrg = currentUser?.id || "";

  const canManageOrgSettings =
    activeOrg.owner_id === currentUser.id || isPlatformAdmin;

  const handleSaveOrgCustomDomain = async (clear = false) => {
    setDomainBusy(true);
    setStatusBanner(null);
    try {
      let verifiedViaDns = false;
      let dnsChecked = false;
      let nextDomain = domainInput.trim();

      if (!clear) {
        const checked = normalizeCustomCname(nextDomain);
        if (!checked.valid) {
          setStatusBanner({
            type: "error",
            text: checked.error || "Please enter a valid custom domain or subdomain.",
          });
          return;
        }
        nextDomain = checked.value;
        setDomainInput(nextDomain);
        if (isPlatformSubdomain(nextDomain)) {
          verifiedViaDns = true;
        } else {
          dnsChecked = true;
          const res = await resolveLiveDnsCname(nextDomain);
          verifiedViaDns = res.matched;
        }
      }

      await onAction(
        "VERIFY_CUSTOM_DOMAIN",
        {
          organizationId: activeOrg.id,
          customDomain: clear ? "" : nextDomain,
          clear,
          verifiedViaDns,
          dnsChecked,
        },
        actorForOrg
      );

      if (clear) {
        setDomainInput("");
        setStatusBanner({
          type: "success",
          text: `Custom domain removed. Your default portal https://ayojon.select/org/${activeOrg.slug} stays active.`,
        });
      } else if (verifiedViaDns) {
        setStatusBanner({
          type: "success",
          text: `Custom domain ${nextDomain} is verified and routed via ${PLATFORM_CNAME_TARGET}.`,
        });
      } else {
        setStatusBanner({
          type: "warning",
          text: `Saved ${nextDomain}. Point its DNS CNAME record to ${PLATFORM_CNAME_TARGET} and re-verify. Meanwhile, https://ayojon.select/org/${activeOrg.slug} stays live.`,
        });
      }
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update organization domain.",
      });
    } finally {
      setDomainBusy(false);
    }
  };

  const handleSaveEventCustomCname = async (eventId: string, resetToDefault = false) => {
    setEventCnameBusyId(eventId);
    setStatusBanner(null);
    try {
      const evt = orgEvents.find((e) => e.id === eventId);
      const rawDraft = (
        eventCnameInputs[eventId] ??
        evt?.custom_cname ??
        defaultEventCname(evt?.slug || "event")
      ).trim();

      let verifiedViaDns = false;
      let dnsChecked = false;
      let resolvedValue = rawDraft;

      if (!resetToDefault) {
        const checked = normalizeCustomCname(rawDraft);
        if (!checked.valid) {
          setStatusBanner({
            type: "error",
            text: checked.error || "Invalid event CNAME hostname.",
          });
          return;
        }
        resolvedValue = checked.value;
        if (isPlatformSubdomain(resolvedValue)) {
          verifiedViaDns = true;
        } else {
          dnsChecked = true;
          const dnsRes = await resolveLiveDnsCname(resolvedValue);
          verifiedViaDns = dnsRes.matched;
        }
      }

      const res = (await onAction(
        "UPDATE_EVENT_CNAME",
        {
          eventId,
          customCname: resolvedValue,
          resetToDefault,
          verifiedViaDns,
          dnsChecked,
        },
        actorForOrg
      )) as { result?: { custom_cname?: string } };

      const savedHost = res?.result?.custom_cname || resolvedValue;
      setEventCnameInputs((prev) => ({ ...prev, [eventId]: savedHost }));
      setStatusBanner({
        type: "success",
        text: resetToDefault
          ? `Reset event CNAME to ${savedHost} (routed via ${PLATFORM_CNAME_TARGET}).`
          : `Saved event CNAME ${savedHost} (routed via ${PLATFORM_CNAME_TARGET}).`,
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update event CNAME.",
      });
    } finally {
      setEventCnameBusyId(null);
    }
  };

  const openHostingModal = (
    eventId: string,
    mode: "PLAN" | "COMMISSION_5" = "PLAN",
    pkgCode: PackageCode = "BASIC"
  ) => {
    setPkgTargetEventId(eventId);
    setPkgPaymentMode(mode);
    setChosenPkg(pkgCode);
    setPkgSenderNumber((prev) => prev || currentUser.phone || "");
    setPkgTrxId("");
  };

  const handlePublishWithCommission = async (eventId: string) => {
    setPkgSubmitting(true);
    setStatusBanner(null);
    try {
      await onAction("PUBLISH_WITH_COMMISSION", { eventId }, actorForOrg);
      setPkgTargetEventId(null);
      setStatusBanner({
        type: "success",
        text: "Event published under ৳0 upfront Pay-As-You-Go mode (5% commission on paid ticket sales). You can upgrade to a lower-fee hosting plan anytime.",
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to publish event",
      });
    } finally {
      setPkgSubmitting(false);
    }
  };

  const handleSubmitHostingPayment = async (
    eventId: string,
    packageCode: PackageCode
  ) => {
    setPkgSubmitting(true);
    setStatusBanner(null);
    try {
      const res = (await onAction(
        "SUBMIT_PACKAGE_PAYMENT",
        {
          eventId,
          packageCode,
          provider: pkgProvider,
          trxId: pkgTrxId.trim(),
          senderNumber: pkgSenderNumber.trim(),
        },
        actorForOrg
      )) as { result?: { payment_reference?: string } };
      const ref = res?.result?.payment_reference || pkgTrxId.trim().toUpperCase();
      setPkgTargetEventId(null);
      setPkgTrxId("");
      setStatusBanner({
        type: "warning",
        text:
          packageCode === "FEATURED_ADDON"
            ? `Featured Placement payment proof (${ref}) submitted! Spotlight activates automatically once verified by a Platform Admin.`
            : `Hosting plan payment proof (${ref}) submitted! Your event will go live as soon as a Platform Admin verifies your payment.`,
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to submit payment proof",
      });
    } finally {
      setPkgSubmitting(false);
    }
  };

  const handleWizardComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);
    try {
      const res = (await onAction(
        "CREATE_EVENT_DRAFT",
        {
          organizationId: activeOrg.id,
          organizerUserId: currentUser.id,
          categoryId: wizCategory,
          title: wizTitle,
          description: wizDescription,
          startsAt: new Date(wizStartsAt).toISOString(),
          endsAt: new Date(wizEndsAt).toISOString(),
          capacity: Number(wizCapacity),
          isOnline: wizIsOnline,
          venueName: wizIsOnline ? undefined : wizVenueName,
          venueCity: wizIsOnline ? "Online" : wizVenueCity,
          brandTheme: wizThemeColor,
          coverImageUrl: wizCoverImageUrl.trim() || undefined,
          bannerImageUrl: wizBannerImageUrl.trim() || undefined,
          customCname: wizCustomCname.trim() || undefined,
          ticketTypes: [
            {
              name: wizTicketName,
              priceMinor: Math.round(Number(wizTicketPriceBDT) * 100),
              capacity: Number(wizCapacity),
              description: "Official event admission pass",
            },
          ],
        },
        actorForOrg
      )) as { result?: { id: string; title: string } };

      const createdEventId = res?.result?.id;
      if (createdEventId) {
        setSelectedEventId(createdEventId);
      }
      setWizCustomCname("");

      if (wizPackageChoice === "COMMISSION_5" && createdEventId) {
        await onAction("PUBLISH_WITH_COMMISSION", { eventId: createdEventId }, actorForOrg);
        setStatusBanner({
          type: "success",
          text: `Published "${wizTitle}" live under ৳0 upfront mode (5% ticket commission)!`,
        });
      } else if (wizPackageChoice !== "DRAFT_ONLY" && createdEventId) {
        openHostingModal(createdEventId, "PLAN", wizPackageChoice);
        setStatusBanner({
          type: "warning",
          text: `Draft "${wizTitle}" created! Complete the ${wizPackageChoice} payment popup below to submit for Admin verification.`,
        });
      } else {
        setStatusBanner({
          type: "success",
          text: `Saved "${wizTitle}" as a free draft for ৳0. Choose a hosting plan or 5% commission mode anytime to publish.`,
        });
      }
      setSubTab("EVENTS");
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save event",
      });
    }
  };

  const organizerNavItems = [
    { id: "OVERVIEW", label: "Overview", icon: LayoutDashboard },
    { id: "EVENTS", label: "My Events", icon: CalendarDays, badge: orgEvents.length },
    { id: "WIZARD", label: "Create Event", icon: PlusCircle },
    { id: "ATTENDEES", label: "Attendees", icon: Users, badge: orgRegistrations.length },
    {
      id: "ORDERS",
      label: "Orders",
      icon: Receipt,
      badge: pendingVerifications.length > 0 ? pendingVerifications.length : orgOrders.length,
    },
    { id: "ANALYTICS", label: "Analytics & UTM", icon: BarChart3 },
    { id: "VENUES_RFQS", label: "Managed RFQs", icon: Building2, badge: rfqList.length },
    { id: "SETTINGS", label: "Domain & Team", icon: Globe },
  ];

  const trendPoints = orgEvents.slice(0, 6).map((evt) => ({
    label: evt.title.split(" ").slice(0, 2).join(" "),
    value: evt.views_count || 0,
  }));

  return (
    <DashboardShell
      title={activeOrg.name}
      subtitle={`/${activeOrg.slug} · ${activeOrg.custom_domain ? `${activeOrg.custom_domain} · ${formatDomainStatusLabel(activeOrg.custom_domain_status)}` : "Organizer Studio"}`}
      workspaceBadge="Organizer Studio"
      navItems={organizerNavItems}
      activeNavId={subTab}
      onNavSelect={(id) => setSubTab(id as typeof subTab)}
      user={{
        name: currentUser.display_name || "Organizer",
        email: currentUser.email,
        roleLabel: formatOrgRoleLabel(currentUser.platform_role),
      }}
      sidebarExtra={
        isPlatformAdmin && db.organizations.length > 1 ? (
          <div className="pt-1">
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#A1A1AA] mb-1">
              Org Inspector
            </label>
            <select
              value={selectedOrgId}
              onChange={(e) => {
                setSelectedOrgId(e.target.value);
                setStatusBanner(null);
              }}
              className="w-full rounded-[10px] border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#3B82F6] focus:outline-none"
            >
              {db.organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
        ) : undefined
      }
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("SPONSORS")}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-400 transition cursor-pointer"
          >
            <Award className="size-3.5 text-brand-500" />
            <span>Sponsors</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab("WIZARD");
              setWizardStep(1);
            }}
            className="btn-aurora inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
          >
            <PlusCircle className="size-4" />
            <span>Create Event</span>
          </button>
        </div>
      }
    >
      {/* Status Notification Banner */}
      {statusBanner && (
        <div
          className={`mb-5 flex items-center justify-between rounded-2xl border p-4 text-xs shadow-sm ${
            statusBanner.type === "success"
              ? "border-emerald-300 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
              : statusBanner.type === "warning"
              ? "border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300"
              : "border-rose-300 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300"
          }`}
        >
          <span className="font-semibold">{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-ink-muted hover:text-ink font-semibold ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 0: OVERVIEW (4 KPIs -> QUICK ACTIONS BAR -> TREND CHART + PENDING VERIFICATIONS) */}
      {subTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* 1. 4 Tabular KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Total Events</span>
                <span className="flex size-8 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                  <CalendarDays className="size-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                {orgEvents.length}
              </p>
              <p className="text-[11px] font-medium text-brand-600 dark:text-brand-400 mt-1 tabular-nums">
                {totalViews.toLocaleString()} total views
              </p>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Tickets Sold</span>
                <span className="flex size-8 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                  <Ticket className="size-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                {orgTicketsSold.toLocaleString()}
              </p>
              <p className="text-[11px] text-ink-muted mt-1 tabular-nums">
                Conv:{" "}
                {totalViews > 0
                  ? ((orgTicketsSold / totalViews) * 100).toFixed(1)
                  : "0.0"}
                % · {orgRegistrations.length.toLocaleString()} attendees
              </p>
            </div>

            <div className="rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Net Revenue</span>
                <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Banknote className="size-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatBDT(orgNetPayoutMinor)}
              </p>
              <p className="text-[11px] text-ink-muted mt-1 tabular-nums">
                Gross: <strong className="text-ink">{formatBDT(orgTicketRevenueMinor)}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setOrderStatusFilter(pendingVerifications.length > 0 ? "AWAITING_VERIFICATION" : "ALL");
                setSubTab("ORDERS");
              }}
              className="text-left rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs transition hover:border-brand-400 dark:hover:border-brand-500/50 cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Pending Verifications</span>
                <span
                  className={`flex size-8 items-center justify-center rounded-xl ${
                    pendingVerifications.length > 0
                      ? "bg-amber-500/15 text-amber-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}
                >
                  {pendingVerifications.length > 0 ? (
                    <AlertTriangle className="size-4" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-ink tabular-nums">
                {pendingVerifications.length}
              </p>
              <p className="text-[11px] font-medium text-brand-600 dark:text-brand-400 mt-1">
                {pendingVerifications.length > 0 ? "Review MFS / Card proofs →" : "All payments verified"}
              </p>
            </button>
          </div>

          {/* 2. Quick Actions Bar (CornerQuarterMandalas A1 + JamdaniBorderStrip, no eyebrow pill) */}
          <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs">
            <CornerQuarterMandalas className="text-brand-600/15 dark:text-brand-400/20" />
            <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-ink">Studio Quick Actions</h2>
                <p className="text-xs text-ink-muted">
                  Launch a self-serve event, open the offline QR gate scanner, or request full-service Managed Firm production.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSubTab("WIZARD");
                    setWizardStep(1);
                  }}
                  className="btn-aurora inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition"
                >
                  <PlusCircle className="size-3.5" />
                  <span>Create Event</span>
                </button>
                <Link
                  href="/scanner"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-4 text-xs font-semibold text-ink hover:border-brand-400 transition"
                >
                  <ScanLine className="size-3.5 text-brand-500" />
                  <span>Gate Scanner</span>
                </Link>
                <Link
                  href="/services#quote-builder"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface dark:bg-white/[0.04] px-4 text-xs font-semibold text-ink hover:border-brand-400 transition"
                >
                  <Building2 className="size-3.5 text-brand-500" />
                  <span>Managed Firm Quote</span>
                </Link>
              </div>
            </div>
            <div className="relative z-10 mt-4 -mx-5 -mb-5 text-brand-600/20 dark:text-brand-400/25">
              <JamdaniBorderStrip />
            </div>
          </div>

          {/* 3. 2-Column Sapphire Trend Chart + Pending Verifications Queue */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-7">
              <SapphireTrendChart
                title="Registration &amp; Discovery Trends"
                subtitle="Event traffic momentum across active organization listings"
                badgeLabel={`${totalViews.toLocaleString()} views`}
                points={trendPoints}
                valueFormatter={(v) => `${v.toLocaleString()} views`}
              />
            </div>

            <div className="xl:col-span-5 relative overflow-hidden rounded-[20px] border border-line bg-surface/95 dark:bg-[#111318]/90 backdrop-blur-md p-5 shadow-xs flex flex-col justify-between space-y-4">
              <DiagonalCornerBlooms className="text-brand-600/15 dark:text-brand-400/20" />
              <div className="relative z-10 space-y-3 flex-1">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-ink">Pending Payment Verifications</h3>
                    <p className="text-[11px] text-ink-muted">MFS &amp; Card TrxID proofs awaiting approval</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter("AWAITING_VERIFICATION");
                      setSubTab("ORDERS");
                    }}
                    className="cursor-pointer text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    View all
                  </button>
                </div>

                {pendingVerifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                      <CheckCircle2 className="size-6" />
                    </div>
                    <p className="text-sm font-bold text-ink">All payments verified</p>
                    <p className="text-xs text-ink-muted max-w-xs">
                      No pending TrxID submissions right now. Verified orders mint QR passes automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {pendingVerifications.slice(0, 4).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas-alt/60 dark:bg-white/[0.03] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-ink">{ord.attendee_name}</p>
                          <p className="truncate font-mono text-[11px] text-ink-muted">
                            {ord.payment_reference || `#${ord.id.slice(0, 8)}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-xs font-extrabold text-ink tabular-nums">
                            {formatBDT(ord.total_minor)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOrderStatusFilter("AWAITING_VERIFICATION");
                              setSubTab("ORDERS");
                            }}
                            className="btn-aurora cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold text-white"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Revenue Chart & Sales Capacity Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Visual Revenue Comparison Bar Chart */}
            <div className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-brand-600" />
                  Revenue Breakdown by Event
                </h3>
                <span className="text-xs font-semibold text-brand-700">
                  {formatBDT(orgTicketRevenueMinor)} Total
                </span>
              </div>

              {orgEvents.length === 0 ? (
                <p className="text-xs text-ink-muted py-6 text-center">No events created yet.</p>
              ) : (
                <div className="space-y-3 pt-1">
                  {orgEvents.map((evt) => {
                    const evtRev = db.orders
                      .filter((o) => o.event_id === evt.id && o.order_type === "TICKET" && o.status === "PAID")
                      .reduce((sum, o) => sum + o.subtotal_minor, 0);
                    const pct = orgTicketRevenueMinor > 0 ? Math.round((evtRev / orgTicketRevenueMinor) * 100) : 0;
                    return (
                      <div key={evt.id} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="truncate max-w-[240px] text-ink">{evt.title}</span>
                          <span className="font-bold text-ink font-mono">{formatBDT(evtRev)}</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-canvas-alt overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-violet transition-all duration-500"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Ticket Sales Capacity Progress */}
            <div className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-brand-600" />
                  Ticket Capacity & Sold Progress
                </h3>
                <span className="text-xs font-semibold text-ink-muted">
                  {orgTicketsSold} Tickets Issued
                </span>
              </div>

              {orgEvents.length === 0 ? (
                <p className="text-xs text-ink-muted py-6 text-center">No events created yet.</p>
              ) : (
                <div className="space-y-3 pt-1">
                  {orgEvents.map((evt) => {
                    const tts = db.ticket_types.filter((t) => t.event_id === evt.id);
                    const sold = tts.reduce((a, b) => a + b.sold_count, 0);
                    const cap = evt.capacity || 1;
                    const pct = Math.min(100, Math.round((sold / cap) * 100));
                    return (
                      <div key={evt.id} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="truncate max-w-[240px] text-ink">{evt.title}</span>
                          <span className="text-xs text-ink-muted">
                            <strong className="text-ink">{sold}</strong> / {cap} seats ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-canvas-alt overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              pct >= 90 ? "bg-amber-500" : "bg-brand-600"
                            }`}
                            style={{ width: `${Math.max(2, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Event Performance Comparison Table */}
          <div className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-brand-600" />
                  Event Performance Comparison
                </h3>
                <p className="text-xs text-ink-muted">Real-time metrics on engagement and revenue</p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab("EVENTS")}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
              >
                Manage Events →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase font-semibold text-ink-muted">
                  <tr>
                    <th className="py-2.5 px-3">Event Title</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Views</th>
                    <th className="py-2.5 px-3 text-right">Sold / Cap</th>
                    <th className="py-2.5 px-3 text-right">Gross</th>
                    <th className="py-2.5 px-3 text-right">Plan Cut</th>
                    <th className="py-2.5 px-3 text-right">Net Payout</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orgEvents.map((evt) => {
                    const tts = db.ticket_types.filter((t) => t.event_id === evt.id);
                    const sold = tts.reduce((a, b) => a + b.sold_count, 0);
                    const evtOrders = db.orders.filter(
                      (o) => o.event_id === evt.id && o.order_type === "TICKET" && o.status === "PAID"
                    );
                    const evtLedger = summarizeTicketCommissionLedger(evtOrders, [evt]);
                    const activeRate = formatCommissionRate(
                      getCommissionBpsForPackage(evt.package_code, evt.commission_bps)
                    );

                    return (
                      <tr key={evt.id} className="hover:bg-canvas-alt/60 transition">
                        <td className="py-2.5 px-3 font-semibold text-ink max-w-[200px] truncate">
                          {evt.title}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              evt.status === "PUBLISHED"
                                ? "bg-emerald-50 text-emerald-700"
                                : evt.status === "DRAFT"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-danger"
                            }`}
                          >
                            {evt.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-ink-muted">{evt.views_count}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-ink">
                          {sold} / {evt.capacity}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-ink">
                          {formatBDT(evtLedger.grossTicketSalesMinor)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-ink-muted whitespace-nowrap">
                          -{formatBDT(evtLedger.platformCommissionMinor)}{" "}
                          <span className="text-[10px] text-brand-700">({activeRate})</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                          {formatBDT(evtLedger.organizerNetPayoutMinor)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <Link
                            href={`/events/${evt.slug}`}
                            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Orders & Upcoming Events (2 columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders List */}
            <div className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-brand-600" />
                  Recent Attendee Orders
                </h3>
                {orgOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSubTab("ORDERS")}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                  >
                    View All ({orgOrders.length}) →
                  </button>
                )}
              </div>

              {recentOrders.length === 0 ? (
                <p className="text-xs text-ink-muted py-6 text-center">No orders received yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {recentOrders.slice(0, 5).map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-ink">{o.attendee_name}</p>
                        <p className="text-[11px] text-ink-muted">
                          #{o.id} · {new Date(o.created_at).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-brand-700">{formatBDT(o.total_minor)}</p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            o.status === "PAID"
                              ? "bg-emerald-50 text-emerald-700"
                              : o.status === "PENDING"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-danger"
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Events List */}
            <div className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-600" />
                  Upcoming Events Schedule
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSubTab("WIZARD");
                    setWizardStep(1);
                  }}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  + New Event
                </button>
              </div>

              {orgEvents.length === 0 ? (
                <p className="text-xs text-ink-muted py-6 text-center">No upcoming events scheduled.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {orgEvents.slice(0, 5).map((evt) => (
                    <div key={evt.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <Link href={`/events/${evt.slug}`} className="font-bold text-ink hover:text-brand-600">
                          {evt.title}
                        </Link>
                        <p className="text-[11px] text-ink-muted flex items-center gap-1.5 mt-0.5">
                          <Clock className="size-3 text-brand-600" />
                          {new Date(evt.starts_at).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          evt.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {evt.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: MY EVENTS & PER-EVENT PACKAGE CHECKOUT */}
      {subTab === "EVENTS" && (
        <div className="space-y-6">
          <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                <tr>
                  <th className="px-4 py-3.5">Event Title & Slug</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Active Package</th>
                  <th className="px-4 py-3.5">Starts At</th>
                  <th className="px-4 py-3.5">Registrations</th>
                  <th className="px-4 py-3.5">Actions & Monetization Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orgEvents.map((evt) => {
                  const tts = db.ticket_types.filter(
                    (t) => t.event_id === evt.id
                  );
                  const sold = tts.reduce((a, b) => a + b.sold_count, 0);
                  const pendingPkgOrder = (db.orders || []).find(
                    (o) =>
                      o.event_id === evt.id &&
                      o.order_type === "PACKAGE" &&
                      o.status === "AWAITING_VERIFICATION"
                  );
                  const pendingPromoOrder = (db.orders || []).find(
                    (o) =>
                      o.event_id === evt.id &&
                      o.order_type === "PROMOTION" &&
                      o.status === "AWAITING_VERIFICATION"
                  );
                  const activeFeeRate = formatCommissionRate(
                    getCommissionBpsForPackage(evt.package_code, evt.commission_bps)
                  );
                  return (
                    <tr key={evt.id} className="hover:bg-canvas-alt/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-ink">{evt.title}</div>
                        <div className="text-[11px] font-mono text-ink-muted">
                          /{evt.slug}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-mono text-brand-700 font-medium">
                            {evt.custom_cname || defaultEventCname(evt.slug)}
                          </span>
                          <a
                            href={buildEventPreviewHref(evt.custom_cname || defaultEventCname(evt.slug))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-brand-200 bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 hover:bg-brand-100"
                            title="Preview event subdomain"
                          >
                            <ExternalLink className="size-2.5" />
                            <span>Open</span>
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const url = buildEventSubdomainUrl(evt);
                              try {
                                await navigator.clipboard.writeText(url);
                                setStatusBanner({ type: "success", text: `Copied ${url}` });
                              } catch {
                                setStatusBanner({ type: "warning", text: `Event URL: ${url}` });
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded border border-line bg-canvas-alt px-1.5 py-0.5 text-[10px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                            title="Copy event subdomain URL"
                          >
                            <Copy className="size-2.5" />
                            <span>Copy</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEventCnameInputs((prev) => ({
                                ...prev,
                                [evt.id]: evt.custom_cname || defaultEventCname(evt.slug),
                              }));
                              setSubTab("SETTINGS");
                            }}
                            className="inline-flex items-center gap-1 rounded border border-line bg-canvas-alt px-1.5 py-0.5 text-[10px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                          >
                            <Pencil className="size-2.5" />
                            <span>Edit CNAME</span>
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            evt.status === "PUBLISHED"
                              ? "bg-brand-50 text-brand-700 border-brand-200"
                              : evt.status === "DRAFT"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {evt.status}
                        </span>
                        {pendingPkgOrder && (
                          <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Awaiting Admin Verification (TrxID: {pendingPkgOrder.payment_reference || "Pending"})
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {evt.package_code === "COMMISSION_5" ? (
                            <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                              Pay-As-You-Go
                            </span>
                          ) : evt.package_code ? (
                            <span className="rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                              {evt.package_code}
                            </span>
                          ) : (
                            <span className="text-ink-muted italic">
                              Free Draft (৳0)
                            </span>
                          )}
                          <span className="rounded-md border border-brand-200/80 bg-canvas-alt px-2 py-0.5 text-[10px] font-bold text-brand-700 whitespace-nowrap">
                            {activeFeeRate} org cut
                          </span>
                          {evt.is_featured && (
                            <span className="rounded bg-amber-100 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">
                        {new Date(evt.starts_at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        {sold} / {evt.capacity}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditEventModal(evt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas-alt hover:border-brand-400 px-2.5 py-1.5 text-[11px] font-semibold text-ink transition cursor-pointer"
                          >
                            <Pencil className="size-3" aria-hidden />
                            <span>Edit &amp; Banners</span>
                          </button>
                          {evt.status === "DRAFT" && (
                            <button
                              type="button"
                              disabled={Boolean(pendingPkgOrder)}
                              onClick={() => openHostingModal(evt.id, "PLAN", "BASIC")}
                              className="rounded-lg bg-brand-600 hover:bg-brand-700 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {pendingPkgOrder ? "Payment Under Review" : "Publish / Choose Plan"}
                            </button>
                          )}
                          {evt.status === "PUBLISHED" &&
                            (!evt.package_code || evt.package_code === "COMMISSION_5") && (
                              <button
                                type="button"
                                disabled={Boolean(pendingPkgOrder)}
                                onClick={() => openHostingModal(evt.id, "PLAN", "BASIC")}
                                className="rounded-lg border border-brand-200 bg-brand-50 hover:bg-brand-100 px-2.5 py-1.5 text-[11px] font-bold text-brand-700 transition cursor-pointer disabled:opacity-50"
                              >
                                {pendingPkgOrder
                                  ? "Upgrade Under Review"
                                  : "Upgrade Plan (2.5%–0.5% cut)"}
                              </button>
                            )}
                          {evt.status === "PUBLISHED" && !evt.is_featured && (
                            <button
                              type="button"
                              disabled={Boolean(pendingPromoOrder)}
                              onClick={() => openHostingModal(evt.id, "PLAN", "FEATURED_ADDON")}
                              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer disabled:opacity-50"
                            >
                              {pendingPromoOrder
                                ? `Spotlight Pending (${pendingPromoOrder.payment_reference || "Review"})`
                                : "+৳500 Featured Placement Add-on"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Package Pricing Reference Cards */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              Per-Event Package Tiers &amp; Ticket Commission Rates (Drafts are Free)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {db.packages.map((pkg) => {
                const pkgFeeRate = !pkg.is_addon
                  ? formatCommissionRate(getCommissionBpsForPackage(pkg.code))
                  : null;
                return (
                  <div
                    key={pkg.id}
                    className={`rounded-card border p-4 flex flex-col justify-between shadow-sm ${
                      pkg.code === "PREMIUM"
                        ? "border-2 border-amber-400 bg-amber-50/20"
                        : "border-line bg-surface"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold uppercase text-brand-700">
                          {pkg.name} ({pkg.name_bn})
                        </span>
                        {pkg.is_addon ? (
                          <span className="rounded bg-amber-100 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Add-On
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            {pkgFeeRate} fee
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-extrabold text-ink">
                        {pkg.is_addon ? `+${formatBDT(pkg.price_minor)}` : formatBDT(pkg.price_minor)}
                        <span className="text-[11px] font-normal text-ink-muted">
                          {" "}
                          / event
                        </span>
                      </p>
                      <p className="text-[11px] text-ink-muted font-medium">
                        {pkg.summary}
                      </p>
                      <ul className="space-y-1 pt-2 border-t border-line text-[11px] text-ink-muted">
                        {pkg.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-brand-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hosting Plan, Payment Verification & 5% Commission Modal */}
          {pkgTargetEventId && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="hosting-payment-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto"
            >
              <div className="w-full max-w-2xl rounded-3xl border border-line bg-surface p-6 space-y-5 shadow-2xl my-auto">
                <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <h3 id="hosting-payment-modal-title" className="text-lg font-extrabold text-ink">
                      {chosenPkg === "FEATURED_ADDON"
                        ? "Featured Placement Payment Verification (+৳500)"
                        : "Publish Event: Choose Hosting Plan or 5% Commission"}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Target Event:{" "}
                      <strong className="text-ink">
                        {db.events.find((e) => e.id === pkgTargetEventId)?.title}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPkgTargetEventId(null)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                {chosenPkg !== "FEATURED_ADDON" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setPkgPaymentMode("PLAN")}
                      className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        pkgPaymentMode === "PLAN"
                          ? "border-brand-600 bg-brand-50/70 ring-1 ring-brand-600 shadow-xs"
                          : "border-line bg-surface hover:bg-canvas-alt"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">Upfront Hosting Plan</span>
                        <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-bold text-brand-700 whitespace-nowrap shrink-0">
                          2.5%–0.5% cut
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted mt-1">
                        Lower organizer commission by paying once (৳799–৳4,999). Attendees pay ৳0 extra; Admin verifies your TrxID.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPkgPaymentMode("COMMISSION_5")}
                      className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        pkgPaymentMode === "COMMISSION_5"
                          ? "border-amber-600 bg-amber-50/60 ring-1 ring-amber-600 shadow-xs"
                          : "border-line bg-surface hover:bg-canvas-alt"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">Publish Without Upfront Pay</span>
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900 whitespace-nowrap shrink-0">
                          ৳0 · 5% cut
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted mt-1">
                        Go live immediately for ৳0 upfront; ৳0 attendee surcharge, 5% cut from organizer paid ticket sales.
                      </p>
                    </button>
                  </div>
                )}

                {pkgPaymentMode === "COMMISSION_5" && chosenPkg !== "FEATURED_ADDON" ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-2 text-xs">
                    <p className="font-bold text-ink">Pay-As-You-Go Publishing Terms (5% Organizer Cut)</p>
                    <p className="text-ink-muted leading-relaxed">
                      Your event publishes immediately with <strong>৳0 upfront fee</strong> and <strong>৳0 extra fee for attendees</strong>. For paid ticket sales, <strong>5% platform commission</strong> is deducted from organizer payouts (free registration events remain ৳0). You can upgrade to Basic (2.5%), Promoted (1.5%), Plus (1%), or Premium (0.5%) anytime.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chosenPkg !== "FEATURED_ADDON" && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {db.packages
                          .filter((p) => !p.is_addon)
                          .map((p) => {
                            const feeText = formatCommissionRate(
                              getCommissionBpsForPackage(p.code)
                            );
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setChosenPkg(p.code)}
                                className={`flex flex-col justify-between gap-2 rounded-xl border p-3 text-left transition cursor-pointer ${
                                  chosenPkg === p.code
                                    ? "border-brand-600 bg-brand-50/70 ring-1 ring-brand-600 shadow-xs"
                                    : "border-line bg-surface hover:bg-canvas-alt shadow-xs"
                                }`}
                              >
                                <div>
                                  <span className="block text-xs font-bold text-ink">
                                    {p.name}
                                  </span>
                                  <span className="block text-base font-extrabold text-brand-700 mt-0.5 whitespace-nowrap">
                                    {formatBDT(p.price_minor)}
                                  </span>
                                </div>
                                <span className="inline-flex w-fit items-center rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700 whitespace-nowrap">
                                  {feeText} org cut
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    )}

                    {/* Payment Gateway & Account Details */}
                    <div className="rounded-2xl border border-line bg-canvas-alt p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-ink">1. Select Payment Method</span>
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            ["BKASH_SANDBOX", "NAGAD_SANDBOX", "SSLCOMMERZ_SANDBOX"] as const
                          ).map((gw) => (
                            <button
                              key={gw}
                              type="button"
                              onClick={() => setPkgProvider(gw)}
                              className={`rounded-lg border px-3 py-1 text-[11px] font-semibold cursor-pointer transition ${
                                pkgProvider === gw
                                  ? "border-brand-600 bg-brand-600 text-white shadow-2xs"
                                  : "border-line bg-surface text-ink hover:bg-canvas"
                              }`}
                            >
                              {livePlatformAccounts[gw].label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-brand-200 bg-surface p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-ink-muted">
                            {livePlatformAccounts[pkgProvider].accountLabel}
                          </p>
                          <p className="font-mono text-sm font-bold text-brand-700">
                            {livePlatformAccounts[pkgProvider].accountNumber}
                          </p>
                          <p className="text-[11px] text-ink-muted mt-0.5">
                            {livePlatformAccounts[pkgProvider].instructions}
                          </p>
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <span className="text-[10px] uppercase tracking-wider text-ink-muted block">
                            Payable Total
                          </span>
                          <span className="text-lg font-extrabold text-ink">
                            {formatBDT(
                              db.packages.find((p) => p.code === chosenPkg)?.price_minor ||
                                (chosenPkg === "FEATURED_ADDON" ? 50000 : 79900)
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block font-semibold text-ink mb-1">
                            Sender Number / Account *
                          </label>
                          <input
                            type="text"
                            value={pkgSenderNumber}
                            onChange={(e) => setPkgSenderNumber(e.target.value)}
                            placeholder="e.g. 017XXXXXXXX"
                            className="w-full h-9 rounded-btn border border-line bg-surface px-3 font-mono text-xs text-ink focus:border-brand-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-ink mb-1">
                            Transaction ID (TrxID) *
                          </label>
                          <input
                            type="text"
                            value={pkgTrxId}
                            onChange={(e) => setPkgTrxId(e.target.value)}
                            placeholder="e.g. BKS84K92LM"
                            className="w-full h-9 rounded-btn border border-line bg-surface px-3 font-mono text-xs uppercase text-ink focus:border-brand-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-line">
                  <button
                    type="button"
                    disabled={pkgSubmitting}
                    onClick={() => setPkgTargetEventId(null)}
                    className="rounded-btn border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt cursor-pointer shadow-xs"
                  >
                    Cancel
                  </button>
                  {pkgPaymentMode === "COMMISSION_5" && chosenPkg !== "FEATURED_ADDON" ? (
                    <button
                      type="button"
                      disabled={pkgSubmitting}
                      onClick={() => handlePublishWithCommission(pkgTargetEventId)}
                      className="rounded-btn bg-amber-600 hover:bg-amber-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                    >
                      {pkgSubmitting
                        ? "Publishing..."
                        : "Publish Now (৳0 Upfront · 5% Fee)"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pkgSubmitting}
                      onClick={() =>
                        handleSubmitHostingPayment(pkgTargetEventId, chosenPkg)
                      }
                      className="rounded-btn bg-brand-600 hover:bg-brand-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-50"
                    >
                      {pkgSubmitting
                        ? "Submitting Proof..."
                        : "Submit Payment for Admin Verification"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 6-STEP CREATE EVENT WIZARD (05_UI_UX_Wireframes.docx) */}
      {subTab === "WIZARD" && (
        <div className="rounded-3xl border border-line bg-surface p-6 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-ink">
                6-Step Event Creation & Package Publishing Wizard
              </h2>
              <p className="text-xs text-ink-muted">
                Drafts are saved free of charge (US-01). Choose a package in Step 6 to publish immediately (US-02).
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setWizardStep(s)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                    wizardStep === s
                      ? "bg-brand-600 text-white shadow-xs"
                      : "bg-slate-100 text-ink hover:bg-slate-200"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleWizardComplete} className="space-y-5 text-xs">
            {wizardStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 1 of 6: Event Basics &amp; Custom CNAME
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={wizTitle}
                      onChange={(e) => setWizTitle(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Category *
                    </label>
                    <select
                      value={wizCategory}
                      onChange={(e) => setWizCategory(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    >
                      {db.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.name_bn})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-ink mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    value={wizDescription}
                    onChange={(e) => setWizDescription(e.target.value)}
                    className="w-full rounded-btn border border-line bg-surface p-3.5 text-ink placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                  />
                </div>

                {/* Per-event Custom CNAME Configuration */}
                <div className="rounded-card border border-line bg-canvas-alt p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-bold text-ink flex items-center gap-1.5">
                      <Globe className="h-4 w-4 text-brand-600" />
                      <span>Custom Event CNAME Hostname (Optional)</span>
                    </label>
                    <span className="rounded-full bg-surface border border-line px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-700">
                      Target: {PLATFORM_CNAME_TARGET}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={wizCustomCname}
                    onChange={(e) => setWizCustomCname(e.target.value)}
                    placeholder={`Leave blank for ${defaultEventCname(wizTitle)} (or type custom subdomain/domain)`}
                    className="w-full rounded-btn border border-line bg-surface px-3.5 py-2 text-ink font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                  />
                  <p className="text-[11px] text-ink-muted">
                    Every event receives a <code className="font-mono text-brand-700">{PLATFORM_CNAME_TARGET}</code> CNAME binding (default:{" "}
                    <code className="font-mono text-ink">
                      {wizCustomCname.trim()
                        ? normalizeCustomCname(wizCustomCname).value
                        : defaultEventCname(wizTitle)}
                    </code>
                    ), editable anytime in Organizer Studio or Admin Panel.
                  </p>
                </div>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 2 of 6: Date, Timezone & Bangladesh Venue
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Starts At (Asia/Dhaka)
                    </label>
                    <input
                      type="datetime-local"
                      value={wizStartsAt}
                      onChange={(e) => setWizStartsAt(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Ends At (Asia/Dhaka)
                    </label>
                    <input
                      type="datetime-local"
                      value={wizEndsAt}
                      onChange={(e) => setWizEndsAt(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wizIsOnline}
                    onChange={(e) => setWizIsOnline(e.target.checked)}
                  />
                  <span>This is an Online Livestream Event</span>
                </label>
                {!wizIsOnline && (
                  <div className="space-y-4">
                    {/* Integrated Venue Discovery Callout */}
                    <div className="rounded-card border border-brand-200 bg-brand-50/50 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-ink flex items-center gap-1.5">
                            <Building2 className="size-4 text-brand-600" />
                            Do you already have a reserved venue?
                          </span>
                          <p className="text-[11px] text-ink-muted">
                            Enter existing hall details below, or broadcast an RFQ to verified Bangladesh spaces.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefilledRfqData({
                              event_title: wizTitle,
                              event_date: wizStartsAt?.split("T")[0] || "2027-02-15",
                              expected_guests: 300,
                              location_requirements: {
                                city: wizVenueCity === "Online" ? "Dhaka" : wizVenueCity,
                                preferred_areas: ["Farmgate", "Gulshan"],
                                venue_category: "AUDITORIUM",
                                indoor_outdoor: "INDOOR",
                                required_facilities: ["AC", "GENERATOR", "PARKING"],
                              },
                            });
                            setIsCreatingRfq(true);
                            setSubTab("VENUES_RFQS");
                          }}
                          className="inline-flex items-center gap-1 rounded-btn bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 transition shadow-xs cursor-pointer"
                        >
                          <Sparkles className="size-3.5" /> Find a Venue with Ayojon
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-medium text-ink mb-1">
                          Venue Name
                        </label>
                        <input
                          type="text"
                          value={wizVenueName}
                          onChange={(e) => setWizVenueName(e.target.value)}
                          className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-ink mb-1">
                          City
                        </label>
                        <select
                          value={wizVenueCity}
                          onChange={(e) =>
                            setWizVenueCity(
                              e.target.value as
                                | "Dhaka"
                                | "Chattogram"
                                | "Sylhet"
                                | "Online"
                            )
                          }
                          className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                        >
                          <option value="Dhaka">Dhaka</option>
                          <option value="Chattogram">Chattogram</option>
                          <option value="Sylhet">Sylhet</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 3 of 6: Registration Capacity & Ticket Tier
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Ticket Tier Name
                    </label>
                    <input
                      type="text"
                      value={wizTicketName}
                      onChange={(e) => setWizTicketName(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Ticket Price in BDT (৳0 = Free)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={wizTicketPriceBDT}
                      onChange={(e) =>
                        setWizTicketPriceBDT(Number(e.target.value))
                      }
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Total Seat Capacity
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={wizCapacity}
                      onChange={(e) => setWizCapacity(Number(e.target.value))}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 4 of 6: Branding & Custom Domain Preview
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Brand Accent Color
                    </label>
                    <input
                      type="text"
                      value={wizThemeColor}
                      onChange={(e) => setWizThemeColor(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3.5 py-2.5 text-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1">
                      Organization Custom Domain
                    </label>
                    <input
                      type="text"
                      disabled
                      value={
                        activeOrg.custom_domain ||
                        `ayojon.select/org/${activeOrg.slug}`
                      }
                      className="w-full rounded-btn border border-line bg-canvas-alt px-3.5 py-2.5 text-ink-muted font-mono"
                    />
                  </div>
                </div>

                <div className="grid gap-4 pt-1 sm:grid-cols-2">
                  {/* 1. Event Card Poster (1080 × 1080 px · 1:1 Square) */}
                  <div className="space-y-2 rounded-xl border border-line bg-canvas-alt/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-ink">
                        1. Card Poster Image
                      </label>
                      <span className="rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300 tabular-nums">
                        1080 × 1080 px (1:1)
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      Used on Event Cards &amp; Event Details poster.
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-btn border border-line bg-surface px-3 py-2 text-[11px] font-bold text-ink hover:border-brand-400 transition">
                        <Upload className="size-3.5" aria-hidden />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await resizeImageFileToDataUrl(file, 1080, 1080);
                              setWizCoverImageUrl(dataUrl);
                            } catch {
                              // ignore invalid image
                            }
                          }}
                        />
                      </label>
                      <input
                        type="url"
                        value={wizCoverImageUrl}
                        onChange={(e) => setWizCoverImageUrl(e.target.value)}
                        placeholder="Or paste 1080×1080 image URL..."
                        className="w-full min-w-0 rounded-btn border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {[
                        {
                          label: "Conference",
                          url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1080&h=1080&q=80",
                        },
                        {
                          label: "Stage",
                          url: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1080&h=1080&q=80",
                        },
                        {
                          label: "Campus",
                          url: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1080&h=1080&q=80",
                        },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setWizCoverImageUrl(preset.url)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                            wizCoverImageUrl === preset.url
                              ? "border-brand-600 bg-brand-50 text-brand-700"
                              : "border-line bg-surface text-ink-muted hover:border-brand-300"
                          }`}
                        >
                          <img src={preset.url} alt={preset.label} className="size-3.5 rounded-full object-cover" />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                    {wizCoverImageUrl.trim() && (
                      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-canvas-alt aspect-square w-28">
                        <img
                          src={wizCoverImageUrl}
                          alt="Event card poster preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* 2. Hero Wide Banner (1920 × 720 px · 24:9 Wide) */}
                  <div className="space-y-2 rounded-xl border border-line bg-canvas-alt/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-ink">
                        2. Hero Wide Banner
                      </label>
                      <span className="rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300 tabular-nums">
                        1920 × 720 px (24:9)
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      Used in the Homepage Featured Carousel. Falls back to Card Poster if blank.
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-btn border border-line bg-surface px-3 py-2 text-[11px] font-bold text-ink hover:border-brand-400 transition">
                        <Upload className="size-3.5" aria-hidden />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await resizeImageFileToDataUrl(file, 1920, 720);
                              setWizBannerImageUrl(dataUrl);
                            } catch {
                              // ignore invalid image
                            }
                          }}
                        />
                      </label>
                      <input
                        type="url"
                        value={wizBannerImageUrl}
                        onChange={(e) => setWizBannerImageUrl(e.target.value)}
                        placeholder="Or paste 1920×720 wide banner URL..."
                        className="w-full min-w-0 rounded-btn border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {[
                        {
                          label: "Festival Wide",
                          url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1920&h=720&q=80",
                        },
                        {
                          label: "Summit Wide",
                          url: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1920&h=720&q=80",
                        },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setWizBannerImageUrl(preset.url)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                            wizBannerImageUrl === preset.url
                              ? "border-brand-600 bg-brand-50 text-brand-700"
                              : "border-line bg-surface text-ink-muted hover:border-brand-300"
                          }`}
                        >
                          <img src={preset.url} alt={preset.label} className="size-3.5 rounded-full object-cover" />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                    {wizBannerImageUrl.trim() && (
                      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-canvas-alt aspect-[24/9] w-full">
                        <img
                          src={wizBannerImageUrl}
                          alt="Hero wide banner preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {wizardStep === 5 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 5 of 6: Pre-Publish Validation Checklist
                </h3>
                <div className="rounded-card border border-line bg-canvas-alt p-4 space-y-2">
                  <p className="text-sm font-bold text-ink">{wizTitle}</p>
                  <p className="text-ink-muted">{wizDescription}</p>
                  <div className="flex flex-wrap gap-4 pt-2 text-brand-700 font-medium">
                    <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-600" /> Title & Schedule Validated</span>
                    <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-600" /> Capacity: {wizCapacity} seats</span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-600" /> Ticket Price:{" "}
                      {wizTicketPriceBDT === 0
                        ? "Free (৳0)"
                        : `৳${wizTicketPriceBDT}`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {wizardStep === 6 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-brand-700">
                  Step 6 of 6: Choose Draft, 5% Pay-As-You-Go, or Hosting Plan
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div
                    onClick={() => setWizPackageChoice("DRAFT_ONLY")}
                    className={`rounded-card border p-3.5 cursor-pointer transition ${
                      wizPackageChoice === "DRAFT_ONLY"
                        ? "border-brand-600 bg-brand-50/70 ring-1 ring-brand-600 shadow-xs"
                        : "border-line bg-surface hover:bg-canvas-alt shadow-xs"
                    }`}
                  >
                    <p className="font-bold text-ink">Save Draft Only</p>
                    <p className="text-lg font-extrabold text-brand-700 mt-1">
                      Free (৳0)
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1">
                      Private draft; publish anytime later
                    </p>
                  </div>

                  <div
                    onClick={() => setWizPackageChoice("COMMISSION_5")}
                    className={`rounded-card border p-3.5 cursor-pointer transition ${
                      wizPackageChoice === "COMMISSION_5"
                        ? "border-amber-600 bg-amber-50/70 ring-1 ring-amber-600 shadow-xs"
                        : "border-line bg-surface hover:bg-canvas-alt shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold text-ink">Pay-As-You-Go</p>
                      <span className="rounded bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                        5% fee
                      </span>
                    </div>
                    <p className="text-lg font-extrabold text-amber-800 mt-1">
                      ৳0 Upfront
                    </p>
                    <p className="text-[11px] text-ink-muted mt-1">
                      Go live now; 5% deducted from paid tickets
                    </p>
                  </div>

                  {db.packages
                    .filter((p) => !p.is_addon)
                    .map((p) => {
                      const feeText = formatCommissionRate(
                        getCommissionBpsForPackage(p.code)
                      );
                      return (
                        <div
                          key={p.id}
                          onClick={() => setWizPackageChoice(p.code)}
                          className={`rounded-card border p-3.5 cursor-pointer transition ${
                            wizPackageChoice === p.code
                              ? "border-brand-600 bg-brand-50/70 ring-1 ring-brand-600 shadow-xs"
                              : "border-line bg-surface hover:bg-canvas-alt shadow-xs"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-bold text-ink">{p.name}</p>
                            <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              {feeText} fee
                            </span>
                          </div>
                          <p className="text-lg font-extrabold text-brand-700 mt-1">
                            {formatBDT(p.price_minor)}
                          </p>
                          <p className="text-[11px] text-ink-muted mt-1">
                            Admin verifies TrxID to publish
                          </p>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-line pt-4">
              <button
                type="button"
                disabled={wizardStep === 1}
                onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                className="rounded-btn border border-line bg-surface px-4 py-2 font-semibold text-ink hover:bg-canvas-alt disabled:opacity-40 cursor-pointer shadow-xs"
              >
                ← Previous Step
              </button>
              {wizardStep < 6 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((s) => Math.min(6, s + 1))}
                  className="rounded-btn bg-brand-600 hover:bg-brand-700 px-5 py-2 font-bold text-white shadow-sm transition cursor-pointer"
                >
                  Next Step ({wizardStep}/6) →
                </button>
              ) : (
                <button
                  type="submit"
                  className="rounded-btn bg-brand-600 hover:bg-brand-700 px-6 py-2.5 font-bold text-white shadow-sm transition cursor-pointer"
                >
                  {wizPackageChoice === "DRAFT_ONLY"
                    ? "Save Private Event Draft (৳0)"
                    : wizPackageChoice === "COMMISSION_5"
                    ? "Publish Event Now (৳0 Upfront · 5% Fee)"
                    : `Create Draft & Pay ${formatBDT(
                        db.packages.find((p) => p.code === wizPackageChoice)
                          ?.price_minor || 79900
                      )}`}
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: ATTENDEES, CSV EXPORT & CROSS-TENANT RLS TEST (QA-010) */}
      {subTab === "ATTENDEES" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-ink">
                Select Event:
              </label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="rounded-btn border border-line bg-surface px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
              >
                {orgEvents.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/v1/events/${selectedEventId}/attendees?format=csv`}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  // Trigger via window fetch with x-user-id header to download CSV
                }}
                onClickCapture={async (e) => {
                  e.preventDefault();
                  let csvText: string | null = null;
                  try {
                    const res = await fetch(
                      `/api/v1/events/${selectedEventId}/attendees?format=csv`,
                      {
                        headers: {
                          "x-user-id": actorForOrg,
                          "x-actor-user-id": actorForOrg,
                        },
                      }
                    );
                    const ct = res.headers.get("content-type") || "";
                    if (res.ok && ct.includes("text/csv")) {
                      csvText = await res.text();
                    }
                  } catch {
                    // Static hosting fallback below
                  }

                  if (!csvText) {
                    const esc = (v: string) => `"${(v || "").replace(/"/g, '""')}"`;
                    const regs = (db.registrations || []).filter((r) => r.event_id === selectedEventId);
                    const header = "Registration ID,Name,Email,Phone,Institute/Company,Ticket Tier,Status,Registered At";
                    const rows = regs.map((r) => {
                      const tt = (db.ticket_types || []).find((t) => t.id === r.ticket_type_id);
                      return [
                        esc(r.id),
                        esc(r.attendee_name),
                        esc(r.attendee_email),
                        esc(r.attendee_phone || ""),
                        esc(r.institute_or_company || ""),
                        esc(tt?.name || r.ticket_type_id),
                        esc(r.status),
                        esc(r.created_at),
                      ].join(",");
                    });
                    csvText = [header, ...rows].join("\n");
                  }

                  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `attendees-${selectedEventId}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setStatusBanner({
                    type: "success",
                    text: "Attendee CSV exported successfully!",
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-btn bg-brand-50 border border-brand-200 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 transition cursor-pointer shadow-sm"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Attendee CSV</span>
              </a>
            </div>
          </div>

          <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase font-semibold text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Attendee Name</th>
                  <th className="px-4 py-3">Email & Phone</th>
                  <th className="px-4 py-3">University / Org</th>
                  <th className="px-4 py-3">Campaign Attribution</th>
                  <th className="px-4 py-3">Marketing Opt-in</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {db.registrations
                  .filter((r) => r.event_id === selectedEventId)
                  .map((r) => (
                    <tr key={r.id} className="hover:bg-canvas-alt/75 transition-colors">
                      <td className="px-4 py-3 font-bold text-ink">
                        {r.attendee_name}
                      </td>
                      <td className="px-4 py-3 text-ink">
                        <div className="font-medium">{r.attendee_email}</div>
                        <div className="text-[10px] text-ink-muted">
                          {r.attendee_phone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {r.institute_or_company || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono font-medium text-brand-700">
                        {r.campaign_code || "Direct / Organic"}
                      </td>
                      <td className="px-4 py-3">
                        {r.marketing_consent ? (
                          <span className="inline-flex items-center font-medium text-brand-700">
                            Opted In
                          </span>
                        ) : (
                          <span className="text-ink-muted">Operational Only</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[10px] font-bold text-brand-700">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ORDERS & PAYMENT STATUS */}
      {subTab === "ORDERS" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-sm">
            <div>
              <h3 className="text-base font-bold text-ink">Ticket Orders & Invoices ({orgOrders.length})</h3>
              <p className="text-xs text-ink-muted">All booking transactions processed for your events</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", "AWAITING_VERIFICATION", "PAID", "PENDING", "FAILED"] as const).map((st) => {
                const pendingCount =
                  st === "AWAITING_VERIFICATION"
                    ? orgOrders.filter((o) => o.status === "AWAITING_VERIFICATION").length
                    : 0;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      orderStatusFilter === st
                        ? "bg-brand-600 text-white"
                        : "bg-canvas-alt text-ink-muted hover:text-ink"
                    }`}
                  >
                    {st === "ALL"
                      ? "All Orders"
                      : st === "AWAITING_VERIFICATION"
                      ? `Needs Verification (${pendingCount})`
                      : st}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-card border border-line bg-surface p-4 shadow-xs">
              <span className="text-[11px] font-medium text-ink-muted">Gross Ticket Sales</span>
              <p className="mt-1 text-xl font-extrabold text-ink">{formatBDT(orgTicketRevenueMinor)}</p>
              <span className="text-[11px] text-emerald-700 font-medium">৳0 extra fee charged to attendees</span>
            </div>
            <div className="rounded-card border border-brand-200 bg-brand-50/60 p-4 shadow-xs">
              <span className="text-[11px] font-medium text-brand-700">Platform Commission Cut</span>
              <p className="mt-1 text-xl font-extrabold text-brand-700">-{formatBDT(orgCommissionCutMinor)}</p>
              <span className="text-[11px] text-ink-muted">Deducted by event hosting tier</span>
            </div>
            <div className="rounded-card border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
              <span className="text-[11px] font-medium text-emerald-800">Organizer Net Payout</span>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">{formatBDT(orgNetPayoutMinor)}</p>
              <span className="text-[11px] text-emerald-800/80">Net payout after platform cut</span>
            </div>
          </div>

          <ReceivingAccountCard
            userId={currentUser.id}
            organizationId={activeOrg?.id}
            initialAccount={activeOrg?.payout_settings || currentUser.receiving_account}
            title="Organizer Receiving & Ticket Payout Account"
            description="Set the bKash, Nagad, Rocket, or Bank account where Ayojon settles your net ticket sales after platform commission."
          />

          <div className="overflow-x-auto rounded-card border border-line bg-surface shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase font-semibold text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Order Ref</th>
                  <th className="px-4 py-3">Buyer Name &amp; Email</th>
                  <th className="px-4 py-3">Target Event</th>
                  <th className="px-4 py-3">Payment / TrxID</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Platform Cut / Net</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orgOrders
                  .filter((o) => orderStatusFilter === "ALL" || o.status === orderStatusFilter)
                  .map((o) => {
                    const evt = db.events.find((e) => e.id === o.event_id);
                    const needsVerify = o.status === "AWAITING_VERIFICATION" || o.status === "PENDING";
                    const ticketCut =
                      o.order_type === "TICKET" && (o.subtotal_minor > 0 || o.total_minor > 0)
                        ? computeOrganizerNetPayout(
                            o.subtotal_minor || o.total_minor,
                            evt?.package_code,
                            evt?.commission_bps
                          )
                        : null;
                    return (
                      <tr key={o.id} className="hover:bg-canvas-alt/60 transition">
                        <td className="px-4 py-3 font-mono font-bold text-brand-700">#{o.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-ink">{o.attendee_name}</div>
                          <div className="text-[11px] text-ink-muted">{o.attendee_email}</div>
                        </td>
                        <td className="px-4 py-3 text-ink max-w-[200px] truncate">{evt?.title ?? o.event_id}</td>
                        <td className="px-4 py-3">
                          {o.payment_reference ? (
                            <div>
                              <span className="font-mono font-bold text-ink">{o.payment_reference}</span>
                              <div className="text-[11px] text-ink-muted">
                                {(o.payment_provider || "MFS").replace(/_SANDBOX/g, "")}
                                {o.sender_number ? ` · ${o.sender_number}` : ""}
                              </div>
                            </div>
                          ) : (
                            <span className="text-ink-muted">
                              {new Date(o.created_at).toLocaleString("en-GB", {
                                dateStyle: "medium",
                                timeZone: "Asia/Dhaka",
                              })}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-ink">
                          {formatBDT(o.total_minor)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {ticketCut ? (
                            <div className="font-mono">
                              <div className="text-[11px] font-semibold text-brand-700">
                                Cut: -{formatBDT(ticketCut.commissionMinor)} ({ticketCut.commissionLabel})
                              </div>
                              <div className="text-[11px] font-bold text-emerald-700">
                                Net: {formatBDT(ticketCut.netPayoutMinor)}
                              </div>
                            </div>
                          ) : o.order_type !== "TICKET" ? (
                            <div className="text-[11px] text-ink-muted">
                              <div className="font-semibold text-ink">Platform Hosting Fee</div>
                              <div>No ticket cut</div>
                            </div>
                          ) : (
                            <span className="text-[11px] text-ink-muted">Free pass (৳0)</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              o.status === "PAID"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : o.status === "AWAITING_VERIFICATION" || o.status === "PENDING"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-red-50 text-danger border border-red-200"
                            }`}
                          >
                            {o.status === "AWAITING_VERIFICATION" ? "VERIFY NEEDED" : o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {o.order_type !== "TICKET" ? (
                            <span className="text-[11px] font-medium text-ink-muted">
                              {o.status === "PAID"
                                ? "Verified by Platform Admin"
                                : o.status === "AWAITING_VERIFICATION" || o.status === "PENDING"
                                ? "Awaiting Platform Admin Review"
                                : "Closed"}
                            </span>
                          ) : needsVerify ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onAction(
                                    "VERIFY_ORDER_PAYMENT",
                                    { orderId: o.id, approve: true },
                                    actorForOrg
                                  );
                                  setStatusBanner({
                                    type: "success",
                                    text: `Payment verified for #${o.id} — QR ticket issued to ${o.attendee_email}!`,
                                  });
                                }}
                                className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                              >
                                Accept &amp; Verify
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onAction(
                                    "VERIFY_ORDER_PAYMENT",
                                    { orderId: o.id, approve: false },
                                    actorForOrg
                                  );
                                  setStatusBanner({
                                    type: "error",
                                    text: `Order #${o.id} rejected and reserved seats released.`,
                                  });
                                }}
                                className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-ink-muted">
                              {o.status === "PAID" ? "Ticket Issued" : "Closed"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ANALYTICS, PROMOTIONS & UTM CAMPAIGNS */}
      {subTab === "ANALYTICS" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-card border border-line bg-surface p-4 shadow-sm">
              <span className="text-xs text-ink-muted font-medium">Total Page Views</span>
              <p className="text-2xl font-extrabold text-ink mt-1">{totalViews.toLocaleString()}</p>
              <p className="text-[11px] text-brand-700 mt-0.5">Across {orgEvents.length} events</p>
            </div>
            <div className="rounded-card border border-line bg-surface p-4 shadow-sm">
              <span className="text-xs text-ink-muted font-medium">Conversion Rate</span>
              <p className="text-2xl font-extrabold text-teal-700 mt-1">
                {totalViews > 0 ? ((orgTicketsSold / totalViews) * 100).toFixed(1) : "0.0"}%
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">Ticket sales / Views</p>
            </div>
            <div className="rounded-card border border-line bg-surface p-4 shadow-sm">
              <span className="text-xs text-ink-muted font-medium">Campaign Links</span>
              <p className="text-2xl font-extrabold text-ink mt-1">{orgCampaignLinks.length}</p>
              <p className="text-[11px] text-ink-muted mt-0.5">Active referral URLs</p>
            </div>
            <div className="rounded-card border border-line bg-surface p-4 shadow-sm">
              <span className="text-xs text-ink-muted font-medium">Attributed Revenue</span>
              <p className="text-2xl font-extrabold text-brand-700 mt-1">
                {formatBDT(orgCampaignLinks.reduce((sum, c) => sum + c.revenue_minor, 0))}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">Tracked via last-touch</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-card border border-line bg-surface p-5 space-y-4 text-xs shadow-sm">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <Link2 className="h-4 w-4 text-brand-600" />
                Create Campaign Attribution Link
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-ink font-medium mb-1">Target Event</label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    disabled={orgEvents.length === 0}
                    className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm disabled:opacity-50"
                  >
                    {orgEvents.length === 0 ? (
                      <option value="">Create an event first to generate tracking links</option>
                    ) : (
                      orgEvents.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-ink font-medium mb-1">
                    Campaign Referral Code
                  </label>
                  <input
                    type="text"
                    value={cmpCode}
                    onChange={(e) => setCmpCode(e.target.value)}
                    className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-brand-700 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-ink font-medium mb-1">UTM Source</label>
                    <input
                      type="text"
                      value={cmpSource}
                      onChange={(e) => setCmpSource(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-ink font-medium mb-1">UTM Medium</label>
                    <input
                      type="text"
                      value={cmpMedium}
                      onChange={(e) => setCmpMedium(e.target.value)}
                      className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!selectedEventId}
                  onClick={async () => {
                    if (!selectedEventId) return;
                    await onAction(
                      "CREATE_CAMPAIGN_LINK",
                      {
                        eventId: selectedEventId,
                        code: cmpCode,
                        source: cmpSource,
                        medium: cmpMedium,
                        campaign: cmpName,
                      },
                      actorForOrg
                    );
                    setStatusBanner({
                      type: "success",
                      text: `Created tracking link: https://ayojon.select/e/${selectedEventId}?ref=${cmpCode}`,
                    });
                  }}
                  className="w-full rounded-btn bg-brand-600 py-2.5 font-bold text-white hover:bg-brand-700 transition shadow-sm cursor-pointer disabled:opacity-50"
                >
                  Generate Attribution Link
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-card border border-line bg-surface p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-brand-600" />
                Campaign Conversion & Revenue Attribution (LAST_TOUCH)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line bg-canvas-alt text-[11px] uppercase font-semibold text-ink-muted">
                    <tr>
                      <th className="py-2.5 px-3">Code</th>
                      <th className="py-2.5 px-3">Source / Medium</th>
                      <th className="py-2.5 px-3">Clicks</th>
                      <th className="py-2.5 px-3">Conversions</th>
                      <th className="py-2.5 px-3">Attributed Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {orgCampaignLinks.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-ink-muted">
                          No campaign attribution links created for {activeOrg.name} yet.
                        </td>
                      </tr>
                    ) : (
                      orgCampaignLinks.map((c) => (
                        <tr key={c.id} className="hover:bg-canvas-alt/75 transition-colors">
                          <td className="py-2.5 px-3 font-mono font-bold text-brand-700">
                            {c.code}
                          </td>
                          <td className="py-2.5 px-3 text-ink-muted">
                            {c.source} / {c.medium}
                          </td>
                          <td className="py-2.5 px-3 text-ink">{c.clicks}</td>
                          <td className="py-2.5 px-3 font-bold text-ink">
                            {c.conversions}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-brand-700">
                            {formatBDT(c.revenue_minor)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SPONSORS & BRAND MONETIZATION */}
      {subTab === "SPONSORS" && (
        <div className="space-y-4">
          <div className="rounded-card border border-line bg-surface p-5 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <Award className="size-5 text-coral" />
                Sponsor Inquiries & Monetization Leads ({orgSponsors.length})
              </h3>
              <p className="text-xs text-ink-muted">
                Corporate brand partnerships and exhibition sponsorship offers for your events
              </p>
            </div>
          </div>

          {orgSponsors.length === 0 ? (
            <div className="rounded-card border border-line bg-surface p-8 text-center space-y-2">
              <Award className="mx-auto size-8 text-ink-muted/40" />
              <p className="text-sm font-bold text-ink">No Sponsor Inquiries Yet</p>
              <p className="text-xs text-ink-muted max-w-md mx-auto">
                When companies submit corporate sponsorship proposals or booth applications for your events, they will
                appear here for your review and contract finalization.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {orgSponsors.map((sp) => {
                const targetEvent = db.events.find((e) => e.id === sp.event_id);
                return (
                  <div key={sp.id} className="rounded-card border border-line bg-surface p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-700 uppercase tracking-wider">
                        {sp.placement_tier.replace(/_/g, " ")}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          sp.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {sp.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-ink">{sp.company_name}</h4>
                      <p className="text-xs text-ink-muted">
                        Contact: <strong className="text-ink">{sp.sponsor_name}</strong> ({sp.contact_email})
                      </p>
                      <p className="text-xs text-ink-muted mt-1">
                        Event: <strong className="text-brand-700">{targetEvent?.title || sp.event_id}</strong>
                      </p>
                    </div>

                    <div className="rounded-xl bg-canvas-alt/70 p-3 text-xs text-ink-muted border border-line/80">
                      <p className="font-semibold text-ink">Sponsor Proposal:</p>
                      <p className="mt-1 leading-relaxed">{sp.message}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                      <div>
                        <span className="text-[11px] text-ink-muted">Offered Budget:</span>
                        <p className="text-base font-extrabold text-brand-700">{formatBDT(sp.budget_minor)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {sp.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await onAction(
                                  "REVIEW_SPONSOR_INQUIRY",
                                  { inquiryId: sp.id, status: "APPROVED" },
                                  actorForOrg
                                );
                                setStatusBanner({
                                  type: "success",
                                  text: `Approved ${sp.company_name} (${sp.placement_tier.replace(/_/g, " ")}) for ${targetEvent?.title || "your event"}!`,
                                });
                              }}
                              className="rounded-btn bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
                            >
                              Approve Proposal
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await onAction(
                                  "REVIEW_SPONSOR_INQUIRY",
                                  { inquiryId: sp.id, status: "DECLINED" },
                                  actorForOrg
                                );
                                setStatusBanner({
                                  type: "warning",
                                  text: `Declined sponsorship proposal from ${sp.company_name}.`,
                                });
                              }}
                              className="rounded-btn border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        <a
                          href={`mailto:${sp.contact_email}?subject=Regarding Sponsorship for ${encodeURIComponent(
                            targetEvent?.title || "Ayojon Event"
                          )}`}
                          className="rounded-btn bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 transition"
                        >
                          Reply by Email
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 8: VENUE BOOKING & VENDOR QUOTATIONS MARKETPLACE */}
      {subTab === "VENUES_RFQS" && (
        <div className="space-y-6">
          {/* HEADER BANNER */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700 mb-1">
                <Building2 className="size-3.5" />
                <span>Venue & Vendor Quotation Marketplace</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Event Requirements & RFQ Management
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Broadcast event specifications to partner spaces, compare itemized quotations, negotiate rates, and lock venue dates with deposit tracking.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAiModal(true)}
                className="inline-flex items-center gap-1.5 rounded-btn border border-brand-300 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition shadow-xs cursor-pointer"
              >
                <Sparkles className="size-3.5 text-brand-600" />
                <span>AI Event Assistant</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrefilledRfqData(undefined);
                  setIsCreatingRfq(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-btn bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 transition shadow-xs cursor-pointer"
              >
                <PlusCircle className="size-3.5" />
                <span>Create New RFQ</span>
              </button>
              <Link
                href="/services#quote-builder"
                className="inline-flex items-center gap-1.5 rounded-btn border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-canvas-alt transition shadow-xs"
              >
                <Eye className="size-3.5 text-ink-muted" />
                <span>Managed Firm Quote</span>
              </Link>
            </div>
          </div>

          {/* ACTIVE RFQ BUILDER VIEW */}
          {isCreatingRfq ? (
            <RfqBuilderWizard
              initialRfq={prefilledRfqData}
              onClose={() => {
                setIsCreatingRfq(false);
                setPrefilledRfqData(undefined);
              }}
              onSubmitSuccess={(newRfq) => {
                onAction("SUBMIT_VENUE_RFQ", newRfq as unknown as Record<string, unknown>, currentUser?.id);
                setIsCreatingRfq(false);
                setPrefilledRfqData(undefined);
              }}
            />
          ) : comparingRfq ? (
            /* ACTIVE QUOTATION COMPARISON VIEW */
            <QuotationComparisonView
              rfq={comparingRfq}
              quotations={quotationList.filter((q) => q.rfq_id === comparingRfq.id)}
              onAcceptQuotation={(q) => setActiveConfirmQuote(q)}
              onBack={() => setComparingRfq(null)}
            />
          ) : (
            /* DEFAULT LIST VIEW */
            <div className="space-y-6">
              {/* METRIC CARDS */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-card border border-line bg-surface p-4 shadow-card">
                  <span className="text-xs text-ink-muted">Active Requirements</span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-ink">{rfqList.length}</span>
                    <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                      {rfqList.length > 0 ? "Transmitted" : "None Yet"}
                    </span>
                  </div>
                  <span className="mt-2 block text-[11px] text-ink-muted">
                    {rfqList.length > 0 ? "Broadcasted to partner network" : "Create an RFQ or plan via AI"}
                  </span>
                </div>

                <div className="rounded-card border border-line bg-surface p-4 shadow-card">
                  <span className="text-xs text-ink-muted">Incoming Quotations</span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-brand-700">{quotationList.length}</span>
                    <span className="text-xs font-semibold text-emerald-600">
                      {quotationList.length > 0 ? "Active Bids" : "Awaiting Bids"}
                    </span>
                  </div>
                  <span className="mt-2 block text-[11px] text-ink-muted truncate">
                    {quotationList.length > 0
                      ? Array.from(new Set(quotationList.map((q) => q.provider_name))).join(" & ")
                      : "Providers respond inside your RFQs"}
                  </span>
                </div>

                <div className="rounded-card border border-line bg-surface p-4 shadow-card">
                  <span className="text-xs text-ink-muted">Confirmed Space Bookings</span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-emerald-600">{bookingList.length}</span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {bookingList.length > 0 ? "Date Locked" : "Unbooked"}
                    </span>
                  </div>
                  <span className="mt-2 block text-[11px] text-ink-muted">
                    {bookingList[0]?.event_date
                      ? `Locked for ${bookingList[0].event_date}`
                      : "Accept a quotation to lock date"}
                  </span>
                </div>

                <div className="rounded-card border border-line bg-surface p-4 shadow-card">
                  <span className="text-xs text-ink-muted">Budget Commitment</span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-brand-700">
                      {formatWholeBDT(totalBudgetCommitmentBdt)}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">BDT</span>
                  </div>
                  <span className="mt-2 block text-[11px] text-ink-muted">
                    {totalDepositPaidBdt > 0
                      ? `${formatWholeBDT(totalDepositPaidBdt)} deposit verified`
                      : "Target RFQ allocation"}
                  </span>
                </div>
              </div>

              {/* ACTIVE RFQS LIST */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink flex items-center gap-2">
                    <FileText className="size-4 text-brand-600" />
                    <span>Your Submitted Event Requirements ({rfqList.length})</span>
                  </h3>
                </div>

                {rfqList.length === 0 ? (
                  <div className="rounded-card border border-dashed border-line bg-surface p-8 text-center space-y-2">
                    <Building2 className="size-8 text-ink-muted/40 mx-auto" />
                    <p className="text-sm font-bold text-ink">No active RFQs for {activeOrg.name}</p>
                    <p className="text-xs text-ink-muted max-w-md mx-auto">
                      Click Create New RFQ or open Ayojon AI Assistant to generate and broadcast venue &amp; catering requirements.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {rfqList.map((rfq) => {
                      const rfqQuotes = quotationList.filter((q) => q.rfq_id === rfq.id);
                      const facilities = rfq.location_requirements?.required_facilities || [];
                      const services = rfq.additional_services || [];
                      const cityLabel = rfq.location_requirements?.city?.trim() || "Dhaka";
                      return (
                        <div
                          key={rfq.id}
                          className="rounded-card border border-line bg-surface p-5 shadow-card space-y-4 hover:border-brand-300 transition"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                                  {rfq.location_requirements?.venue_category || "AUDITORIUM"}
                                </span>
                                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  {rfqQuotes.length > 0 ? "Quotations Received" : "Awaiting Quotes"}
                                </span>
                              </div>
                              <h4 className="text-base font-bold text-ink">{rfq.event_title}</h4>
                              <p className="text-xs text-ink-muted mt-1 max-w-2xl">{rfq.description}</p>
                            </div>

                            <div className="text-right">
                              <span className="block text-[11px] text-ink-muted">Target Budget</span>
                              <span className="text-lg font-bold text-brand-700">
                                {formatWholeBDT(rfq.budget?.total_budget_bdt || 0)}
                              </span>
                              <span className="block text-[10px] text-emerald-600">
                                {rfq.budget?.flexible !== false ? "Flexible (+/-15%)" : "Strict Cap"}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-canvas-alt p-3 rounded-btn border border-line">
                            <div>
                              <span className="block text-[10px] text-ink-muted">Event Date:</span>
                              <span className="font-semibold text-ink">
                                {rfq.event_date ? `${rfq.event_date} (${rfq.start_time || "09:00"} - ${rfq.end_time || "21:00"})` : "Date TBD"}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-ink-muted">Guest Count:</span>
                              <span className="font-semibold text-ink">{rfq.expected_guests || 200} Attendees</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-ink-muted">City / Area:</span>
                              <span className="font-semibold text-ink">{cityLabel}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-ink-muted">Additional Services:</span>
                              <span className="font-semibold text-brand-700">{services.length} requested</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                            <div className="flex flex-wrap gap-1">
                              {facilities.map((fac) => (
                                <span
                                  key={fac}
                                  className="rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] text-ink-muted font-medium"
                                >
                                  {fac}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await onAction("CANCEL_VENUE_RFQ", { rfqId: rfq.id }, actorForOrg);
                                    setStatusBanner({
                                      type: "warning",
                                      text: `Withdrew RFQ "${rfq.event_title}".`,
                                    });
                                  } catch (err: any) {
                                    setStatusBanner({
                                      type: "error",
                                      text: err?.message || "Failed to withdraw RFQ.",
                                    });
                                  }
                                }}
                                title="Withdraw / remove this RFQ"
                                className="inline-flex items-center gap-1 rounded-btn border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                                <span className="hidden sm:inline">Withdraw</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveChatRfq(rfq)}
                                className="inline-flex items-center gap-1 rounded-btn border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas-alt transition shadow-xs cursor-pointer"
                              >
                                <MessageSquare className="size-3.5 text-brand-600" />
                                <span>Clarifications</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setComparingRfq(rfq)}
                                className={`inline-flex items-center gap-1.5 rounded-btn px-3.5 py-1.5 text-xs font-semibold transition shadow-xs cursor-pointer ${
                                  rfqQuotes.length > 0
                                    ? "bg-brand-600 text-white hover:bg-brand-700"
                                    : "border border-line bg-canvas-alt text-ink-muted hover:bg-surface hover:text-ink"
                                }`}
                              >
                                <Layers className="size-3.5" />
                                <span>Compare Quotations ({rfqQuotes.length})</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* CONFIRMED BOOKINGS */}
              <div className="space-y-4 pt-4 border-t border-line">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-ink flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    <span>Confirmed Venue Reservations & Escrow Holds ({bookingList.length})</span>
                  </h3>
                </div>

                {bookingList.length === 0 ? (
                  <div className="rounded-card border border-dashed border-line bg-surface p-6 text-center text-xs text-ink-muted">
                    No confirmed venue bookings yet. Compare provider quotations on an active RFQ to lock dates.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookingList.map((b) => {
                      const matchedVp =
                        db.venue_profiles.find((vp) => vp.id === b.venue_id) ||
                        PARTNER_VENUES.find((pv) => pv.id === b.venue_id);
                      const venueDisplayName = matchedVp?.name || b.venue_id || "Confirmed Venue Space";
                      return (
                        <div
                          key={b.id}
                          className="rounded-card border border-emerald-200 bg-emerald-50/30 p-5 shadow-sm space-y-3"
                        >
                          <div className="flex flex-wrap justify-between items-start gap-2">
                            <div>
                              <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                Calendar Locked
                              </span>
                              <h4 className="text-base font-bold text-ink mt-1">
                                {venueDisplayName}
                              </h4>
                              <span className="text-xs text-ink-muted">
                                Target Date: <strong className="text-ink">{b.event_date}</strong> &bull; Voucher:{" "}
                                <span className="font-mono font-bold text-brand-700">{b.id}</span>
                              </span>
                            </div>

                            <div className="text-right">
                              <span className="text-xl font-bold text-brand-700">
                                {formatWholeBDT(b.total_agreed_bdt)}
                              </span>
                              <span className="block text-xs font-bold text-emerald-700">
                                Escrow Deposit Verified: {formatWholeBDT(b.deposit_paid_bdt)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between text-xs pt-2 border-t border-emerald-200 text-ink-muted">
                            <span>Payment Channel: bKash Escrow Ref #{b.payment_reference_id}</span>
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline cursor-pointer"
                            >
                              <Printer className="size-3.5" /> Print Agreement Voucher
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI ASSISTANT MODAL */}
          {showAiModal && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm animate-in fade-in"
            >
              <div className="relative w-full max-w-4xl h-[700px]">
                <button
                  onClick={() => setShowAiModal(false)}
                  className="absolute -top-3 -right-3 z-10 size-8 rounded-full bg-surface border border-line flex items-center justify-center text-ink-muted hover:text-ink shadow-md"
                >
                  &times;
                </button>
                <AIAssistantWidget
                  standalone
                  onTransferToRfq={(extracted) => {
                    setPrefilledRfqData(extracted);
                    setIsCreatingRfq(true);
                    setShowAiModal(false);
                  }}
                />
              </div>
            </div>
          )}

          {/* IN-CONTEXT CHAT MODAL */}
          {activeChatRfq && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm animate-in fade-in"
            >
              <div className="relative w-full max-w-lg">
                <button
                  onClick={() => setActiveChatRfq(null)}
                  className="absolute -top-3 -right-3 z-10 size-8 rounded-full bg-surface border border-line flex items-center justify-center text-ink-muted hover:text-ink shadow-md"
                >
                  &times;
                </button>
                <RfqMessageThread
                  rfqId={activeChatRfq.id}
                  providerName={
                    quotationList.find((q) => q.rfq_id === activeChatRfq.id)?.provider_name ||
                    "Matched Venue & Vendor Partners"
                  }
                  currentRole="ORGANIZER"
                />
              </div>
            </div>
          )}

          {/* BOOKING CONFIRMATION MODAL */}
          {activeConfirmQuote && comparingRfq && (
            <BookingConfirmationModal
              rfq={comparingRfq}
              quotation={activeConfirmQuote}
              open={true}
              onClose={() => setActiveConfirmQuote(null)}
              onBookingConfirmed={(b) => {
                onAction("BOOK_VENUE_ESCROW", b as unknown as Record<string, unknown>, actorForOrg);
                setActiveConfirmQuote(null);
                setComparingRfq(null);
              }}
            />
          )}
        </div>
      )}

      {/* TAB 5: CUSTOM DOMAIN, PER-EVENT CNAMEs & TEAM RBAC */}
      {subTab === "SETTINGS" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Organization Custom Domain */}
          <div className="rounded-card border border-line bg-surface p-5 space-y-4 text-xs shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <Globe className="h-4 w-4 text-brand-600" />
                <span>Organization Custom Domain</span>
              </h3>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                  activeOrg.custom_domain_status === "VERIFIED"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : activeOrg.custom_domain_status === "ERROR"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-canvas-alt border-line text-ink-muted"
                }`}
              >
                {formatDomainStatusLabel(activeOrg.custom_domain_status)}
              </span>
            </div>

            <p className="text-ink-muted leading-relaxed">
              Bind a custom domain or <code className="font-mono text-ink">*.ayojon.select</code> handle to your organization portal. Even while DNS propagates, your default URL{" "}
              <code className="font-mono text-brand-700">ayojon.select/org/{activeOrg.slug}</code> stays active.
            </p>

            {/* DNS CNAME Target Setup Box */}
            <div className="rounded-xl border border-line bg-canvas-alt p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                  DNS Record Setup
                </span>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-surface border border-line px-1.5 py-0.5 font-mono font-bold text-ink">
                    Type: CNAME
                  </span>
                  <span className="font-mono font-semibold text-brand-700">
                    Target: {PLATFORM_CNAME_TARGET}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(PLATFORM_CNAME_TARGET);
                    setCopiedCnameTarget(true);
                    setTimeout(() => setCopiedCnameTarget(false), 2000);
                  } catch {
                    // Clipboard permission ignored
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-btn border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-ink hover:border-brand-300 cursor-pointer shadow-2xs"
              >
                {copiedCnameTarget ? (
                  <>
                    <Check className="size-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5 text-brand-600" />
                    <span>Copy Target</span>
                  </>
                )}
              </button>
            </div>

            {canManageOrgSettings ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-ink font-medium mb-1">
                    Organization Custom Domain
                  </label>
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. events.yourclub.org or yourclub.ayojon.select"
                    className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-ink font-mono focus:outline-none focus:ring-2 focus:ring-brand-600/20 focus:border-brand-600 shadow-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={domainBusy}
                    onClick={() => handleSaveOrgCustomDomain(false)}
                    className="rounded-btn bg-brand-600 px-4 py-2 font-bold text-white hover:bg-brand-700 transition shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {domainBusy ? "Checking DNS..." : "Save & Verify DNS"}
                  </button>
                  {activeOrg.custom_domain && (
                    <button
                      type="button"
                      disabled={domainBusy}
                      onClick={() => handleSaveOrgCustomDomain(true)}
                      className="rounded-btn border border-rose-200 bg-rose-50 px-4 py-2 font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer disabled:opacity-50"
                    >
                      Remove Domain
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-line bg-canvas-alt p-3 text-[11px] text-ink-muted">
                Only the Organization Owner can modify custom domain settings.
              </p>
            )}
          </div>

          {/* Card 2: Organization Employees & Role Access */}
          <div className="rounded-card border border-line bg-surface p-5 space-y-4 text-xs shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Lock className="h-4 w-4 text-brand-600" />
                  <span>Organization Employees &amp; Role Access ({orgMembers.length})</span>
                </h3>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  One organization can have multiple employees, while each user account belongs to at most one organization.
                </p>
              </div>
            </div>

            {canManageOrgSettings ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newMemberEmail.trim()) return;
                  setMemberActionBusy(true);
                  setStatusBanner(null);
                  try {
                    await onAction(
                      "ADD_ORG_MEMBER",
                      {
                        organizationId: activeOrg.id,
                        email: newMemberEmail.trim(),
                        role: newMemberRole,
                      },
                      actorForOrg
                    );
                    setNewMemberEmail("");
                    setStatusBanner({
                      type: "success",
                      text: `Added employee to ${activeOrg.name} as ${formatOrgRoleLabel(newMemberRole)}.`,
                    });
                  } catch (err: any) {
                    setStatusBanner({
                      type: "error",
                      text: err?.message || "Failed to add employee to organization.",
                    });
                  } finally {
                    setMemberActionBusy(false);
                  }
                }}
                className="flex flex-col sm:flex-row gap-2 rounded-xl border border-line bg-canvas-alt p-3"
              >
                <input
                  type="email"
                  required
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="Registered user's email address..."
                  className="h-9 flex-1 rounded-btn border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
                />
                <select
                  value={newMemberRole}
                  onChange={(e) =>
                    setNewMemberRole(
                      e.target.value as "EVENT_MANAGER" | "CHECKIN_STAFF" | "FINANCE_VIEWER"
                    )
                  }
                  className="h-9 rounded-btn border border-line bg-surface px-3 text-xs font-semibold text-ink focus:border-brand-600 focus:outline-none"
                >
                  <option value="CHECKIN_STAFF">Check-in Staff</option>
                  <option value="EVENT_MANAGER">Event Manager</option>
                  <option value="FINANCE_VIEWER">Finance Viewer</option>
                </select>
                <button
                  type="submit"
                  disabled={memberActionBusy}
                  className="h-9 rounded-btn bg-brand-600 hover:bg-brand-700 px-4 text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {memberActionBusy ? "Adding..." : "+ Add Employee"}
                </button>
              </form>
            ) : (
              <p className="rounded-xl border border-line bg-canvas-alt p-3 text-[11px] text-ink-muted">
                Only the Organization Owner can manage team members.
              </p>
            )}

            <div className="space-y-2">
              {orgMembers.map((m) => {
                const prof = db.profiles.find((p) => p.id === m.user_id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-btn border border-line bg-canvas-alt hover:bg-canvas transition-colors p-3"
                  >
                    <div>
                      <p className="font-bold text-ink">
                        {prof?.display_name || m.user_id}
                      </p>
                      <p className="text-ink-muted text-xs">{prof?.email || "—"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                        {formatOrgRoleLabel(m.role)}
                      </span>
                      {canManageOrgSettings && m.role !== "OWNER" && (
                        <button
                          type="button"
                          disabled={memberActionBusy}
                          onClick={async () => {
                            setMemberActionBusy(true);
                            setStatusBanner(null);
                            try {
                              await onAction(
                                "REMOVE_ORG_MEMBER",
                                { organizationId: activeOrg.id, memberId: m.id },
                                actorForOrg
                              );
                              setStatusBanner({
                                type: "success",
                                text: "Removed employee from organization team.",
                              });
                            } catch (err: any) {
                              setStatusBanner({
                                type: "error",
                                text: err?.message || "Failed to remove employee.",
                              });
                            } finally {
                              setMemberActionBusy(false);
                            }
                          }}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer disabled:opacity-40"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 3 (Full-Width): Per-Event Custom CNAMEs (cname.ayojon.select) */}
          <div className="lg:col-span-2 rounded-card border border-line bg-surface p-5 space-y-4 text-xs shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-brand-600" />
                  <span>Per-Event Custom CNAMEs ({PLATFORM_CNAME_TARGET})</span>
                </h3>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Every event gets an editable <code className="font-mono text-brand-700">{PLATFORM_CNAME_TARGET}</code> CNAME address. Enter a short handle (e.g. <code className="font-mono">diu-fest</code> → <code className="font-mono">diu-fest.ayojon.select</code>) or your own custom domain.
                </p>
              </div>
              <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-[11px] font-bold text-brand-700 self-start sm:self-auto">
                {orgEvents.length} Event{orgEvents.length === 1 ? "" : "s"}
              </span>
            </div>

            {orgEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-canvas-alt p-6 text-center space-y-3">
                <p className="text-xs text-ink-muted">
                  No events created yet. Once you create an event draft, its custom{" "}
                  <code className="font-mono text-brand-700">{PLATFORM_CNAME_TARGET}</code> hostname will appear here for instant editing.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubTab("WIZARD");
                    setWizardStep(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-btn bg-brand-600 hover:bg-brand-700 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <PlusCircle className="size-3.5" />
                  <span>Create Event</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-line">
                {orgEvents.map((evt) => {
                  const currentHost = evt.custom_cname || defaultEventCname(evt.slug);
                  const draftValue = eventCnameInputs[evt.id] ?? currentHost;
                  const hostStatus =
                    evt.cname_status || (isPlatformSubdomain(currentHost) ? "ACTIVE" : "PENDING_DNS");
                  const isBusy = eventCnameBusyId === evt.id;

                  return (
                    <div
                      key={evt.id}
                      className="py-4 first:pt-1 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-ink text-sm">{evt.title}</span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                              hostStatus === "ACTIVE" || hostStatus === "VERIFIED"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : hostStatus === "ERROR"
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-amber-50 border-amber-200 text-amber-800"
                            }`}
                          >
                            {formatDomainStatusLabel(hostStatus)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[11px] font-mono text-ink-muted truncate">
                            Active Host: <span className="text-brand-700 font-semibold">{currentHost}</span> → {PLATFORM_CNAME_TARGET}
                          </p>
                          <a
                            href={buildEventPreviewHref(currentHost)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-brand-200 bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            <ExternalLink className="size-2.5" />
                            <span>Preview</span>
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              const url = buildEventSubdomainUrl({ slug: evt.slug, custom_cname: currentHost });
                              try {
                                await navigator.clipboard.writeText(url);
                                setStatusBanner({ type: "success", text: `Copied ${url}` });
                              } catch {
                                setStatusBanner({ type: "warning", text: `Event URL: ${url}` });
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded border border-line bg-canvas-alt px-2 py-0.5 text-[10px] font-semibold text-ink hover:border-brand-300 cursor-pointer"
                          >
                            <Copy className="size-2.5" />
                            <span>Copy URL</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:w-[460px] shrink-0">
                        <input
                          type="text"
                          value={draftValue}
                          onChange={(e) =>
                            setEventCnameInputs((prev) => ({
                              ...prev,
                              [evt.id]: e.target.value,
                            }))
                          }
                          placeholder={`${evt.slug}.ayojon.select`}
                          className="h-9 flex-1 rounded-btn border border-line bg-surface px-3 font-mono text-xs text-ink focus:border-brand-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveEventCustomCname(evt.id, false)}
                          className="h-9 rounded-btn bg-brand-600 hover:bg-brand-700 px-3.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {isBusy ? "Saving..." : "Save CNAME"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveEventCustomCname(evt.id, true)}
                          className="inline-flex h-9 items-center justify-center gap-1 rounded-btn border border-line bg-canvas-alt hover:bg-surface px-3 text-xs font-semibold text-ink transition cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          <RotateCcw className="size-3" />
                          <span>Reset Default</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT EVENT & BANNERS MODAL */}
      {editingEventId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-event-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-pop space-y-5 dark:border-[#60A5FA]/35 dark:bg-[#18181B]">
            <button
              type="button"
              onClick={() => setEditingEventId(null)}
              aria-label="Close edit event modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted hover:bg-canvas-alt hover:text-ink cursor-pointer"
            >
              <X className="size-4" />
            </button>

            <div>
              <h3 id="edit-event-modal-title" className="text-lg font-extrabold text-ink">
                Edit Event &amp; Banners
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Update event details, 1080×1080 Card Poster, and 1920×720 Wide Hero Banner.
              </p>
            </div>

            {editError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEventEdit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-ink mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-btn border border-line bg-canvas p-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-semibold text-ink mb-1">Starts At</label>
                  <input
                    type="datetime-local"
                    value={editStartsAt}
                    onChange={(e) => setEditStartsAt(e.target.value)}
                    className="h-10 w-full rounded-btn border border-line bg-canvas px-2.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink mb-1">Ends At</label>
                  <input
                    type="datetime-local"
                    value={editEndsAt}
                    onChange={(e) => setEditEndsAt(e.target.value)}
                    className="h-10 w-full rounded-btn border border-line bg-canvas px-2.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink mb-1">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(Number(e.target.value))}
                    className="h-10 w-full rounded-btn border border-line bg-canvas px-3 text-xs text-ink tabular-nums focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Dual Custom Image Uploaders */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-line bg-canvas-alt/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">1. Card Poster</span>
                    <span className="rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300 tabular-nums">
                      1080 × 1080 px
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-btn border border-line bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink hover:border-brand-400 transition">
                      <Upload className="size-3.5" aria-hidden />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await resizeImageFileToDataUrl(file, 1080, 1080);
                            setEditCoverImageUrl(dataUrl);
                          } catch {
                            // ignore invalid image
                          }
                        }}
                      />
                    </label>
                    <input
                      type="url"
                      value={editCoverImageUrl}
                      onChange={(e) => setEditCoverImageUrl(e.target.value)}
                      placeholder="Paste 1080×1080 URL..."
                      className="w-full min-w-0 rounded-btn border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                    />
                    {editCoverImageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditCoverImageUrl("")}
                        className="text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-line bg-canvas-alt/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">2. Hero Wide Banner</span>
                    <span className="rounded-full bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300 tabular-nums">
                      1920 × 720 px
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-btn border border-line bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink hover:border-brand-400 transition">
                      <Upload className="size-3.5" aria-hidden />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await resizeImageFileToDataUrl(file, 1920, 720);
                            setEditBannerImageUrl(dataUrl);
                          } catch {
                            // ignore invalid image
                          }
                        }}
                      />
                    </label>
                    <input
                      type="url"
                      value={editBannerImageUrl}
                      onChange={(e) => setEditBannerImageUrl(e.target.value)}
                      placeholder="Paste 1920×720 URL..."
                      className="w-full min-w-0 rounded-btn border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand-600 focus:outline-none"
                    />
                    {editBannerImageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditBannerImageUrl("")}
                        className="text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Card & Wide Banner Preview */}
              {(editCoverImageUrl.trim() || editBannerImageUrl.trim()) && (
                <div className="rounded-xl border border-line bg-canvas-alt/50 p-3 space-y-2">
                  <p className="text-[11px] font-bold text-ink-muted uppercase tracking-wider">
                    Live Preview
                  </p>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    {editCoverImageUrl.trim() && (
                      <div className="shrink-0 overflow-hidden rounded-xl border border-line aspect-square w-24">
                        <img
                          src={editCoverImageUrl}
                          alt="Card poster preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="relative flex-1 w-full overflow-hidden rounded-xl border border-line aspect-[24/9] bg-black/40">
                      <img
                        src={editBannerImageUrl.trim() || editCoverImageUrl.trim()}
                        alt="Hero wide banner preview"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <p className="absolute left-3 bottom-2 right-3 text-xs font-bold text-white truncate">
                        {editTitle || "Event Title"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setEditingEventId(null)}
                  className="rounded-btn border border-line bg-canvas-alt px-4 py-2 text-xs font-semibold text-ink hover:bg-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn-aurora rounded-btn px-5 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

