import { getAdminFromRequest, noStore } from "../../server/admin.js";
import { getEnv, jsonError } from "../../server/donations.js";

const PAGE_SIZE = 20;
const DONATION_FIELDS = [
  "id",
  "amount_rupees",
  "donor_name",
  "donor_email",
  "donor_phone",
  "donation_type",
  "item_summary",
  "status",
  "razorpay_order_id",
  "razorpay_payment_id",
  "public_opt_in",
  "created_at",
  "paid_at",
  "refunded_at",
  "donor_email_sent",
  "admin_email_sent",
  "eighty_g_requested",
  "eighty_g_receipt_status",
  "eighty_g_receipt_number",
].join(",");

function getSupabaseUrl(path) {
  const url = getEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  return {
    url: `${url}/rest/v1/${path}`,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      Accept: "application/json",
    },
  };
}

async function getStatusCount(status) {
  const query = new URLSearchParams({
    select: "id",
    status: `eq.${status}`,
  });
  const { url, headers } = getSupabaseUrl(`donations?${query}`);
  const response = await fetch(url, {
    headers: { ...headers, Prefer: "count=exact", Range: "0-0" },
  });
  if (!response.ok) {
    throw new Error(`Could not load donation totals (${response.status}).`);
  }
  const count = response.headers.get("content-range")?.split("/")[1];
  return count && count !== "*" ? Number(count) : 0;
}

async function getPaidTotal() {
  const query = new URLSearchParams({
    select: "total_amount_rupees",
  });
  const { url, headers } = getSupabaseUrl(`donation_totals?${query}`);
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Could not load donation total (${response.status}).`);
  }
  const rows = await response.json();
  return Number(rows[0]?.total_amount_rupees || 0);
}

async function getDonations({ page, status, search }) {
  const query = new URLSearchParams({
    select: DONATION_FIELDS,
    order: "created_at.desc",
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (status !== "all") query.set("status", `eq.${status}`);
  if (search) {
    query.set(
      "or",
      `(donor_name.ilike.*${search}*,donor_email.ilike.*${search}*,razorpay_order_id.ilike.*${search}*,razorpay_payment_id.ilike.*${search}*)`,
    );
  }
  const { url, headers } = getSupabaseUrl(`donations?${query}`);
  const response = await fetch(url, {
    headers: { ...headers, Prefer: "count=exact" },
  });
  if (!response.ok) {
    throw new Error(`Could not load donation records (${response.status}).`);
  }
  const rows = await response.json();
  const count = response.headers.get("content-range")?.split("/")[1];
  const total = count && count !== "*" ? Number(count) : rows.length;
  return { rows, total };
}

export default async function handler(request, response) {
  noStore(response);
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return jsonError(response, 405, "Method not allowed.");
  }

  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) return jsonError(response, 401, "Admin access is required.");

    const rawPage = Number.parseInt(
      typeof request.query?.page === "string" ? request.query.page : "1",
      10,
    );
    const page = Number.isSafeInteger(rawPage)
      ? Math.min(100000, Math.max(1, rawPage))
      : 1;
    const requestedStatus =
      typeof request.query?.status === "string" ? request.query.status : "all";
    const allowedStatuses = new Set([
      "all",
      "pending",
      "paid",
      "failed",
      "refunded",
    ]);
    const status = allowedStatuses.has(requestedStatus)
      ? requestedStatus
      : "all";
    const rawSearch =
      typeof request.query?.search === "string" ? request.query.search.trim() : "";
    if (
      rawSearch.length > 100 ||
      (rawSearch && !/^[\p{L}\p{N}@._+\-\s]+$/u.test(rawSearch))
    ) {
      return jsonError(response, 400, "The search query contains invalid characters.");
    }

    const [donations, counts, paidAmount] = await Promise.all([
      getDonations({ page, status, search: rawSearch }),
      Promise.all(
        ["paid", "pending", "failed", "refunded"].map(async (key) => [
          key,
          await getStatusCount(key),
        ]),
      ),
      getPaidTotal(),
    ]);
    const stats = Object.fromEntries(counts);
    return response.status(200).json({
      donations: donations.rows,
      page,
      pageSize: PAGE_SIZE,
      total: donations.total,
      totalPages: Math.max(1, Math.ceil(donations.total / PAGE_SIZE)),
      stats: {
        ...stats,
        all: Object.values(stats).reduce((total, count) => total + count, 0),
        paidAmount,
      },
    });
  } catch (error) {
    console.error("Could not load admin donations:", error);
    return jsonError(response, 500, "Could not load admin donation data.");
  }
}
