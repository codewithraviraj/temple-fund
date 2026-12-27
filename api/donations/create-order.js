import {
  calculateMaterialDonation,
  getEnv,
  jsonError,
  razorpayRequest,
  supabaseRequest,
} from "../../server/donations.js";
import { randomUUID } from "node:crypto";

const cleanText = (value, limit) =>
  typeof value === "string"
    ? value
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .trim()
        .slice(0, limit)
    : "";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return jsonError(response, 405, "Method not allowed.");
  }

  try {
    for (const name of [
      "RAZORPAY_KEY_ID",
      "RAZORPAY_KEY_SECRET",
      "SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY",
      "EMAILJS_SERVICE_ID",
      "EMAILJS_PUBLIC_KEY",
      "EMAILJS_PRIVATE_KEY",
      "EMAILJS_DONOR_TEMPLATE_ID",
      "EMAILJS_ADMIN_TEMPLATE_ID",
      "TEMPLE_NOTIFICATION_EMAIL",
    ]) {
      getEnv(name);
    }

    const body = request.body || {};
    const donor = body.donor || {};
    let amount = Number(body.amount);
    let itemSummary = cleanText(body.itemSummary, 500);
    const donorName = cleanText(donor.name, 120);
    const donorEmail = cleanText(donor.email, 254).toLowerCase();
    const donorPhone = cleanText(donor.phone, 30);
    const publicOptIn = donor.publicOptIn === true;
    const displayName = publicOptIn
      ? cleanText(donor.displayName || donorName, 80)
      : "";
    const eightyG = body.eightyG || null;
    const eightyGAddress =
      eightyG?.consent === true ? cleanText(eightyG.address, 500) : "";
    const eightyGPan =
      eightyG?.consent === true
        ? cleanText(eightyG.pan, 10).toUpperCase()
        : "";

    if (body.donationType === "materials") {
      try {
        const calculated = calculateMaterialDonation(body.quantities);
        amount = calculated.amount;
        itemSummary = calculated.summary;
      } catch (error) {
        return jsonError(response, 400, error.message);
      }
    }

    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 10000000) {
      return jsonError(response, 400, "Enter a valid donation amount.");
    }
    if (eightyG !== null && amount <= 2000) {
      return jsonError(
        response,
        400,
        "An 80G receipt can only be requested for donations above INR 2,000.",
      );
    }
    if (donorName.length < 2) {
      return jsonError(response, 400, "Enter your name.");
    }
    if (
      donorEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)
    ) {
      return jsonError(response, 400, "Enter a valid email address.");
    }
    if (
      !donorEmail &&
      !/^[+]?[\d\s-]{10,16}$/.test(donorPhone)
    ) {
      return jsonError(
        response,
        400,
        "Enter a mobile number when no email address is provided.",
      );
    }
    if (publicOptIn && !displayName) {
      return jsonError(response, 400, "Enter a public display name.");
    }
    if (eightyG !== null) {
      if (
        eightyGAddress.length < 10 ||
        !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(eightyGPan)
      ) {
        return jsonError(
          response,
          400,
          "Enter a valid address and PAN for the 80G receipt.",
        );
      }
    }
    if (!["money", "materials"].includes(body.donationType)) {
      return jsonError(response, 400, "Choose a valid donation type.");
    }

    const donationId = randomUUID();
    const amountPaise = amount * 100;
    const order = await razorpayRequest("orders", {
      method: "POST",
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: donationId.replaceAll("-", "").slice(0, 40),
        notes: { donation_id: donationId },
      }),
    });

    await supabaseRequest("donations", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        id: donationId,
        amount_rupees: amount,
        currency: "INR",
        donor_name: donorName,
        donor_email: donorEmail || null,
        donor_phone: donorPhone || null,
        public_opt_in: publicOptIn,
        public_display_name: displayName || null,
        donation_type: body.donationType,
        item_summary: itemSummary,
        eighty_g_requested: eightyG !== null,
        eighty_g_address: eightyGAddress || null,
        eighty_g_pan: eightyGPan || null,
        eighty_g_consent_at: eightyG !== null ? new Date().toISOString() : null,
        status: "pending",
        razorpay_order_id: order.id,
      }),
    });

    return response.status(201).json({
      keyId: getEnv("RAZORPAY_KEY_ID"),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Could not create donation order:", error);
    const configurationError = error.message?.startsWith("Missing required");
    return jsonError(
      response,
      configurationError ? 503 : 502,
      configurationError
        ? "Donation payments are not configured yet. Please contact the temple."
        : "Could not create a payment order. Please try again.",
    );
  }
}
