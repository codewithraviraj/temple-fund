import {
  getEnv,
  jsonError,
  markDonationPaid,
  markDonationFailed,
  markDonationRefunded,
  razorpayRequest,
  supabaseRequest,
  verifyHmac,
} from "../../server/donations.js";

export const config = {
  api: { bodyParser: false },
};

async function readRawBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 1024 * 1024) throw new Error("Webhook body is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return jsonError(response, 405, "Method not allowed.");
  }

  try {
    const rawBody = await readRawBody(request);
    const signature = request.headers["x-razorpay-signature"];
    if (
      !verifyHmac(rawBody, signature, getEnv("RAZORPAY_WEBHOOK_SECRET"))
    ) {
      return jsonError(response, 400, "Webhook signature is invalid.");
    }

    const event = JSON.parse(rawBody.toString("utf8"));
    const eventId = typeof event.id === "string" ? event.id : "";
    if (eventId) {
      const existing = await supabaseRequest(
        `razorpay_webhook_events?select=event_id&event_id=eq.${encodeURIComponent(eventId)}&limit=1`,
      );
      if (existing.length > 0) {
        return response.status(200).json({ received: true, duplicate: true });
      }
    }

    if (event.event === "payment.captured") {
      const payment = event.payload?.payment?.entity;
      if (!payment?.id || !payment.order_id) {
        return jsonError(response, 400, "Captured payment data is incomplete.");
      }
      await markDonationPaid(payment);
    }
    if (event.event === "payment.failed") {
      const payment = event.payload?.payment?.entity;
      if (!payment?.order_id) {
        return jsonError(response, 400, "Failed payment data is incomplete.");
      }
      await markDonationFailed(payment);
    }
    if (
      event.event === "payment.refunded" ||
      event.event === "refund.processed"
    ) {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        await markDonationRefunded(payment);
      } else {
        const paymentId =
          event.payload?.refund?.entity?.payment_id ||
          event.payload?.payment?.entity?.id;
        if (paymentId) {
          const resolvedPayment = await razorpayRequest(
            `payments/${encodeURIComponent(paymentId)}`,
          );
          if (resolvedPayment.order_id) {
            await markDonationRefunded(resolvedPayment);
          }
        }
      }
    }

    if (eventId) {
      await supabaseRequest("razorpay_webhook_events", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          event_id: eventId,
          event_type: event.event || "unknown",
          processed_at: new Date().toISOString(),
        }),
      });
    }

    return response.status(200).json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook processing failed:", error);
    return jsonError(response, 500, "Webhook processing failed.");
  }
}
