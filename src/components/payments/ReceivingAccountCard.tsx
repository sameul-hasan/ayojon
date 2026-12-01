"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Landmark, Save, ShieldCheck, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { clientUpdateReceivingAccount } from "@/lib/client-api";
import { formatReceivingAccountSummary } from "@/lib/commission";
import type { ReceivingAccount, ReceivingAccountMethod } from "@/lib/types";

interface ReceivingAccountCardProps {
  userId: string;
  organizationId?: string;
  initialAccount?: ReceivingAccount | null;
  title?: string;
  description?: string;
  onSaved?: (account: ReceivingAccount) => void;
}

const METHOD_OPTIONS: Array<{ value: ReceivingAccountMethod; label: string }> = [
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "ROCKET", label: "Rocket" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "SSLCOMMERZ", label: "SSLCommerz Settlement" },
];

const ACCOUNT_TYPE_OPTIONS: Array<{
  value: NonNullable<ReceivingAccount["account_type"]>;
  label: string;
}> = [
  { value: "MERCHANT", label: "Merchant" },
  { value: "PERSONAL", label: "Personal" },
  { value: "AGENT", label: "Agent" },
  { value: "BANK", label: "Bank Account" },
];

export function ReceivingAccountCard({
  userId,
  organizationId,
  initialAccount,
  title = "Receiving & Payout Account",
  description = "Configure where you receive ticket payouts, venue/vendor booking deposits, sponsorships, or refunds.",
  onSaved,
}: ReceivingAccountCardProps) {
  const { toast } = useToast();
  const [method, setMethod] = useState<ReceivingAccountMethod>(initialAccount?.method || "BKASH");
  const [accountType, setAccountType] = useState<NonNullable<ReceivingAccount["account_type"]>>(
    initialAccount?.account_type || "PERSONAL"
  );
  const [accountName, setAccountName] = useState(initialAccount?.account_name || "");
  const [accountNumber, setAccountNumber] = useState(initialAccount?.account_number || "");
  const [bankName, setBankName] = useState(initialAccount?.bank_name || "");
  const [branchName, setBranchName] = useState(initialAccount?.branch_name || "");
  const [routingNumber, setRoutingNumber] = useState(initialAccount?.routing_number || "");
  const [instructions, setInstructions] = useState(initialAccount?.instructions || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedAccount, setSavedAccount] = useState<ReceivingAccount | null>(initialAccount || null);

  useEffect(() => {
    if (!initialAccount) return;
    setSavedAccount(initialAccount);
    setMethod(initialAccount.method || "BKASH");
    setAccountType(initialAccount.account_type || "PERSONAL");
    setAccountName(initialAccount.account_name || "");
    setAccountNumber(initialAccount.account_number || "");
    setBankName(initialAccount.bank_name || "");
    setBranchName(initialAccount.branch_name || "");
    setRoutingNumber(initialAccount.routing_number || "");
    setInstructions(initialAccount.instructions || "");
  }, [initialAccount]);

  const handleMethodChange = (nextMethod: ReceivingAccountMethod) => {
    setMethod(nextMethod);
    if (nextMethod === "BANK_TRANSFER" || nextMethod === "SSLCOMMERZ") {
      setAccountType("BANK");
    } else if (accountType === "BANK") {
      setAccountType("PERSONAL");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!accountName.trim()) {
      setError("Please enter the account holder or merchant name.");
      return;
    }
    if (!accountNumber.trim()) {
      setError("Please enter the wallet or bank account number.");
      return;
    }
    if (method === "BANK_TRANSFER" && !bankName.trim()) {
      setError("Please enter the bank name for bank transfers.");
      return;
    }

    setSaving(true);
    try {
      const updated = await clientUpdateReceivingAccount({
        userId,
        organizationId,
        receivingAccount: {
          method,
          account_type: accountType,
          account_name: accountName.trim(),
          account_number: accountNumber.trim(),
          bank_name: method === "BANK_TRANSFER" ? bankName.trim() : undefined,
          branch_name: method === "BANK_TRANSFER" ? branchName.trim() : undefined,
          routing_number: method === "BANK_TRANSFER" ? routingNumber.trim() : undefined,
          instructions: instructions.trim() || undefined,
        },
      });
      setSavedAccount(updated);
      onSaved?.(updated);
      toast({
        title: "Receiving Account Saved",
        description: `Settlements will route to ${formatReceivingAccountSummary(updated)}.`,
        tone: "success",
      });
    } catch (err: any) {
      setError(err?.message || "Could not save receiving account.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6 shadow-card space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 border border-brand-200">
            <Wallet className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">{title}</h3>
            <p className="text-xs text-ink-muted mt-0.5">{description}</p>
          </div>
        </div>
        {savedAccount?.account_number ? (
          <Badge tone="success" className="shrink-0">
            <CheckCircle2 className="size-3.5" />
            {formatReceivingAccountSummary(savedAccount)}
          </Badge>
        ) : (
          <Badge tone="warning" className="shrink-0">
            Not Configured
          </Badge>
        )}
      </div>

      {error && (
        <div className="rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e) => handleMethodChange(e.target.value as ReceivingAccountMethod)}
              className="h-10 w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink focus:border-brand-600 focus:outline-none"
            >
              {METHOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Account Type
            </label>
            <select
              value={accountType}
              onChange={(e) =>
                setAccountType(
                  e.target.value as NonNullable<ReceivingAccount["account_type"]>
                )
              }
              className="h-10 w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink focus:border-brand-600 focus:outline-none"
            >
              {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Account Holder / Title *
            </label>
            <input
              type="text"
              required
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder="e.g. DIU Computer Club"
              className="h-10 w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Account / Wallet Number *
            </label>
            <input
              type="text"
              required
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder={method === "BANK_TRANSFER" ? "e.g. 2050123456789" : "e.g. 017XXXXXXXX"}
              className="h-10 w-full rounded-btn border border-line bg-surface px-3 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>

        {method === "BANK_TRANSFER" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-line bg-canvas-alt p-3">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                <Landmark className="size-3 inline mr-1" />
                Bank Name *
              </label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. Dutch-Bangla Bank"
                className="h-9 w-full rounded-btn border border-line bg-surface px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Branch Name
              </label>
              <input
                type="text"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="e.g. Dhanmondi Branch"
                className="h-9 w-full rounded-btn border border-line bg-surface px-3 text-xs text-ink focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Routing Number
              </label>
              <input
                type="text"
                value={routingNumber}
                onChange={(e) => setRoutingNumber(e.target.value)}
                placeholder="e.g. 090261183"
                className="h-9 w-full rounded-btn border border-line bg-surface px-3 font-mono text-xs text-ink focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Payer / Settlement Instructions (Optional)
          </label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Send booking deposit via bKash Payment and include event reference"
            className="h-10 w-full rounded-btn border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="size-3.5 text-brand-600" />
            {organizationId
              ? "Synced to your Profile & active Organization Payout Settings"
              : "Synced directly to your Aayojon account profile"}
          </span>
          <Button type="submit" size="sm" loading={saving} leftIcon={<Save className="size-4" />}>
            <CreditCard className="size-3.5 hidden" />
            Save Receiving Account
          </Button>
        </div>
      </form>
    </Card>
  );
}
export default ReceivingAccountCard;
