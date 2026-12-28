import {
  clearAdminSession,
  getAdminFromRequest,
  noStore,
  setAdminSession,
  signInAdmin,
  validateSameOrigin,
} from "../../server/admin.js";
import { jsonError } from "../../server/donations.js";

export default async function handler(request, response) {
  noStore(response);
  const action =
    typeof request.query?.action === "string" ? request.query.action : "";

  if (action === "login" || action === "logout") {
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      return jsonError(response, 405, "Method not allowed.");
    }
    if (!validateSameOrigin(request)) {
      return jsonError(response, 403, "Request origin is not allowed.");
    }
  } else if (action === "session") {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      return jsonError(response, 405, "Method not allowed.");
    }
  } else {
    return jsonError(response, 404, "Not found.");
  }

  if (action === "logout") {
    clearAdminSession(response, request);
    return response.status(200).json({ ok: true });
  }

  try {
    if (action === "login") {
      const email =
        typeof request.body?.email === "string" ? request.body.email : "";
      const password =
        typeof request.body?.password === "string"
          ? request.body.password
          : "";
      if (!email || !password || password.length > 1024) {
        return jsonError(response, 400, "Enter your email and password.");
      }

      const session = await signInAdmin(email, password);
      if (!session.ok) {
        return jsonError(response, 401, "Email or password is incorrect.");
      }
      setAdminSession(
        response,
        request,
        session.accessToken,
        session.expiresIn,
      );
      return response.status(200).json({ email: session.email });
    }

    const admin = await getAdminFromRequest(request);
    if (!admin) {
      clearAdminSession(response, request);
      return jsonError(response, 401, "Your admin session has expired.");
    }
    return response.status(200).json({ email: admin.email });
  } catch (error) {
    console.error("Admin authentication request failed:", error);
    return jsonError(response, 500, "Could not complete admin authentication.");
  }
}
