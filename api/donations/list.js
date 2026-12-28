import { jsonError, supabaseRequest } from "../../server/donations.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return jsonError(response, 405, "Method not allowed.");
  }

  try {
    const pageParam = Array.isArray(request.query?.page)
      ? request.query.page[0]
      : request.query?.page;
    const limitParam = Array.isArray(request.query?.limit)
      ? request.query.limit[0]
      : request.query?.limit;
    const page = Math.max(1, Number.parseInt(pageParam || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(limitParam || "12", 10) || 12));
    const offset = (page - 1) * limit;

    const [totals, publicData] = await Promise.all([
      supabaseRequest("donation_totals?select=total_amount_rupees,donor_count"),
      fetchPublicDonors({ offset, limit }),
    ]);

    response.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    return response.status(200).json({
      totalAmount: Number(totals[0]?.total_amount_rupees || 0),
      donorCount: Number(totals[0]?.donor_count || 0),
      publicDonorCount: publicData.publicDonorCount,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(publicData.publicDonorCount / limit)),
      donors: publicData.rows.map((row) => ({
        name: row.public_display_name,
        amount: Number(row.amount_rupees),
        paidAt: row.paid_at,
      })),
    });
  } catch (error) {
    console.error("Could not load public donation data:", error);
    return jsonError(response, 500, "Could not load public donation data.");
  }
}

async function fetchPublicDonors({ offset, limit }) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase configuration is missing.");
  }

  const path =
    "donations?select=public_display_name,amount_rupees,paid_at" +
    "&status=eq.paid&public_opt_in=eq.true&order=paid_at.desc";
  const result = await fetch(`${url}/rest/v1/${path}`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      Prefer: "count=exact",
      Range: `${offset}-${offset + limit - 1}`,
    },
  });

  if (!result.ok) {
    throw new Error(`Donation database request failed (${result.status}).`);
  }

  const rows = await result.json();
  const contentRange = result.headers.get("content-range") || "";
  const countValue = contentRange.split("/")[1];
  const publicDonorCount =
    countValue && countValue !== "*" ? Number(countValue) : rows.length;

  return { rows, publicDonorCount };
}
