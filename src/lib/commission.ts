import type {
  PackageCode,
  PaymentProvider,
  PlatformPaymentAccountsMap,
  ReceivingAccount,
} from "./types";

/**
 * Tiered ticket sales commission in basis points (100 bps = 1%).
 * - Publishing without an upfront hosting plan deducts 5.0% (500 bps) from paid ticket sales.
 * - Choosing a paid upfront plan lowers the commission across 2.5% -> 1.5% -> 1.0% -> 0.5%.
 */
export const COMMISSION_BPS_BY_PLAN: Record<
  "COMMISSION_5" | "BASIC" | "PROMOTED" | "PLUS" | "PREMIUM",
  number
> = {
  COMMISSION_5: 500, // 5.0%
  BASIC: 250, // 2.5%
  PROMOTED: 150, // 1.5%
  PLUS: 100, // 1.0%
  PREMIUM: 50, // 0.5%
};

export const PACKAGE_FALLBACK_PRICE_MINOR: Record<PackageCode, number> = {
  COMMISSION_5: 0,
  BASIC: 79900,
  PROMOTED: 149900,
  PLUS: 269900,
  PREMIUM: 499900,
  FEATURED_ADDON: 50000,
};

export function getCommissionBpsForPackage(
  packageCode?: PackageCode | string | null,
  overrideBps?: number
): number {
  if (typeof overrideBps === "number" && Number.isFinite(overrideBps) && overrideBps > 0) {
    return Math.round(overrideBps);
  }
  switch (packageCode) {
    case "BASIC":
      return COMMISSION_BPS_BY_PLAN.BASIC;
    case "PROMOTED":
      return COMMISSION_BPS_BY_PLAN.PROMOTED;
    case "PLUS":
      return COMMISSION_BPS_BY_PLAN.PLUS;
    case "PREMIUM":
      return COMMISSION_BPS_BY_PLAN.PREMIUM;
    case "COMMISSION_5":
    default:
      return COMMISSION_BPS_BY_PLAN.COMMISSION_5;
  }
}

export function formatCommissionRate(bps: number): string {
  const pct = bps / 100;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}

export function computeOrganizerNetPayout(
  grossMinor: number,
  packageCode?: PackageCode | string | null,
  overrideBps?: number
): {
  commissionBps: number;
  commissionLabel: string;
  commissionMinor: number;
  netPayoutMinor: number;
} {
  const commissionBps = getCommissionBpsForPackage(packageCode, overrideBps);
  const commissionLabel = formatCommissionRate(commissionBps);
  const commissionMinor =
    grossMinor > 0 ? Math.round((grossMinor * commissionBps) / 10000) : 0;
  return {
    commissionBps,
    commissionLabel,
    commissionMinor,
    netPayoutMinor: Math.max(0, grossMinor - commissionMinor),
  };
}

export interface CommissionLedgerSummary {
  grossTicketSalesMinor: number;
  platformCommissionMinor: number;
  organizerNetPayoutMinor: number;
  hostingPackageRevenueMinor: number;
  totalPlatformEarningsMinor: number;
  paidTicketOrderCount: number;
  paidPackageOrderCount: number;
}

export function summarizeTicketCommissionLedger(
  orders: ReadonlyArray<{
    order_type: string;
    status: string;
    event_id: string;
    subtotal_minor: number;
    total_minor: number;
  }>,
  events: ReadonlyArray<{
    id: string;
    package_code?: PackageCode | string | null;
    commission_bps?: number;
  }>
): CommissionLedgerSummary {
  const eventsById = new Map(events.map((e) => [e.id, e]));
  let grossTicketSalesMinor = 0;
  let platformCommissionMinor = 0;
  let organizerNetPayoutMinor = 0;
  let hostingPackageRevenueMinor = 0;
  let paidTicketOrderCount = 0;
  let paidPackageOrderCount = 0;

  for (const order of orders) {
    if (order.status !== "PAID") continue;
    if (order.order_type === "TICKET") {
      const grossMinor =
        order.subtotal_minor > 0 ? order.subtotal_minor : Math.max(0, order.total_minor);
      const evt = eventsById.get(order.event_id);
      const { commissionMinor, netPayoutMinor } = computeOrganizerNetPayout(
        grossMinor,
        evt?.package_code,
        evt?.commission_bps
      );
      grossTicketSalesMinor += grossMinor;
      platformCommissionMinor += commissionMinor;
      organizerNetPayoutMinor += netPayoutMinor;
      paidTicketOrderCount += 1;
    } else if (order.order_type === "PACKAGE" || order.order_type === "PROMOTION") {
      hostingPackageRevenueMinor += Math.max(0, order.total_minor);
      paidPackageOrderCount += 1;
    }
  }

  return {
    grossTicketSalesMinor,
    platformCommissionMinor,
    organizerNetPayoutMinor,
    hostingPackageRevenueMinor,
    totalPlatformEarningsMinor: platformCommissionMinor + hostingPackageRevenueMinor,
    paidTicketOrderCount,
    paidPackageOrderCount,
  };
}

export const PLATFORM_PAYMENT_ACCOUNTS_DOC_ID = "__platform_payment_accounts__";

export const PLATFORM_PAYMENT_ACCOUNTS: PlatformPaymentAccountsMap = {
  BKASH_SANDBOX: {
    label: "bKash",
    accountLabel: "Aayojon bKash Merchant",
    accountNumber: "01711-000880",
    accountType: "MERCHANT",
    instructions: "Send or Merchant-Pay exact BDT amount and enter your bKash TrxID below.",
  },
  NAGAD_SANDBOX: {
    label: "Nagad",
    accountLabel: "Aayojon Nagad Merchant",
    accountNumber: "01811-000880",
    accountType: "MERCHANT",
    instructions: "Transfer exact BDT amount via Nagad Merchant Pay and enter your Nagad TrxID.",
  },
  SSLCOMMERZ_SANDBOX: {
    label: "Card / SSLCommerz",
    accountLabel: "Aayojon SSLCommerz Gateway",
    accountNumber: "ayojon.select/pay",
    accountType: "BANK",
    instructions: "Complete card or bank transfer and paste your bank/gateway reference ID below.",
  },
};

export function getEffectivePlatformPaymentAccounts(
  raw?: Partial<PlatformPaymentAccountsMap> | null
): PlatformPaymentAccountsMap {
  return {
    BKASH_SANDBOX: {
      ...PLATFORM_PAYMENT_ACCOUNTS.BKASH_SANDBOX,
      ...(raw?.BKASH_SANDBOX || {}),
    },
    NAGAD_SANDBOX: {
      ...PLATFORM_PAYMENT_ACCOUNTS.NAGAD_SANDBOX,
      ...(raw?.NAGAD_SANDBOX || {}),
    },
    SSLCOMMERZ_SANDBOX: {
      ...PLATFORM_PAYMENT_ACCOUNTS.SSLCOMMERZ_SANDBOX,
      ...(raw?.SSLCOMMERZ_SANDBOX || {}),
    },
  };
}

export function formatReceivingAccountSummary(acc?: ReceivingAccount | null): string {
  if (!acc || !acc.account_number?.trim()) return "Not configured";
  const methodLabel =
    acc.method === "BKASH"
      ? "bKash"
      : acc.method === "NAGAD"
      ? "Nagad"
      : acc.method === "ROCKET"
      ? "Rocket"
      : acc.method === "BANK_TRANSFER"
      ? acc.bank_name?.trim() || "Bank"
      : "SSLCommerz";
  const typeTag = acc.account_type ? ` (${acc.account_type})` : "";
  return `${methodLabel}${typeTag}: ${acc.account_number}`;
}
