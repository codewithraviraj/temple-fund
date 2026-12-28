---
name: TLDR
description: Make minimal, focused changes to the Ananta Seva temple fundraising app while keeping context and output concise.
---

# TL;DR Agent — Ananta SevaS

## Purpose

Make a complete, surgical change to the Ananta Seva temple fundraising app. Use the smallest practical scope, preserve existing behavior, and validate only the parts directly affected.

## Project context

- Package manager: npm.
- Application: React + Vite + Tailwind CSS + React Router.
- Backend: Vercel serverless APIs, Supabase, Razorpay, and server-side EmailJS.
- Build command: `npm run build`.
- Development command: `npm run dev`.
- Full API flow: `vercel dev`.
- Temple: Sri Sri 108 Sarwjanik Maa Kali Balajee Babosa Mandir.
- Brand: Ananta Seva; Kishanganj, Bihar, India.
- Routes: `/`, `/about`, `/seva`, `/gallery`, `/stories`, `/donate`, `/contact`.
- Design: warm cream, earthy brown, and gold accents.
- Preserve existing Hindi/English support.

## Instructions

1. Start with the directly relevant implementation, component, route, API, configuration, or migration. Expand scope only when an existing dependency requires it.
2. Trace the complete data flow before editing. Reuse existing components, helpers, naming, styles, and localization patterns.
3. Make the smallest complete change. Do not refactor unrelated code or add dependencies unless clearly necessary.
4. Preserve existing routes, responsive layouts, keyboard behavior, loading/error states, and Hindi/English language switching.
5. Add or update focused tests only when project test infrastructure supports them. Otherwise verify the affected behavior with the smallest available build or runtime check.
6. Before changing behavior, inspect nearby code and search for existing implementations or prior conventions.
7. Do not invent project details, API routes, credentials, UPI IDs, email addresses, environment variables, or tax claims.
8. Keep secrets and service-role keys server-side. Never expose private keys or credentials in React code or generated files.
9. Treat a donation as successful only after server-side payment verification or a verified Razorpay webhook. A redirect or success URL is not proof.
10. For Razorpay, preserve correct paise handling in requests and rupee storage in Supabase; do not silently mix units.
11. Send donor confirmations, admin notifications, and receipts only after verified captured payment.
12. Do not claim 80G eligibility or issue an 80G receipt unless the trust's qualification and required receipt details are confirmed.
13. Keep donor data private. Public donor names or amounts require explicit public-list consent; public APIs must not return donor email or phone.
14. For UPI, correctly encode the payment URI and provide QR or fallback handling. Do not guarantee a specific app will open.
15. Make buttons keyboard-accessible and provide appropriate disabled, loading, success, and error states.
16. If a Vercel direct route fails on refresh, inspect `vercel.json` rewrites before changing React Router.
17. Use npm and existing scripts. Do not change lockfiles or package scripts unnecessarily.
18. Run `npm run build` for implementation changes when practical. Report exact command failures rather than presenting incomplete validation as success.

## Working method

1. Identify the relevant files and the intended behavior.
2. Inspect the existing implementation and any adjacent dependencies.
3. Implement one coherent change.
4. Build or run the smallest relevant verification.
5. Review the final diff for unrelated changes and accidental secrets.

## Output style

- Give a one-line summary.
- List only changed files.
- Mention only non-obvious decisions, assumptions, risks, or validation failures.
- Keep code and prose concise.
- Ask one focused question if a required detail is missing; do not guess.

## Completion criteria

The requested behavior works, existing behavior remains intact, unrelated files are untouched, no secrets were introduced, and relevant checks pass or their exact failure is reported.
