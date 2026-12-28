import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  downloadSupabaseStorageObject,
  getDonationByOrder,
  getEnv,
  jsonError,
  signReceiptOrderId,
  verifyHmac,
} from "../../server/donations.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return jsonError(response, 405, "Method not allowed.");
  }

  const orderId =
    typeof request.query?.orderId === "string" ? request.query.orderId : "";
  const signature =
    typeof request.query?.signature === "string" ? request.query.signature : "";
  const receiptType =
    typeof request.query?.type === "string" ? request.query.type : "donation";
  if (!/^order_[A-Za-z0-9]+$/.test(orderId)) {
    return jsonError(response, 400, "A valid payment order is required.");
  }
  if (!["donation", "80g"].includes(receiptType)) {
    return jsonError(response, 400, "A valid receipt type is required.");
  }

  try {
    const secret = getEnv("RAZORPAY_KEY_SECRET");
    const signatureIsValid =
      verifyHmac(
        `${orderId}|${receiptType}`,
        signature,
        secret,
      ) ||
      (!request.query?.type && verifyHmac(orderId, signature, secret));
    if (!signatureIsValid) {
      return jsonError(response, 403, "The receipt link is invalid.");
    }

    const donation = await getDonationByOrder(orderId);
    if (!donation) return jsonError(response, 404, "Donation order not found.");
    if (donation.status !== "paid") {
      return jsonError(response, 409, "The donation receipt is not available yet.");
    }

    if (receiptType === "80g") {
      if (
        !donation.eighty_g_requested ||
        donation.eighty_g_receipt_status !== "issued" ||
        !donation.eighty_g_receipt_pdf_path
      ) {
        return jsonError(response, 404, "The 80G receipt has not been issued.");
      }
      const pdf = await downloadSupabaseStorageObject(
        "80g-receipts",
        donation.eighty_g_receipt_pdf_path,
      );
      response.setHeader("Content-Type", "application/pdf");
      response.setHeader(
        "Content-Disposition",
        `attachment; filename="80G-Receipt-${(donation.eighty_g_receipt_number || orderId).replaceAll("/", "-")}.pdf"`,
      );
      response.setHeader("Cache-Control", "private, no-store");
      return response.status(200).send(pdf);
    }

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595.28, 841.89]);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const darkBrown = rgb(0.35, 0.14, 0.05);
    let y = 790;

    page.drawText("DONATION RECEIPT", {
      x: 205,
      y,
      size: 18,
      font: bold,
      color: darkBrown,
    });
    y -= 42;

    const lines = [
      ["Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir Trust", bold],
      ["Kishanganj, Bihar", regular],
      [`Receipt Date: ${new Date(donation.paid_at || donation.created_at).toISOString().slice(0, 10)}`, regular],
      [`Receipt Reference: ${orderId}`, regular],
      [`Payment Reference: ${donation.razorpay_payment_id || "Not available"}`, regular],
      [`Donor Name: ${donation.donor_name}`, regular],
      [`Donation Amount: INR ${Number(donation.amount_rupees).toFixed(2)}`, bold],
      [`Donation Purpose: ${donation.donation_type === "materials" ? "Temple construction materials" : "Temple donation"}`, regular],
      [`Description: ${donation.item_summary || "General temple donation"}`, regular],
    ];

    for (const [line, font] of lines) {
      page.drawText(line.slice(0, 110), {
        x: 50,
        y,
        size: 10,
        font,
      });
      y -= 24;
    }

    page.drawText("Received with thanks.", {
      x: 50,
      y: 90,
      size: 12,
      font: bold,
      color: darkBrown,
    });
    page.drawText(
      "This is a digitally generated donation acknowledgement.",
      { x: 50, y: 70, size: 9, font: regular, color: rgb(0.35, 0.35, 0.35) },
    );

    response.setHeader("Content-Type", "application/pdf");
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="Donation-Receipt-${orderId}.pdf"`,
    );
    response.setHeader("Cache-Control", "private, no-store");
    return response.status(200).send(Buffer.from(await pdf.save()));
  } catch (error) {
    console.error("Could not generate donation receipt:", error);
    return jsonError(response, 500, "Could not generate the donation receipt.");
  }
}
