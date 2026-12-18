"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Heart,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { HumanhoodLogo } from "@/components/brand/HumanhoodLogo";
import { cn, formatInr } from "@/lib/utils";

interface DonationRow {
  id: number;
  reference: string;
  order_id: string;
  payment_id: string | null;
  amount_inr: number;
  frequency: string;
  donor_name: string;
  donor_email: string;
  donor_mobile: string;
  message: string;
  is_anonymous: number;
  campaign_slug: string;
  status: string;
  gateway_mode: string;
  payment_method?: string;
  utr_number?: string | null;
  upi_id_used?: string;
  email_sent: number;
  created_at: string;
}

interface VolunteerRow {
  id: number;
  application_ref: string;
  full_name: string;
  email: string;
  mobile: string;
  city: string;
  age: number;
  occupation: string;
  interests_json: string;
  skills: string;
  availability: string;
  motivation: string;
  status: string;
  admin_notes: string;
  created_at: string;
}

interface CampaignRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  target_amount_inr: number | null;
  raised_amount_inr: number | null;
  is_verified_raised: number;
  is_demonstration: number;
  status: string;
}

interface ContactRow {
  id: number;
  reference: string;
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

interface MetricRow {
  id: number;
  metric_key: string;
  label: string;
  value_text: string;
  unit: string;
  is_verified: number;
  source_note: string;
}

interface ContentRow {
  content_key: string;
  title: string;
  value_text: string;
}

interface OverviewPayload {
  admin: string;
  upiConfig?: {
    upiId: string;
    merchantName: string;
    isConfigured: boolean;
    source: string;
    remoteApiEnabled: boolean;
  };
  summary: {
    totalVerifiedAmountInr: number;
    verifiedLiveAmountInr: number;
    verifiedTestAmountInr: number;
    verifiedCount: number;
    pendingCount: number;
    failedCount: number;
  };
  donations: DonationRow[];
  volunteers: VolunteerRow[];
  campaigns: CampaignRow[];
  contacts: ContactRow[];
  newsletter: Array<{ id: number; email: string; status: string; created_at: string }>;
  metrics: MetricRow[];
  siteContent: ContentRow[];
  emailLogs: Array<{
    id: number;
    recipient: string;
    subject: string;
    reference: string;
    status: string;
    created_at: string;
  }>;
}

type AdminTab =
  | "overview"
  | "donations"
  | "volunteers"
  | "contacts"
  | "campaigns"
  | "metrics"
  | "content";

function exportCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escapeCell = (val: string | number) =>
    `"${String(val ?? "").replaceAll('"', '""')}"`;
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardClient({
  initialAdminEmail,
}: {
  initialAdminEmail: string | null;
}) {
  const [adminEmail, setAdminEmail] = useState<string | null>(initialAdminEmail);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [donationStatusFilter, setDonationStatusFilter] = useState<string>("all");
  const [donationSearch, setDonationSearch] = useState("");
  const [volunteerStatusFilter, setVolunteerStatusFilter] = useState<string>("all");
  const [volunteerSearch, setVolunteerSearch] = useState("");

  // PayFlow Direct UPI quick config state
  const [upiIdInput, setUpiIdInput] = useState("");
  const [upiNameInput, setUpiNameInput] = useState("HUMANHOOD");
  const [savingUpi, setSavingUpi] = useState(false);

  // New campaign state
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<
    "Animal Welfare" | "Medical Care" | "Food Support" | "Community Initiatives"
  >("Animal Welfare");
  const [newSummary, setNewSummary] = useState("");
  const [newStory, setNewStory] = useState("");
  const [newTarget, setNewTarget] = useState("");

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAdminEmail(null);
        setData(null);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as OverviewPayload;
        setData(json);
        if (json.upiConfig) {
          setUpiIdInput(json.upiConfig.upiId || "");
          setUpiNameInput(json.upiConfig.merchantName || "HUMANHOOD");
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminEmail) {
      fetchOverview();
    }
  }, [adminEmail, fetchOverview]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = (await res.json()) as { email?: string; error?: string };
      if (!res.ok || !json.email) {
        setLoginError(json.error || "Sign in failed.");
        return;
      }
      setAdminEmail(json.email);
      setLoginPassword("");
    } catch {
      setLoginError("Unable to reach authentication server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdminEmail(null);
    setData(null);
  }

  async function updateVolunteerStatus(
    id: number,
    status: string,
    adminNotes: string
  ) {
    const res = await fetch(`/api/admin/volunteers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNotes }),
    });
    if (res.ok) {
      notify("Volunteer application updated.");
      fetchOverview();
    }
  }

  async function updateContactStatus(id: number, status: string) {
    const res = await fetch(`/api/admin/contacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify("Contact submission updated.");
      fetchOverview();
    }
  }

  async function saveMetric(metric: MetricRow) {
    const res = await fetch("/api/admin/metrics", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        metricKey: metric.metric_key,
        valueText: metric.value_text,
        isVerified: Boolean(metric.is_verified),
        sourceNote: metric.source_note,
      }),
    });
    if (res.ok) {
      notify(`Saved metric: ${metric.label}`);
      fetchOverview();
    }
  }

  async function saveContent(item: ContentRow) {
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contentKey: item.content_key,
        title: item.title,
        valueText: item.value_text,
      }),
    });
    if (res.ok) {
      notify("Website content block updated.");
      fetchOverview();
    }
  }

  async function saveUpiConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingUpi(true);
    try {
      const res1 = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentKey: "payflow_upi_id",
          title: "Official HUMANHOOD UPI ID (PayFlow 0% Fee)",
          valueText: upiIdInput.trim(),
        }),
      });
      if (!res1.ok) {
        const err = (await res1.json()) as { error?: string };
        notify(err.error || "Invalid UPI ID format.");
        return;
      }

      await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentKey: "payflow_merchant_name",
          title: "UPI Payee Display Name",
          valueText: upiNameInput.trim() || "HUMANHOOD",
        }),
      });

      notify(
        upiIdInput.trim()
          ? "PayFlow Direct UPI ID saved — /donate QR is now live!"
          : "PayFlow UPI ID cleared (switched to demo mode)."
      );
      fetchOverview();
    } finally {
      setSavingUpi(false);
    }
  }

  async function reviewDonation(id: number, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/donations/${id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      notify(
        action === "approve"
          ? "Payment approved & marked Verified! Confirmation email dispatched."
          : "Payment marked Rejected / Failed."
      );
      fetchOverview();
    } else {
      const err = (await res.json()) as { error?: string };
      notify(err.error || "Could not update payment status.");
    }
  }

  async function updateCampaign(
    id: number,
    payload: Record<string, unknown>
  ) {
    const res = await fetch(`/api/admin/campaigns/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Campaign updated.");
      fetchOverview();
    }
  }

  async function createCampaign(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: newSlug.trim(),
        title: newTitle.trim(),
        category: newCategory,
        summary: newSummary.trim(),
        story: newStory.trim(),
        targetAmountInr: newTarget ? Number(newTarget) : null,
        isDemonstration: false,
        status: "active",
        transparencyNote:
          "Verified financial breakdown will be updated alongside confirmed receipts.",
      }),
    });

    if (res.ok) {
      notify("Campaign created.");
      setShowNewCampaign(false);
      setNewSlug("");
      setNewTitle("");
      setNewSummary("");
      setNewStory("");
      setNewTarget("");
      fetchOverview();
    } else {
      const err = (await res.json()) as { error?: string };
      notify(err.error || "Could not create campaign.");
    }
  }

  const filteredDonations = useMemo(() => {
    if (!data) return [];
    const q = donationSearch.trim().toLowerCase();
    return data.donations.filter((d) => {
      if (donationStatusFilter !== "all" && d.status !== donationStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        d.reference.toLowerCase().includes(q) ||
        d.donor_name.toLowerCase().includes(q) ||
        d.donor_email.toLowerCase().includes(q) ||
        d.donor_mobile.toLowerCase().includes(q) ||
        (d.payment_id || "").toLowerCase().includes(q) ||
        (d.utr_number || "").toLowerCase().includes(q)
      );
    });
  }, [data, donationStatusFilter, donationSearch]);

  const filteredVolunteers = useMemo(() => {
    if (!data) return [];
    const q = volunteerSearch.trim().toLowerCase();
    return data.volunteers.filter((v) => {
      if (volunteerStatusFilter !== "all" && v.status !== volunteerStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        v.application_ref.toLowerCase().includes(q) ||
        v.full_name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q)
      );
    });
  }, [data, volunteerStatusFilter, volunteerSearch]);

  if (!adminEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100D14] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#19131F] p-8 text-white shadow-2xl">
          <div className="flex items-center justify-between">
            <HumanhoodLogo variant="light" size="md" />
            <Lock className="h-5 w-5 text-[#B52AFF]" />
          </div>
          <h1 className="mt-6 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
            HUMANHOOD Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-white/65">
            Sign in to view all filled volunteer, contact, newsletter, and
            donation payment records.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-white/75"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="help.humanhood@gmail.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#100D14] px-3.5 text-sm text-white focus:border-[#B52AFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-white/75"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#100D14] px-3.5 text-sm text-white focus:border-[#B52AFF] focus:outline-none"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-xs font-semibold text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#A100E8] text-sm font-bold text-white hover:bg-[#B52AFF] disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-[#F0E3FF] hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5FA] text-[#100D14]">
      {/* Top Admin Bar */}
      <header className="border-b border-[#E9E1EF] bg-[#100D14] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <HumanhoodLogo variant="light" size="sm" />
            <span className="rounded-full bg-[#7500B8] px-3 py-0.5 text-xs font-bold">
              Admin Console
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="text-white/70">{adminEmail}</span>
            <Link
              href="/"
              className="rounded-full border border-white/15 px-3 py-1.5 font-semibold text-white hover:bg-white/10"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={fetchOverview}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 font-semibold text-white hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-2xl bg-[#100D14] px-4 py-3 text-sm font-semibold text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-[#B52AFF]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Payments & Forms KPI Strip */}
        {data && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#A100E8]/30 bg-gradient-to-br from-[#7500B8] to-[#A100E8] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#F0E3FF]">
                <span>Verified Payments Received</span>
                <IndianRupee className="h-4 w-4" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                {formatInr(data.summary.totalVerifiedAmountInr)}
              </p>
              <p className="mt-1 text-[11px] text-white/80">
                Live: {formatInr(data.summary.verifiedLiveAmountInr)} · Test/Sim:{" "}
                {formatInr(data.summary.verifiedTestAmountInr)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E1EF] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#746B7B]">
                <span>Donation Orders</span>
                <Heart className="h-4 w-4 text-[#A100E8]" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                {data.donations.length}
              </p>
              <p className="mt-1 text-[11px] text-[#746B7B]">
                {data.summary.verifiedCount} verified · {data.summary.pendingCount} pending · {data.summary.failedCount} failed
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E1EF] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#746B7B]">
                <span>Volunteer Forms</span>
                <Users className="h-4 w-4 text-[#A100E8]" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                {data.volunteers.length}
              </p>
              <p className="mt-1 text-[11px] text-[#746B7B]">
                {data.volunteers.filter((v) => v.status === "submitted").length} new awaiting review
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E1EF] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#746B7B]">
                <span>Contact Forms</span>
                <MessageSquare className="h-4 w-4 text-[#A100E8]" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                {data.contacts.length}
              </p>
              <p className="mt-1 text-[11px] text-[#746B7B]">
                {data.contacts.filter((c) => c.status === "new").length} unread enquiries
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E1EF] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#746B7B]">
                <span>Newsletter Signups</span>
                <Mail className="h-4 w-4 text-[#A100E8]" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                {data.newsletter.length}
              </p>
              <p className="mt-1 text-[11px] text-[#746B7B]">
                {data.newsletter.filter((n) => n.status === "subscribed").length} active subscribers
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              ["overview", "All Forms & Payments"],
              ["donations", "Payments Received"],
              ["volunteers", "Volunteer Forms"],
              ["contacts", "Contact & Newsletter"],
              ["campaigns", "Campaigns"],
              ["metrics", "Impact Metrics"],
              ["content", "Website Copy & Emails"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors sm:text-sm",
                tab === key
                  ? "border-[#A100E8] bg-[#A100E8] text-white"
                  : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]"
              )}
            >
              {key === "overview" && <LayoutDashboard className="h-3.5 w-3.5" />}
              <span>{label}</span>
            </button>
          ))}
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center rounded-3xl border border-[#E9E1EF] bg-white p-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#A100E8]" />
          </div>
        ) : null}

        {/* TAB: OVERVIEW (ALL FILLED FORMS + PAYMENTS AT A GLANCE) */}
        {data && tab === "overview" && (
          <div className="space-y-6">
            {/* PayFlow Direct UPI Quick Setup Bar */}
            <form
              onSubmit={saveUpiConfig}
              className="rounded-3xl border border-[#A100E8]/25 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0E3FF] px-3 py-0.5 text-[11px] font-bold text-[#7500B8]">
                    PayFlow Direct UPI · 0% Transaction Fee
                  </span>
                  <h2 className="mt-1.5 font-[family-name:var(--font-heading)] text-lg font-extrabold">
                    UPI Receiver Account Settings
                  </h2>
                  <p className="text-xs text-[#746B7B]">
                    {data.upiConfig?.isConfigured
                      ? `Live QR Active on /donate -> ${data.upiConfig.upiId} (${data.upiConfig.merchantName})`
                      : "Enter your official HUMANHOOD / Trust UPI ID (e.g. name@okaxis) to accept real 0% fee UPI donations."}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#746B7B]">
                    Official UPI ID (VPA)
                  </label>
                  <input
                    value={upiIdInput}
                    onChange={(e) => setUpiIdInput(e.target.value)}
                    placeholder="e.g. humanhood@okaxis or 98xxxxxxxx@ybl"
                    className="mt-1 h-10 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-sm font-mono focus:border-[#A100E8] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#746B7B]">
                    Payee Display Name
                  </label>
                  <input
                    value={upiNameInput}
                    onChange={(e) => setUpiNameInput(e.target.value)}
                    placeholder="HUMANHOOD"
                    className="mt-1 h-10 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-sm focus:border-[#A100E8] focus:outline-none"
                  />
                </div>
                <div className="flex items-end sm:col-span-3">
                  <button
                    type="submit"
                    disabled={savingUpi}
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#A100E8] px-4 text-xs font-bold text-white hover:bg-[#7500B8] disabled:opacity-60"
                  >
                    {savingUpi ? "Saving..." : "Save UPI Settings"}
                  </button>
                </div>
              </div>
            </form>

            {/* Latest Payments */}
            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-[family-name:var(--font-heading)] text-lg font-extrabold">
                  Recent Payments &amp; Donation Forms
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("donations")}
                  className="text-xs font-bold text-[#7500B8] hover:underline"
                >
                  View all {data.donations.length} records →
                </button>
              </div>
              {data.donations.length === 0 ? (
                <p className="mt-3 text-sm text-[#746B7B]">
                  No donation orders recorded yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E9E1EF] text-xs uppercase text-[#746B7B]">
                      <tr>
                        <th className="py-2.5 pr-4">Reference</th>
                        <th className="py-2.5 pr-4">Donor</th>
                        <th className="py-2.5 pr-4">Amount</th>
                        <th className="py-2.5 pr-4">Method / UTR</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5">Review</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9E1EF]">
                      {data.donations.slice(0, 6).map((d) => (
                        <tr key={d.id}>
                          <td className="py-2.5 pr-4 font-bold text-[#7500B8]">
                            <div>{d.reference}</div>
                            <div className="text-[11px] font-normal text-[#746B7B]">
                              {d.created_at}
                            </div>
                          </td>
                          <td className="py-2.5 pr-4">
                            {d.donor_name}{" "}
                            <span className="text-xs text-[#746B7B]">
                              ({d.donor_email})
                            </span>
                          </td>
                          <td className="py-2.5 pr-4 font-bold">
                            {formatInr(d.amount_inr)}
                          </td>
                          <td className="py-2.5 pr-4 text-xs">
                            <span className="font-semibold uppercase text-[#100D14]">
                              {d.payment_method === "upi" ? "Direct UPI" : "Razorpay"}
                            </span>
                            {d.utr_number && (
                              <div className="font-mono text-[11px] font-bold text-[#7500B8]">
                                UTR: {d.utr_number}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 pr-4">
                            <span className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-xs font-bold uppercase text-[#7500B8]">
                              {d.status} ({d.gateway_mode})
                            </span>
                          </td>
                          <td className="py-2.5 text-xs">
                            {d.status === "pending" || d.status === "created" ? (
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => reviewDonation(d.id, "approve")}
                                  className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => reviewDonation(d.id, "reject")}
                                  className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[#746B7B]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Latest Volunteer Forms */}
              <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-extrabold">
                    Recent Volunteer Applications
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("volunteers")}
                    className="text-xs font-bold text-[#7500B8] hover:underline"
                  >
                    Manage all →
                  </button>
                </div>
                {data.volunteers.length === 0 ? (
                  <p className="mt-3 text-sm text-[#746B7B]">
                    No volunteer forms submitted yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#E9E1EF] text-sm">
                    {data.volunteers.slice(0, 5).map((v) => (
                      <li key={v.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{v.full_name}</span>
                          <span className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#7500B8]">
                            {v.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#746B7B]">
                          {v.city} · {v.email} · {v.mobile}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Latest Contact Forms */}
              <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-extrabold">
                    Recent Contact Messages
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("contacts")}
                    className="text-xs font-bold text-[#7500B8] hover:underline"
                  >
                    Manage all →
                  </button>
                </div>
                {data.contacts.length === 0 ? (
                  <p className="mt-3 text-sm text-[#746B7B]">
                    No contact messages submitted yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#E9E1EF] text-sm">
                    {data.contacts.slice(0, 5).map((c) => (
                      <li key={c.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{c.subject}</span>
                          <span className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#7500B8]">
                            {c.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#746B7B]">
                          {c.name} ({c.email}) — {c.message.slice(0, 90)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: DONATIONS / PAYMENTS */}
        {data && tab === "donations" && (
          <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                  Payments &amp; Donation Forms
                </h2>
                <p className="text-xs text-[#746B7B]">
                  Verified Total: <strong>{formatInr(data.summary.totalVerifiedAmountInr)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#746B7B]" />
                  <input
                    value={donationSearch}
                    onChange={(e) => setDonationSearch(e.target.value)}
                    placeholder="Search ref, donor, email..."
                    className="h-9 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] pl-8 pr-3 text-xs focus:border-[#A100E8] focus:outline-none"
                  />
                </div>
                <select
                  value={donationStatusFilter}
                  onChange={(e) => setDonationStatusFilter(e.target.value)}
                  className="h-9 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-xs font-bold"
                >
                  <option value="all">All Statuses</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="created">Created</option>
                  <option value="failed">Failed</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      "humanhood-donations.csv",
                      [
                        "Reference",
                        "Order ID",
                        "Method",
                        "UTR Number",
                        "Payment ID",
                        "Donor Name",
                        "Email",
                        "Mobile",
                        "Amount INR",
                        "Frequency",
                        "Anonymous",
                        "Status",
                        "Mode",
                        "Message",
                        "Created At",
                      ],
                      filteredDonations.map((d) => [
                        d.reference,
                        d.order_id,
                        d.payment_method || "razorpay",
                        d.utr_number || "",
                        d.payment_id || "",
                        d.donor_name,
                        d.donor_email,
                        d.donor_mobile,
                        d.amount_inr,
                        d.frequency,
                        d.is_anonymous ? "Yes" : "No",
                        d.status,
                        d.gateway_mode,
                        d.message || "",
                        d.created_at,
                      ])
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#100D14] px-3.5 text-xs font-bold text-white hover:bg-[#7500B8]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {filteredDonations.length === 0 ? (
              <p className="mt-6 text-sm text-[#746B7B]">
                No donation records match your filter.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E9E1EF] text-xs uppercase text-[#746B7B]">
                    <tr>
                      <th className="py-3 pr-4">Reference / IDs</th>
                      <th className="py-3 pr-4">Donor Details</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 pr-4">Method / UTR</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Review / Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E1EF]">
                    {filteredDonations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-3 pr-4">
                          <div className="font-bold text-[#7500B8]">{d.reference}</div>
                          <div className="text-[11px] text-[#746B7B]">
                            Order: {d.order_id}
                          </div>
                          {d.payment_id && (
                            <div className="text-[11px] text-[#746B7B]">
                              Pay: {d.payment_id}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-semibold">
                            {d.donor_name}{" "}
                            {Boolean(d.is_anonymous) && (
                              <span className="text-xs text-[#746B7B]">(Anon)</span>
                            )}
                          </div>
                          <div className="text-xs text-[#746B7B]">{d.donor_email}</div>
                          <div className="text-xs text-[#746B7B]">{d.donor_mobile}</div>
                          {d.message && (
                            <div className="mt-1 max-w-[200px] text-[11px] italic text-[#746B7B]">
                              &ldquo;{d.message}&rdquo;
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-bold">{formatInr(d.amount_inr)}</div>
                          <div className="text-xs capitalize text-[#746B7B]">
                            {d.frequency}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <div className="font-bold uppercase text-[#100D14]">
                            {d.payment_method === "upi" ? "Direct UPI" : "Razorpay"}
                          </div>
                          {d.utr_number ? (
                            <div className="mt-0.5 font-mono text-[11px] font-bold text-[#7500B8]">
                              UTR: {d.utr_number}
                            </div>
                          ) : (
                            <span className="text-[#746B7B]">—</span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-xs font-bold uppercase text-[#7500B8]">
                            {d.status}
                          </span>
                          <div className="mt-1 text-[11px] uppercase text-[#746B7B]">
                            {d.gateway_mode}
                          </div>
                        </td>
                        <td className="py-3 text-xs text-[#746B7B]">
                          <div>{d.created_at}</div>
                          {(d.status === "pending" || d.status === "created") && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => reviewDonation(d.id, "approve")}
                                className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                              >
                                Approve UTR
                              </button>
                              <button
                                type="button"
                                onClick={() => reviewDonation(d.id, "reject")}
                                className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: VOLUNTEERS */}
        {data && tab === "volunteers" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E9E1EF] bg-white p-5">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Volunteer Applications ({filteredVolunteers.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={volunteerSearch}
                  onChange={(e) => setVolunteerSearch(e.target.value)}
                  placeholder="Search name, city, ref..."
                  className="h-9 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-3.5 text-xs focus:border-[#A100E8] focus:outline-none"
                />
                <select
                  value={volunteerStatusFilter}
                  onChange={(e) => setVolunteerStatusFilter(e.target.value)}
                  className="h-9 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-xs font-bold"
                >
                  <option value="all">All Statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="contacted">Contacted</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      "humanhood-volunteers.csv",
                      [
                        "Ref",
                        "Full Name",
                        "Email",
                        "Mobile",
                        "City",
                        "Age",
                        "Occupation",
                        "Availability",
                        "Skills",
                        "Interests",
                        "Motivation",
                        "Status",
                        "Notes",
                        "Created",
                      ],
                      filteredVolunteers.map((v) => [
                        v.application_ref,
                        v.full_name,
                        v.email,
                        v.mobile,
                        v.city,
                        v.age,
                        v.occupation,
                        v.availability,
                        v.skills || "",
                        v.interests_json,
                        v.motivation,
                        v.status,
                        v.admin_notes || "",
                        v.created_at,
                      ])
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#100D14] px-3.5 text-xs font-bold text-white hover:bg-[#7500B8]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {filteredVolunteers.length === 0 ? (
              <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 text-sm text-[#746B7B]">
                No volunteer applications match your filter.
              </div>
            ) : (
              filteredVolunteers.map((v) => (
                <VolunteerCard
                  key={v.id}
                  volunteer={v}
                  onSave={updateVolunteerStatus}
                />
              ))
            )}
          </div>
        )}

        {/* TAB: CONTACTS & NEWSLETTER */}
        {data && tab === "contacts" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                  Contact Messages ({data.contacts.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      "humanhood-contacts.csv",
                      ["Ref", "Name", "Email", "Mobile", "Subject", "Message", "Status", "Created"],
                      data.contacts.map((c) => [
                        c.reference,
                        c.name,
                        c.email,
                        c.mobile || "",
                        c.subject,
                        c.message,
                        c.status,
                        c.created_at,
                      ])
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#100D14] px-3.5 text-xs font-bold text-white hover:bg-[#7500B8]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {data.contacts.length === 0 ? (
                <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 text-sm text-[#746B7B]">
                  No contact submissions yet.
                </div>
              ) : (
                data.contacts.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-3xl border border-[#E9E1EF] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#7500B8]">
                          {msg.reference} · {msg.email}
                          {msg.mobile ? ` · ${msg.mobile}` : ""}
                        </span>
                        <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold">
                          {msg.subject} — {msg.name}
                        </h3>
                        <p className="text-[11px] text-[#746B7B]">{msg.created_at}</p>
                      </div>
                      <select
                        value={msg.status}
                        onChange={(e) =>
                          updateContactStatus(msg.id, e.target.value)
                        }
                        className="rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-3 py-1 text-xs font-bold"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#746B7B]">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                  Newsletter ({data.newsletter.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      "humanhood-newsletter.csv",
                      ["Email", "Status", "Subscribed At"],
                      data.newsletter.map((n) => [n.email, n.status, n.created_at])
                    )
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#100D14] px-3 text-[11px] font-bold text-white hover:bg-[#7500B8]"
                >
                  <Download className="h-3 w-3" />
                  <span>CSV</span>
                </button>
              </div>
              <ul className="mt-4 divide-y divide-[#E9E1EF] text-sm">
                {data.newsletter.length === 0 ? (
                  <li className="py-3 text-[#746B7B]">No subscribers yet.</li>
                ) : (
                  data.newsletter.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <span className="truncate font-medium">{sub.email}</span>
                      <span className="text-xs font-bold text-[#7500B8]">
                        {sub.status}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}

        {/* TAB: CAMPAIGNS */}
        {data && tab === "campaigns" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Manage Campaigns
              </h2>
              <button
                type="button"
                onClick={() => setShowNewCampaign((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A100E8] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add Campaign</span>
              </button>
            </div>

            {showNewCampaign && (
              <form
                onSubmit={createCampaign}
                className="space-y-4 rounded-3xl border border-[#E9E1EF] bg-white p-6"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <input
                    required
                    value={newSlug}
                    onChange={(e) => setNewSlug(e.target.value)}
                    placeholder="url-slug-lowercase"
                    className="h-10 rounded-xl border border-[#E9E1EF] px-3 text-sm"
                  />
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Campaign Title"
                    className="h-10 rounded-xl border border-[#E9E1EF] px-3 text-sm"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as typeof newCategory)
                    }
                    className="h-10 rounded-xl border border-[#E9E1EF] px-3 text-sm"
                  >
                    <option value="Animal Welfare">Animal Welfare</option>
                    <option value="Medical Care">Medical Care</option>
                    <option value="Food Support">Food Support</option>
                    <option value="Community Initiatives">
                      Community Initiatives
                    </option>
                  </select>
                </div>
                <input
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Short editorial summary"
                  className="h-10 w-full rounded-xl border border-[#E9E1EF] px-3 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={newStory}
                  onChange={(e) => setNewStory(e.target.value)}
                  placeholder="Campaign story..."
                  className="w-full rounded-xl border border-[#E9E1EF] p-3 text-sm"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="Target INR (optional)"
                    className="h-10 w-48 rounded-xl border border-[#E9E1EF] px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#A100E8] px-5 py-2 text-xs font-bold text-white"
                  >
                    Save Campaign
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.campaigns.map((c) => (
                <div
                  key={c.id}
                  className="rounded-3xl border border-[#E9E1EF] bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#7500B8]">
                        {c.category} · /{c.slug}
                      </span>
                      <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold">
                        {c.title}
                      </h3>
                    </div>
                    <select
                      value={c.status}
                      onChange={(e) =>
                        updateCampaign(c.id, { status: e.target.value })
                      }
                      className="rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-3 py-1 text-xs font-bold"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 font-semibold">
                      <input
                        type="checkbox"
                        checked={Boolean(c.is_demonstration)}
                        onChange={(e) =>
                          updateCampaign(c.id, {
                            isDemonstration: e.target.checked,
                          })
                        }
                      />
                      <span>Mark as Demonstration Layout</span>
                    </label>
                    <label className="flex items-center gap-1.5 font-semibold">
                      <input
                        type="checkbox"
                        checked={Boolean(c.is_verified_raised)}
                        onChange={(e) =>
                          updateCampaign(c.id, {
                            isVerifiedRaised: e.target.checked,
                          })
                        }
                      />
                      <span>Verified Raised Total</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: IMPACT METRICS */}
        {data && tab === "metrics" && (
          <div className="space-y-4">
            <p className="text-sm text-[#746B7B]">
              Only toggle <strong>Verified</strong> once numbers are backed by
              documented field logs. Unverified metrics stay as honest
              placeholders on the public site.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.metrics.map((m) => (
                <MetricEditorCard key={m.metric_key} metric={m} onSave={saveMetric} />
              ))}
            </div>
          </div>
        )}

        {/* TAB: WEBSITE CONTENT & EMAIL LOGS */}
        {data && tab === "content" && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Editable Website Copy Blocks
              </h2>
              {data.siteContent.map((item) => (
                <ContentEditorCard
                  key={item.content_key}
                  item={item}
                  onSave={saveContent}
                />
              ))}
            </div>

            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Email Dispatch Audit Log
              </h2>
              {data.emailLogs.length === 0 ? (
                <p className="mt-3 text-sm text-[#746B7B]">
                  No email notifications dispatched yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#E9E1EF] text-sm">
                  {data.emailLogs.map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <div>
                        <p className="font-semibold">{log.subject}</p>
                        <p className="text-xs text-[#746B7B]">
                          To: {log.recipient} · Ref: {log.reference}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F0E3FF] px-3 py-0.5 text-xs font-bold text-[#7500B8]">
                        {log.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VolunteerCard({
  volunteer,
  onSave,
}: {
  volunteer: VolunteerRow;
  onSave: (id: number, status: string, adminNotes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(volunteer.status);
  const [notes, setNotes] = useState(volunteer.admin_notes || "");

  let interests: string[] = [];
  try {
    interests = JSON.parse(volunteer.interests_json);
  } catch {
    interests = [];
  }

  return (
    <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#7500B8]">
            {volunteer.application_ref} · {volunteer.city} · Age {volunteer.age} ·{" "}
            {volunteer.created_at}
          </span>
          <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold">
            {volunteer.full_name} ({volunteer.occupation})
          </h3>
          <p className="text-xs text-[#746B7B]">
            {volunteer.email} · {volunteer.mobile} · {volunteer.availability}
          </p>
          {volunteer.skills && (
            <p className="mt-1 text-xs text-[#100D14]">
              <strong>Skills:</strong> {volunteer.skills}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={status}
            aria-label={`Review status for ${volunteer.full_name}`}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-1.5 text-xs font-bold text-[#100D14]"
          >
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="contacted">Contacted</option>
            <option value="archived">Archived</option>
          </select>
          <button
            type="button"
            onClick={() => onSave(volunteer.id, status, notes)}
            className="rounded-full bg-[#A100E8] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#7500B8]"
          >
            Save
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {interests.map((item) => (
          <span
            key={item}
            className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-xs font-semibold text-[#7500B8]"
          >
            {item}
          </span>
        ))}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#746B7B]">
        {volunteer.motivation}
      </p>

      <div className="mt-4">
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add internal coordinator notes..."
          className="h-9 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-xs focus:border-[#A100E8] focus:outline-none"
        />
      </div>
    </div>
  );
}

function MetricEditorCard({
  metric,
  onSave,
}: {
  metric: MetricRow;
  onSave: (m: MetricRow) => Promise<void>;
}) {
  const [valueText, setValueText] = useState(metric.value_text);
  const [isVerified, setIsVerified] = useState(Boolean(metric.is_verified));
  const [sourceNote, setSourceNote] = useState(metric.source_note);

  return (
    <div className="space-y-3 rounded-3xl border border-[#E9E1EF] bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold">
          {metric.label}
        </h3>
        <label className="flex items-center gap-2 text-xs font-bold text-[#7500B8]">
          <input
            type="checkbox"
            checked={isVerified}
            onChange={(e) => setIsVerified(e.target.checked)}
            className="accent-[#A100E8]"
          />
          <span>Verified</span>
        </label>
      </div>
      <input
        value={valueText}
        onChange={(e) => setValueText(e.target.value)}
        placeholder={`Verified count (in ${metric.unit})`}
        className="h-10 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-sm"
      />
      <input
        value={sourceNote}
        onChange={(e) => setSourceNote(e.target.value)}
        placeholder="Verification source note"
        className="h-10 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-sm"
      />
      <button
        type="button"
        onClick={() =>
          onSave({
            ...metric,
            value_text: valueText,
            is_verified: isVerified ? 1 : 0,
            source_note: sourceNote,
          })
        }
        className="rounded-full bg-[#100D14] px-4 py-2 text-xs font-bold text-white hover:bg-[#7500B8]"
      >
        Save Metric
      </button>
    </div>
  );
}

function ContentEditorCard({
  item,
  onSave,
}: {
  item: ContentRow;
  onSave: (c: ContentRow) => Promise<void>;
}) {
  const [title, setTitle] = useState(item.title);
  const [valueText, setValueText] = useState(item.value_text);

  return (
    <div className="space-y-3 rounded-3xl border border-[#E9E1EF] bg-white p-6">
      <span className="text-xs font-bold text-[#7500B8]">{item.content_key}</span>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="h-10 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-3 text-sm font-semibold"
      />
      <textarea
        rows={3}
        value={valueText}
        onChange={(e) => setValueText(e.target.value)}
        className="w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] p-3 text-sm"
      />
      <button
        type="button"
        onClick={() => onSave({ ...item, title, value_text: valueText })}
        className="rounded-full bg-[#A100E8] px-4 py-2 text-xs font-bold text-white hover:bg-[#7500B8]"
      >
        Update Copy
      </button>
    </div>
  );
}
