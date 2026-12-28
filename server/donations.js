import { createHmac, timingSafeEqual } from "node:crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const EIGHTY_G = Object.freeze({
  registrationNumber: "AALTM3858MF20261",
  pan: "AALTM3858M",
  validFrom: "2026-12-21",
  validUntil: "2029-12-21",
});

export const MATERIAL_PRICES_RUPEES = Object.freeze({
  pillar: 30000,
  gumbad: 50000,
  brick: 8,
  cement: 500,
  sand: 1500,
  iron: 6500,
  stone: 2000,
  tiles: 45,
  paint: 2500,
});

export function calculateMaterialDonation(materialQuantities) {
  if (!materialQuantities || typeof materialQuantities !== "object") {
    return { amount: 0, summary: "" };
  }

  const parts = [];
  let amount = 0;
  for (const [materialId, price] of Object.entries(MATERIAL_PRICES_RUPEES)) {
    const quantity = Number(materialQuantities[materialId]);
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      throw new Error("A material quantity is invalid.");
    }
    if (quantity > 10000) {
      throw new Error("A material quantity is too large.");
    }
    if (quantity > 0) {
      amount += quantity * price;
      parts.push(`${quantity} x ${materialId}`);
    }
  }
  if (amount > 10000000) {
    throw new Error("Donation amount is too large.");
  }
  return { amount, summary: parts.join(", ") };
}

export function getEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function signReceiptOrderId(orderId, receiptType = "donation") {
  return createHmac("sha256", getEnv("RAZORPAY_KEY_SECRET"))
    .update(`${orderId}|${receiptType}`)
    .digest("hex");
}

function getPublicAppUrl() {
  const configuredUrl =
    process.env.PUBLIC_APP_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (!configuredUrl) {
    throw new Error(
      "Set PUBLIC_APP_URL or deploy with a Vercel URL to create receipt links.",
    );
  }
  return new URL(
    configuredUrl.startsWith("http") ? configuredUrl : `https://${configuredUrl}`,
  ).origin;
}

export function getDonationReceiptUrl(orderId, receiptType = "donation") {
  if (!["donation", "80g"].includes(receiptType)) {
    throw new Error("Invalid donation receipt type.");
  }
  const url = new URL("/api/donations/receipt", getPublicAppUrl());
  url.searchParams.set("orderId", orderId);
  url.searchParams.set("type", receiptType);
  url.searchParams.set("signature", signReceiptOrderId(orderId, receiptType));
  return url.toString();
}

export async function supabaseRequest(path, options = {}) {
  const url = getEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Supabase request failed:", response.status, details);
    throw new Error(`Donation database request failed (${response.status}).`);
  }

  if (response.status === 204) return null;
  return response.json();
}

