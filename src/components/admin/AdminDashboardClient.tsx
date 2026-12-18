"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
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
  is_anonymous: number;
  status: string;
  gateway_mode: string;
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
  | "donations"
  | "volunteers"
  | "campaigns"
  | "contacts"
  | "metrics"
  | "content";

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

  const [tab, setTab] = useState<AdminTab>("donations");
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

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
            Sign in with authorised administrator credentials configured in your
            environment.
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
                placeholder="admin@humanhood.org.example"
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

          <div className="flex items-center gap-3 text-xs">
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

        {/* Summary Counters */}
        {data && (
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              {
                label: "Donations Logged",
                val: data.donations.length,
                icon: Heart,
              },
              {
                label: "Volunteer Apps",
                val: data.volunteers.length,
                icon: Users,
              },
              {
                label: "Campaigns",
                val: data.campaigns.length,
                icon: Shield,
              },
              {
                label: "Messages",
                val: data.contacts.length,
                icon: MessageSquare,
              },
              {
                label: "Subscribers",
                val: data.newsletter.length,
                icon: Mail,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#E9E1EF] bg-white p-5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#746B7B]">
                  <span>{stat.label}</span>
                  <stat.icon className="h-4 w-4 text-[#A100E8]" />
                </div>
                <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold">
                  {stat.val}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              ["donations", "Donations"],
              ["volunteers", "Volunteers"],
              ["campaigns", "Campaigns"],
              ["contacts", "Contacts & Newsletter"],
              ["metrics", "Impact Metrics"],
              ["content", "Website Content & Emails"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-bold transition-colors sm:text-sm",
                tab === key
                  ? "border-[#A100E8] bg-[#A100E8] text-white"
                  : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && !data ? (
          <div className="flex items-center justify-center rounded-3xl border border-[#E9E1EF] bg-white p-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#A100E8]" />
          </div>
        ) : null}

        {/* TAB: DONATIONS */}
        {data && tab === "donations" && (
          <div className="overflow-x-auto rounded-3xl border border-[#E9E1EF] bg-white p-6">
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
              Donation Records
            </h2>
            {data.donations.length === 0 ? (
              <p className="mt-4 text-sm text-[#746B7B]">
                No donation orders have been initiated yet.
              </p>
            ) : (
              <table className="mt-4 w-full text-left text-sm">
                <thead className="border-b border-[#E9E1EF] text-xs uppercase text-[#746B7B]">
                  <tr>
                    <th className="py-3 pr-4">Reference</th>
                    <th className="py-3 pr-4">Donor</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Frequency</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Mode</th>
                    <th className="py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E1EF]">
                  {data.donations.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 pr-4 font-bold text-[#7500B8]">
                        {d.reference}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-semibold">
                          {d.donor_name}{" "}
                          {Boolean(d.is_anonymous) && (
                            <span className="text-xs text-[#746B7B]">(Anon)</span>
                          )}
                        </div>
                        <div className="text-xs text-[#746B7B]">{d.donor_email}</div>
                      </td>
                      <td className="py-3 pr-4 font-bold">
                        {formatInr(d.amount_inr)}
                      </td>
                      <td className="py-3 pr-4 capitalize">{d.frequency}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-[#F0E3FF] px-2.5 py-0.5 text-xs font-bold uppercase text-[#7500B8]">
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs uppercase text-[#746B7B]">
                        {d.gateway_mode}
                      </td>
                      <td className="py-3 text-xs text-[#746B7B]">
                        {d.created_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB: VOLUNTEERS */}
        {data && tab === "volunteers" && (
          <div className="space-y-4">
            {data.volunteers.length === 0 ? (
              <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 text-sm text-[#746B7B]">
                No volunteer applications submitted yet.
              </div>
            ) : (
              data.volunteers.map((v) => {
                let interests: string[] = [];
                try {
                  interests = JSON.parse(v.interests_json);
                } catch {
                  interests = [];
                }
                return (
                  <div
                    key={v.id}
                    className="rounded-3xl border border-[#E9E1EF] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#7500B8]">
                          {v.application_ref} · {v.city} · Age {v.age}
                        </span>
                        <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold">
                          {v.full_name} ({v.occupation})
                        </h3>
                        <p className="text-xs text-[#746B7B]">
                          {v.email} · {v.mobile} · {v.availability}
                        </p>
                      </div>

                      <select
                        value={v.status}
                        aria-label={`Review status for ${v.full_name}`}
                        onChange={(e) =>
                          updateVolunteerStatus(v.id, e.target.value, v.admin_notes)
                        }
                        className="rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-1.5 text-xs font-bold text-[#100D14]"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="contacted">Contacted</option>
                        <option value="archived">Archived</option>
                      </select>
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
                    <p className="mt-3 text-sm text-[#746B7B]">{v.motivation}</p>
                  </div>
                );
              })
            )}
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

        {/* TAB: CONTACTS & NEWSLETTER */}
        {data && tab === "contacts" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Contact Messages
              </h2>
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
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#7500B8]">
                          {msg.reference} · {msg.email}
                        </span>
                        <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold">
                          {msg.subject} — {msg.name}
                        </h3>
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
                    <p className="mt-3 text-sm text-[#746B7B]">{msg.message}</p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6 lg:col-span-4">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Newsletter Subscribers
              </h2>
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
    <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6 space-y-3">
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
    <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6 space-y-3">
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
