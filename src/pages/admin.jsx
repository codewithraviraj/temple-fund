import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  CircleDollarSign,
  Clock3,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { formatINR } from "../data/config";

const authUrl = "/api/admin/auth";

async function readJson(response) {
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(
      result.error || "The request could not be completed.",
    );
    error.status = response.status;
    throw error;
  }
  return result;
}

function StatCard({ label, value, icon: Icon, detail }) {
  return (
    <article className="rounded-2xl border border-[#eadfcf] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#746255]">{label}</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#4b2416]">
            {value}
          </p>
          {detail && <p className="mt-1 text-xs text-[#8b7564]">{detail}</p>}
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff1da] text-[#9c3b0d]">
          <Icon size={19} />
        </span>
      </div>
    </article>
  );
}

function statusStyle(status) {
  return {
    paid: "bg-emerald-50 text-emerald-800",
    pending: "bg-amber-50 text-amber-800",
    failed: "bg-red-50 text-red-800",
    refunded: "bg-slate-100 text-slate-700",
  }[status] || "bg-slate-100 text-slate-700";
}

function downloadCsv(donations) {
  const columns = [
    ["Donation ID", "id"],
    ["Donor", "donor_name"],
    ["Email", "donor_email"],
    ["Phone", "donor_phone"],
    ["Amount INR", "amount_rupees"],
    ["Status", "status"],
    ["Created At", "created_at"],
    ["Paid At", "paid_at"],
    ["Order ID", "razorpay_order_id"],
    ["Payment ID", "razorpay_payment_id"],
    ["80G Receipt", "eighty_g_receipt_number"],
  ];
  const csv = [
    columns.map(([label]) => label),
    ...donations.map((donation) =>
      columns.map(([, field]) => {
        const value = String(donation[field] ?? "");
        return /^[\u0000-\u0020]*[=+\-@]/.test(value) ? `'${value}` : value;
      }),
    ),
  ]
    .map((row) =>
      row
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `temple-donations-page-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${authUrl}?action=login`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await readJson(response);
      onLogin(result.email);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f0e5] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#eadfcf] bg-white p-7 shadow-[0_22px_70px_rgba(75,36,22,.12)] sm:p-9">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1da] text-[#9c3b0d]">
          <ShieldCheck size={24} />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#9b5d25]">
          Temple Seva · Private
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#4b2416]">
          Admin sign in
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#746255]">
          Sign in with an administrator account approved for this dashboard.
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-semibold text-[#4b2416]">
            Email
            <input
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#d9c7af] px-4 py-3 font-normal outline-none focus:border-[#9c3b0d] focus:ring-2 focus:ring-[#9c3b0d]/15"
            />
          </label>
          <label className="block text-sm font-semibold text-[#4b2416]">
            Password
            <input
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#d9c7af] px-4 py-3 font-normal outline-none focus:border-[#9c3b0d] focus:ring-2 focus:ring-[#9c3b0d]/15"
            />
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#9c3b0d] px-5 py-3 font-bold text-white transition hover:bg-[#7f2f09] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in securely"}
          </button>
        </form>
        <a
          href="/"
          className="mt-6 inline-block text-sm font-semibold text-[#7e300d] hover:underline"
        >
          Return to temple website
        </a>
      </section>
    </main>
  );
}