async function supabaseStorage(path, options = {}) {
  const url = getEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  const response = await fetch(`${url}/storage/v1/${path}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    const details = await response.text();
    console.error("Supabase Storage request failed:", response.status, details);
    throw new Error("The 80G receipt could not be stored.");
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function downloadSupabaseStorageObject(bucket, path) {
  const url = getEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  const response = await fetch(
    `${url}/storage/v1/object/${bucket}/${encodeURI(path)}`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    },
  );
  if (!response.ok) {
    const details = await response.text();
    console.error("Supabase receipt download failed:", response.status, details);
    throw new Error("The donation receipt could not be downloaded.");
  }
  return Buffer.from(await response.arrayBuffer());
}

export async function razorpayRequest(path, options = {}) {
  const keyId = getEnv("RAZORPAY_KEY_ID");
  const keySecret = getEnv("RAZORPAY_KEY_SECRET");
  const authorization = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...options,
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const result = await response.json();
  if (!response.ok) {
    console.error("Razorpay API request failed:", response.status, result);
    throw new Error("The payment provider could not process this request.");
  }
  return result;
}

export function verifyHmac(message, signature, secret) {
  if (typeof signature !== "string" || !signature) return false;
  const expected = createHmac("sha256", secret).update(message).digest();
  let received;
  try {
    received = Buffer.from(signature, "hex");
  } catch {
    return false;
  }
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

export async function getDonationByOrder(orderId) {
  const rows = await supabaseRequest(
    `donations?select=*&razorpay_order_id=eq.${encodeURIComponent(orderId)}&limit=1`,
  );
  return rows[0] || null;
}

async function sendEmail(templateId, templateParams) {
  const response = await fetch(
    "https://api.emailjs.com/api/v1.0/email/send",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: getEnv("EMAILJS_SERVICE_ID"),
        template_id: templateId,
        user_id: getEnv("EMAILJS_PUBLIC_KEY"),
        accessToken: getEnv("EMAILJS_PRIVATE_KEY"),
        template_params: templateParams,
      }),
    },
  );
  if (!response.ok) {
    const details = await response.text();
    console.error("EmailJS request failed:", response.status, details);
    throw new Error(`Email delivery failed (${response.status}).`);
  }
}

async function sendDonationEmails(donation, paymentId) {
  const receiptUrl = getDonationReceiptUrl(donation.razorpay_order_id);
  const eightyGReceiptUrl = getDonationReceiptUrl(
    donation.razorpay_order_id,
    "80g",
  );
  const sharedParams = {
    donation_id: donation.id,
    donor_name: donation.donor_name,
    donor_email: donation.donor_email,
    donor_phone: donation.donor_phone || "Not provided",
    donation_amount: Number(donation.amount_rupees).toFixed(2),
    currency: "INR",
    donation_type: donation.donation_type,
    item_summary: donation.item_summary || "",
    payment_id: paymentId,
    donation_date: donation.paid_at || new Date().toISOString(),
    public_opt_in: donation.public_opt_in ? "Yes" : "No",
    eighty_g_receipt_number: donation.eighty_g_receipt_number || "",
    receipt_url: receiptUrl,
    eighty_g_receipt_url:
      donation.eighty_g_receipt_status === "issued" &&
      donation.eighty_g_receipt_pdf_path
        ? eightyGReceiptUrl
        : "",
    temple_name: "Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir",
    temple_email: getEnv("TEMPLE_NOTIFICATION_EMAIL"),
  };

  let donorSent = false;
  let adminSent = false;
  try {
    await sendEmail(getEnv("EMAILJS_DONOR_TEMPLATE_ID"), {
      ...sharedParams,
      to_email: donation.donor_email,
    });
    donorSent = true;
  } catch (error) {
    console.error("Donor confirmation email failed:", error);
  }
  try {
    await sendEmail(getEnv("EMAILJS_ADMIN_TEMPLATE_ID"), {
      ...sharedParams,
      to_email: getEnv("TEMPLE_NOTIFICATION_EMAIL"),
    });
    adminSent = true;
  } catch (error) {
    console.error("Temple donation notification email failed:", error);
  }

  await supabaseRequest(
    `donations?id=eq.${encodeURIComponent(donation.id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        donor_email_sent: donorSent,
        admin_email_sent: adminSent,
      }),
    },
  );
  return { emailSent: donorSent, adminEmailSent: adminSent };
}

