# Temple Seva Fundraising Web App

React + Vite frontend with Vercel serverless APIs for Razorpay payment
verification, Supabase donation records, and EmailJS notifications.

## Run and build

```bash
npm install
npm run dev
npm run build
```

`npm run dev` starts the Vite frontend only. The `/api` endpoints run on Vercel;
use the Vercel CLI (`vercel dev`) with local environment variables to test the
complete donation flow.

## Production setup

1. **Razorpay:** Create/activate the temple's merchant account, enable UPI and
   the desired payment methods, and use test keys until the full flow is
   verified. The existing UPI ID in `src/data/config.js` is not a payment
   verification credential; Razorpay must be configured to settle payments to
   the trust's verified bank account.
2. **Supabase:** For a new project, run [`supabase/schema.sql`](./supabase/schema.sql)
   in its SQL editor. For an existing project using `amount_paise`, run
   [`supabase/migrations/20261105_store_donation_amounts_in_rupees.sql`](./supabase/migrations/20261105_store_donation_amounts_in_rupees.sql)
   before deploying the updated app. It converts existing amounts to rupees
   without changing their value and updates the summary view. Keep the
   service-role key private; the browser never connects to Supabase directly.
3. **EmailJS:** Create two templates, one for the donor acknowledgement and one
   for the temple notification. Set each template's recipient to `{{to_email}}`.
   Add the EmailJS private key as `EMAILJS_PRIVATE_KEY`; strict mode requires
   this key for server-side API requests. Keep it private.
   Template variables available to both are `{{donor_name}}`,
   `{{donor_email}}`, `{{donor_phone}}`, `{{donation_amount}}`,
   `{{donation_type}}`, `{{item_summary}}`, `{{payment_id}}`,
   `{{donation_id}}`, `{{donation_date}}`, `{{currency}}`,
   `{{public_opt_in}}`, `{{temple_name}}`, `{{temple_email}}`,
   `{{receipt_url}}`, `{{eighty_g_receipt_url}}`, and
   `{{eighty_g_receipt_number}}`.
   Add a link in the donor acknowledgement template with URL
   `{{receipt_url}}` and text such as “Download donation receipt”. This always
   downloads the payment acknowledgement. Add a separate 80G link using
   `{{eighty_g_receipt_url}}`; that URL is populated only when an 80G receipt
   was successfully issued. Receipt links are signed. Set `PUBLIC_APP_URL` to
   the deployed site's base URL in Vercel so the links use the production host.
4. **Vercel environment:** Add every variable from [`.env.example`](./.env.example)
   to the Vercel project's environment settings. `RAZORPAY_WEBHOOK_SECRET` is
   required when enabling webhook confirmation; local checkout verification
   works without a webhook. `EMAILJS_PRIVATE_KEY` must also be set for strict-mode
   email requests. Do not commit real credentials.
5. **Razorpay webhook:** Add `https://<your-domain>/api/razorpay/webhook` in the
   Razorpay dashboard, select `payment.captured`, `payment.failed`, and the
   refund events you need to track. Set the same webhook signing secret as
   `RAZORPAY_WEBHOOK_SECRET` in Vercel. Apply the Supabase migrations before
   enabling live webhooks.
6. **Test:** Make a test-mode donation and verify that the donor popup appears
   only after server-side confirmation, both emails arrive, the record is
   `paid` in Supabase, and the donor wall updates. Switch to live keys only
   after this succeeds.

## Private admin dashboard

The private dashboard is available at `/admin`. Set `SUPABASE_ANON_KEY` and
`ADMIN_EMAILS` in the Vercel project environment. `ADMIN_EMAILS` is a
comma-separated allowlist. Create each administrator as a user in Supabase
Authentication (disable public sign-ups), then add that account's email to the
allowlist. The dashboard authenticates through Supabase and uses an HttpOnly,
SameSite=Strict session cookie; donation data is fetched server-side using the
service-role key. Never expose the service-role key to browser code.

The first version is read-only: it shows donation/payment/80G receipt status,
supports status/search filters and pagination, and exports the currently
displayed page to CSV. Receipt re-sending, refunds, and donor data edits are not
available yet.

## Donation data and privacy

The server creates a Razorpay order, verifies checkout signatures and captured
payments, then stores verified donation amounts in rupees. Razorpay payment
requests and verification remain in paise as required by Razorpay. The webhook
is the server-side confirmation fallback. The public donor list contains only
payments marked `paid`; donor names and individual amounts are shown only with
the donor's explicit opt-in. Non-consenting donors contribute to aggregate
totals only. Donor email and phone are never returned by the public API.

## 80G tax receipts

The trust has 80G registration `AALTM3858MF20261`, valid from
21 December 2026 through 21 December 2029. The donation flow collects the
donor's address and PAN only when a receipt is requested for a donation above
INR 2,000. Receipts are generated
server-side after captured-payment verification and stored in private Supabase
Storage. Keep final receipt wording and eligibility confirmed by the trust's
qualified tax professional.