export default function Admin() {
  const [session, setSession] = useState({ checking: true, email: "" });
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.title = "Admin · Temple Seva";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex, nofollow";
    let active = true;
    fetch(`${authUrl}?action=session`, { credentials: "same-origin" })
      .then(readJson)
      .then((result) => {
        if (active) setSession({ checking: false, email: result.email });
      })
      .catch(() => {
        if (active) setSession({ checking: false, email: "" });
      });
    return () => {
      active = false;
      document.title = "Temple Seva — Give with Shraddha";
      robots?.remove();
    };
  }, []);

  const loadDonations = useCallback(async () => {
    if (!session.email) return;
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({
        page: String(page),
        status,
        search,
      });
      const response = await fetch(`/api/admin/donations?${query}`, {
        credentials: "same-origin",
      });
      const result = await readJson(response);
      setData(result);
    } catch (loadError) {
      setError(loadError.message);
      if (loadError.status === 401) {
        setSession({ checking: false, email: "" });
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, session.email, status]);

  useEffect(() => {
    const timeout = window.setTimeout(loadDonations, 250);
    return () => window.clearTimeout(timeout);
  }, [loadDonations]);

  async function logout() {
    setNotice("");
    try {
      const response = await fetch(`${authUrl}?action=logout`, {
        method: "POST",
        credentials: "same-origin",
      });
      await readJson(response);
      setSession({ checking: false, email: "" });
      setData(null);
    } catch (logoutError) {
      setNotice(logoutError.message);
    }
  }

  function changeFilter(update) {
    setPage(1);
    update();
  }

  if (session.checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f0e5]">
        <p role="status" className="text-sm font-semibold text-[#705e50]">
          Verifying administrator session...
        </p>
      </main>
    );
  }
  if (!session.email) {
    return (
      <Login
        onLogin={(email) => setSession({ checking: false, email })}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f0e5]">
      <header className="border-b border-[#e8dbc9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#4b1b0d] text-amber-50">
              <ShieldCheck size={22} />
            </span>
            <div className="min-w-0">
              <p className="font-serif text-xl font-semibold text-[#4b2416]">
                Donation Admin
              </p>
              <p className="truncate text-xs text-[#746255]">{session.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="hidden rounded-full border border-[#d9c7af] px-4 py-2 text-sm font-bold text-[#7e300d] sm:inline-flex"
            >
              View site
            </a>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-[#d9c7af] px-4 py-2 text-sm font-bold text-[#7e300d] hover:bg-[#fffaf2]"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9b5d25]">
              Private operations
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#4b2416] sm:text-4xl">
              Donations
            </h1>
            <p className="mt-2 text-sm text-[#746255]">
              Payment records and receipt status. This dashboard is read-only.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={loadDonations}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-[#d9c7af] bg-white px-4 py-2.5 text-sm font-bold text-[#7e300d] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => data && downloadCsv(data.donations)}
              disabled={!data?.donations.length}
              className="inline-flex items-center gap-2 rounded-full bg-[#9c3b0d] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              title="Download the currently displayed page"
            >
              <ArrowDownToLine size={15} />
              Export page
            </button>
          </div>
        </div>

        {notice && (
          <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {notice}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Verified donations"
            value={formatINR(data?.stats.paidAmount || 0)}
            icon={CircleDollarSign}
            detail={`${Number(data?.stats.paid || 0).toLocaleString("en-IN")} paid`}
          />
          <StatCard
            label="Pending"
            value={Number(data?.stats.pending || 0).toLocaleString("en-IN")}
            icon={Clock3}
          />
          <StatCard
            label="Failed"
            value={Number(data?.stats.failed || 0).toLocaleString("en-IN")}
            icon={XCircle}
          />
          <StatCard
            label="Refunded"
            value={Number(data?.stats.refunded || 0).toLocaleString("en-IN")}
            icon={RefreshCw}
          />
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-[#eadfcf] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#eadfcf] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <h2 className="font-serif text-xl font-semibold text-[#4b2416]">
              Donation records
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8b7564]"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    changeFilter(() => setSearch(event.target.value))
                  }
                  placeholder="Name, email or payment ID"
                  className="w-full rounded-xl border border-[#d9c7af] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#9c3b0d] sm:w-64"
                />
              </label>
              <select
                value={status}
                onChange={(event) =>
                  changeFilter(() => setStatus(event.target.value))
                }
                aria-label="Filter by payment status"
                className="rounded-xl border border-[#d9c7af] bg-white px-3 py-2.5 text-sm font-semibold text-[#4b2416] outline-none focus:border-[#9c3b0d]"
              >
                {["all", "paid", "pending", "failed", "refunded"].map((item) => (
                  <option key={item} value={item}>
                    {item === "all"
                      ? "All statuses"
                      : item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div role="alert" className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}
          {loading && !data ? (
            <p role="status" className="p-8 text-center text-sm text-[#746255]">
              Loading donation records...
            </p>
          ) : !data?.donations.length ? (
            <p className="p-8 text-center text-sm text-[#746255]">
              {loading ? "Refreshing records..." : "No matching donations found."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-[#fffaf2] text-xs uppercase tracking-wide text-[#806c5c]">
                  <tr>
                    <th className="px-5 py-3 font-bold">Donor</th>
                    <th className="px-5 py-3 font-bold">Amount</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                    <th className="px-5 py-3 font-bold">Payment reference</th>
                    <th className="px-5 py-3 font-bold">80G</th>
                    <th className="px-5 py-3 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e7dc]">
                  {data.donations.map((donation) => (
                    <tr key={donation.id} className="align-top hover:bg-[#fffdf9]">
                      <td className="max-w-64 px-5 py-4">
                        <p className="truncate font-bold text-[#35291f]">
                          {donation.donor_name}
                        </p>
                        <p className="mt-1 truncate text-xs text-[#746255]">
                          {donation.donor_email}
                        </p>
                        {donation.donor_phone && (
                          <p className="mt-1 text-xs text-[#8b7564]">
                            {donation.donor_phone}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-[#7b2d0a]">
                        {formatINR(donation.amount_rupees)}
                        <p className="mt-1 text-xs font-normal capitalize text-[#8b7564]">
                          {donation.donation_type}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyle(donation.status)}`}>
                          {donation.status}
                        </span>
                        <p className="mt-2 text-xs text-[#746255]">
                          {donation.public_opt_in ? "Public name opted in" : "Private donor"}
                        </p>
                      </td>
                      <td className="max-w-52 px-5 py-4 font-mono text-xs text-[#5b4b3d]">
                        <p className="break-all">{donation.razorpay_payment_id || "Not paid"}</p>
                        <p className="mt-1 break-all text-[#8b7564]">
                          {donation.razorpay_order_id}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#5b4b3d]">
                        {donation.eighty_g_requested ? (
                          <>
                            <p className="font-semibold capitalize">
                              {donation.eighty_g_receipt_status || "Requested"}
                            </p>
                            <p className="mt-1 break-all text-[#8b7564]">
                              {donation.eighty_g_receipt_number || "No receipt number"}
                            </p>
                          </>
                        ) : (
                          <span className="text-[#8b7564]">Not requested</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#5b4b3d]">
                        {new Date(donation.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {donation.status === "paid" && (
                          <p className="mt-1 text-[#8b7564]">
                            Donor email {donation.donor_email_sent ? "sent" : "not sent"}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eadfcf] px-4 py-4 sm:px-5">
              <p className="text-xs text-[#746255]">
                {data.total.toLocaleString("en-IN")} matching records · page {data.page} of {data.totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || loading}
                  className="rounded-full border border-[#d9c7af] px-4 py-2 text-sm font-bold text-[#7e300d] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(data.totalPages, current + 1))
                  }
                  disabled={page >= data.totalPages || loading}
                  className="rounded-full border border-[#d9c7af] px-4 py-2 text-sm font-bold text-[#7e300d] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
        <p className="mt-4 text-xs leading-5 text-[#8b7564]">
          For privacy, donation records and export are available only to allowlisted administrator accounts. CSV export downloads the current page only.
        </p>
      </div>
    </main>
  );
}