async function issueEightyGReceipt(donation, paymentId) {
  if (!donation.eighty_g_requested) return donation;
  if (donation.eighty_g_receipt_status === "issued") return donation;

  const today = new Date();
  const validFrom = new Date(`${EIGHTY_G.validFrom}T00:00:00Z`);
  const validUntil = new Date(`${EIGHTY_G.validUntil}T23:59:59Z`);
  if (today < validFrom || today > validUntil) {
    throw new Error("The 80G approval is not valid for this receipt.");
  }

  const receiptRows = await supabaseRequest(
    "rpc/next_eighty_g_receipt_number",
    {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: "{}",
    },
  );
  const receiptNumber =
    typeof receiptRows === "string"
      ? receiptRows
      : receiptRows?.[0]?.next_eighty_g_receipt_number;
  if (!receiptNumber) throw new Error("Could not reserve an 80G receipt number.");

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  let y = 790;
  page.drawText("80G DONATION RECEIPT", {
    x: 170,
    y,
    size: 18,
    font: bold,
    color: rgb(0.35, 0.14, 0.05),
  });
  y -= 40;
  const lines = [
    "Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir Trust",
    `PAN: ${EIGHTY_G.pan}`,
    `80G Registration Number: ${EIGHTY_G.registrationNumber}`,
    `Valid from ${EIGHTY_G.validFrom} to ${EIGHTY_G.validUntil}`,
    "",
    `Receipt Number: ${receiptNumber}`,
    `Payment Reference: ${paymentId}`,
    `Receipt Date: ${today.toISOString().slice(0, 10)}`,
    `Donor Name: ${donation.donor_name}`,
    `Donor PAN: ${donation.eighty_g_pan}`,
    `Donor Address: ${donation.eighty_g_address}`,
    `Donation Amount: INR ${Number(donation.amount_rupees).toFixed(2)}`,
    `Donation Purpose: ${donation.donation_type === "materials" ? "Construction materials" : "Temple donation"}`,
  ];

  for (const line of lines) {
    page.drawText(line.slice(0, 110), {
      x: 50,
      y,
      size: 10,
      font: line.startsWith("Donation Purpose") ? bold : regular,
    });
    y -= 22;
  }

  page.drawText(
    "This receipt is issued subject to the applicable 80G approval and rules.",
    { x: 50, y: 70, size: 9, font: regular, color: rgb(0.35, 0.35, 0.35) },
  );

  const pdfBytes = await pdf.save();
  const path = `issued/${receiptNumber.replaceAll("/", "-")}.pdf`;
  await supabaseStorage(`object/80g-receipts/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/pdf", "x-upsert": "false" },
    body: pdfBytes,
  });

  const signed = await supabaseStorage(
    `object/sign/80g-receipts/${encodeURI(path)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 604800 }),
    },
  );

  const issuedAt = today.toISOString();
  await supabaseRequest(
    `donations?id=eq.${encodeURIComponent(donation.id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        eighty_g_receipt_status: "issued",
        eighty_g_receipt_number: receiptNumber,
        eighty_g_receipt_pdf_path: path,
        eighty_g_receipt_issued_at: issuedAt,
      }),
    },
  );

  return {
    ...donation,
    eighty_g_receipt_status: "issued",
    eighty_g_receipt_number: receiptNumber,
    eighty_g_receipt_pdf_path: path,
    eighty_g_receipt_pdf_url: signed.signedURL
      ? `${getEnv("SUPABASE_URL").replace(/\/$/, "")}/storage/v1${signed.signedURL}`
      : "",
  };
}

export async function markDonationPaid(payment) {
  const donation = await getDonationByOrder(payment.order_id);
  if (!donation) throw new Error("Donation order was not found.");
  if (
    Number(payment.amount) !== Math.round(Number(donation.amount_rupees) * 100) ||
    payment.currency !== "INR"
  ) {
    throw new Error("Payment amount does not match the donation order.");
  }
  if (payment.status === "captured") {
    getDonationReceiptUrl(donation.razorpay_order_id);
  }

  if (donation.status === "paid") {
    let donationForEmail = donation;
    try {
      donationForEmail = await issueEightyGReceipt(donation, payment.id);
    } catch (error) {
      console.error("80G receipt issuance failed:", error);
    }
    return {
      status: "paid",
      emailSent: donation.donor_email_sent,
      adminEmailSent: donation.admin_email_sent,
    };
  }

  if (payment.status !== "captured") {
    return { status: "pending", emailSent: false, adminEmailSent: false };
  }

  const updated = await supabaseRequest(
    `donations?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&status=eq.pending`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "paid",
        razorpay_payment_id: payment.id,
        paid_at: new Date().toISOString(),
      }),
    },
  );

  if (!updated.length) {
    const current = await getDonationByOrder(payment.order_id);
    if (current?.status === "paid") {
      return {
        status: "paid",
        emailSent: current.donor_email_sent,
        adminEmailSent: current.admin_email_sent,
      };
    }
    return { status: current?.status || "pending", emailSent: false };
  }

  let donationForEmail = updated[0];
  try {
    donationForEmail = await issueEightyGReceipt(donationForEmail, payment.id);
  } catch (error) {
    console.error("80G receipt issuance failed:", error);
  }
  return {
    status: "paid",
    ...(await sendDonationEmails(donationForEmail, payment.id)),
  };
}

export async function markDonationFailed(payment) {
  if (!payment?.order_id) return null;
  const donation = await getDonationByOrder(payment.order_id);
  if (!donation || donation.status === "paid") return donation;

  const updated = await supabaseRequest(
    `donations?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&status=eq.pending`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "failed" }),
    },
  );
  return updated[0] || donation;
}

export async function markDonationRefunded(payment) {
  if (!payment?.order_id) return null;
  const donation = await getDonationByOrder(payment.order_id);
  if (!donation) return null;

  const updated = await supabaseRequest(
    `donations?razorpay_order_id=eq.${encodeURIComponent(payment.order_id)}&status=eq.paid`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "refunded",
        refunded_at: new Date().toISOString(),
      }),
    },
  );
  return updated[0] || donation;
}

export function jsonError(response, status, message) {
  return response.status(status).json({ error: message });
}
