import express from "express";
import { google } from "googleapis";
import User from "../model/UserSchema.js";
import { encryptToken } from "../utils/crypto.js";

const router = express.Router();

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

function sanitizeReturnTo(raw) {
  const value = String(raw || "/dashboard").trim();
  if (!value.startsWith("/") || value.startsWith("//")) {
    return "/dashboard";
  }
  return value;
}

function parseState(rawState) {
  if (!rawState) return { userId: "", returnTo: "/dashboard", mode: "redirect" };

  const str = String(rawState);
  try {
    const decoded = JSON.parse(Buffer.from(str, "base64url").toString("utf8"));
    if (decoded && typeof decoded === "object" && decoded.userId) {
      return {
        userId: String(decoded.userId),
        returnTo: sanitizeReturnTo(decoded.returnTo),
        mode: decoded.mode === "popup" ? "popup" : "redirect",
      };
    }
  } catch {
    // Legacy plain userId state fallback
  }

  return { userId: str, returnTo: "/dashboard", mode: "redirect" };
}

function sendCallbackResponse(res, { frontendBase, returnTo, mode, status, reason = "" }) {
  const sep = returnTo.includes("?") ? "&" : "?";
  const reasonQuery = reason ? `&reason=${encodeURIComponent(reason)}` : "";
  const redirectUrl = `${frontendBase}${returnTo}${sep}gmail=${status}${reasonQuery}`;

  if (mode === "popup") {
    const safeOrigin = JSON.stringify(frontendBase);
    const safeStatus = JSON.stringify(status);
    const safeReason = JSON.stringify(reason);
    const safeRedirect = JSON.stringify(redirectUrl);
    const label =
      status === "connected"
        ? "Gmail connected! You can close this window."
        : "Gmail connection failed. You can close this window.";

    return res.status(200).send(`<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Gmail Auth</title></head>
  <body style="font-family:sans-serif;padding:24px;text-align:center;">
    <p>${label}</p>
    <script>
      (function () {
        var payload = {
          type: "GMAIL_OAUTH_RESULT",
          status: ${safeStatus},
          reason: ${safeReason}
        };
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(payload, ${safeOrigin});
            window.close();
            return;
          }
        } catch (e) {}
        window.location.replace(${safeRedirect});
      })();
    </script>
  </body>
</html>`);
  }

  return res.redirect(redirectUrl);
}

// Step A: User ko Google consent screen par bhejna
router.get("/connect", (req, res) => {
  const userId = req.userId || req.user?._id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const returnTo = sanitizeReturnTo(req.query?.returnTo);
  const mode = req.query?.mode === "popup" ? "popup" : "redirect";

  const state = Buffer.from(
    JSON.stringify({
      userId: String(userId),
      returnTo,
      mode,
    })
  ).toString("base64url");

  const oauth2 = createOAuthClient();
  const authUrl = oauth2.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // refresh_token ensure karne ke liye
    scope: ["https://www.googleapis.com/auth/gmail.send", "openid", "email"],
    state, // production mein signed JWT/HMAC state use karein
  });

  return res.json({ url: authUrl });
});

// Step B: Google callback -> code to refresh token -> MongoDB save
router.get("/callback", async (req, res) => {
  const frontendBase = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");


  const { code, state, error: oauthError } = req.query;
  const parsed = parseState(state);

  if (oauthError) {
    return sendCallbackResponse(res, {
      frontendBase,
      returnTo: parsed.returnTo,
      mode: parsed.mode,
      status: "error",
      reason: String(oauthError),
    });
  }

  try {
    if (!code || !parsed.userId) {
      return sendCallbackResponse(res, {
        frontendBase,
        returnTo: parsed.returnTo,
        mode: parsed.mode,
        status: "error",
        reason: "missing_code_or_state",
      });
    }

    const oauth2 = createOAuthClient();
    const { tokens } = await oauth2.getToken(String(code));
    oauth2.setCredentials(tokens);

    const oauth2Api = google.oauth2({ version: "v2", auth: oauth2 });
    const profile = await oauth2Api.userinfo.get().catch(() => null);
    const gmailEmail = profile?.data?.email || "";

    const update = {
      ...(gmailEmail ? { gmailEmail } : {}),
    };
    if (tokens.refresh_token) {
      update.gmailRefreshTokenEncrypted = encryptToken(tokens.refresh_token);
      update.gmailConnectedAt = new Date();
    } else if (gmailEmail) {
      update.gmailConnectedAt = new Date();
    }

   await User.findByIdAndUpdate(
      parsed.userId,
      { $set: update },
      { returnDocument: "after" }
    );

    return sendCallbackResponse(res, {
      frontendBase,
      returnTo: parsed.returnTo,
      mode: parsed.mode,
      status: "connected",
    });
  } catch (err) {
    console.error("Gmail OAuth callback error:", err);
    return sendCallbackResponse(res, {
      frontendBase,
      returnTo: parsed.returnTo,
      mode: parsed.mode,
      status: "error",
      reason: err?.code || "oauth_callback_failed",
    });
  }
});

export default router;