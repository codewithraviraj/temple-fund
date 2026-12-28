import { getEnv } from "./donations.js";

const SESSION_COOKIE = "temple_admin_session";

function getAllowedEmails() {
  return new Set(
    getEnv("ADMIN_EMAILS")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

function getSupabaseHeaders(token) {
  return {
    apikey: getEnv("SUPABASE_ANON_KEY"),
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function getCookie(request, name) {
  const cookies = request.headers.cookie || "";
  const cookie = cookies
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : "";
}

function setSessionCookie(response, request, token, maxAge) {
  const secure =
    process.env.VERCEL === "1" ||
    request.headers["x-forwarded-proto"] === "https";
  const cookie = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`,
  ];
  if (secure) cookie.push("Secure");
  response.setHeader("Set-Cookie", cookie.join("; "));
}

export function clearAdminSession(response, request) {
  setSessionCookie(response, request, "", 0);
}

export function validateSameOrigin(request) {
  const origin = request.headers.origin;
  const host =
    request.headers["x-forwarded-host"] || request.headers.host;
  const protocol =
    request.headers["x-forwarded-proto"]?.split(",")[0] ||
    (process.env.VERCEL === "1" ? "https" : "http");
  if (!origin || !host) return false;
  try {
    return new URL(origin).origin === `${protocol}://${host}`;
  } catch {
    return false;
  }
}

export async function signInAdmin(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!getAllowedEmails().has(normalizedEmail)) {
    return { ok: false };
  }

  const response = await fetch(
    `${getEnv("SUPABASE_URL").replace(/\/$/, "")}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: {
        apikey: getEnv("SUPABASE_ANON_KEY"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
    },
  );
  if (response.status === 400 || response.status === 401) {
    return { ok: false };
  }
  if (!response.ok) {
    throw new Error("Supabase authentication is unavailable.");
  }

  const session = await response.json();
  const accountEmail = session.user?.email?.toLowerCase();
  if (
    !session.access_token ||
    !accountEmail ||
    !getAllowedEmails().has(accountEmail)
  ) {
    return { ok: false };
  }
  return {
    ok: true,
    accessToken: session.access_token,
    expiresIn: Number(session.expires_in) || 3600,
    email: accountEmail,
  };
}

export async function getAdminFromRequest(request) {
  const accessToken = getCookie(request, SESSION_COOKIE);
  if (!accessToken) return null;

  const response = await fetch(
    `${getEnv("SUPABASE_URL").replace(/\/$/, "")}/auth/v1/user`,
    { headers: getSupabaseHeaders(accessToken) },
  );
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) {
    throw new Error("Could not verify the administrator session.");
  }

  const user = await response.json();
  const email = user.email?.toLowerCase();
  if (!email || !getAllowedEmails().has(email)) return null;
  return { email };
}

export function setAdminSession(response, request, accessToken, expiresIn) {
  setSessionCookie(response, request, accessToken, expiresIn);
}

export function noStore(response) {
  response.setHeader("Cache-Control", "private, no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
}
