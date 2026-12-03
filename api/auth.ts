import type { VercelRequest, VercelResponse } from "@vercel/node";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "social-buddy-data")
  : path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const SESSION_COOKIE = "social_buddy_token";
const ACCT_COOKIE = "social_buddy_acct";
const AUTH_SECRET = process.env.AUTH_SECRET || "social-buddy-vercel-session-secret-v1";

export interface ServerUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  phone?: string;
  twoFactorEnabled?: boolean;
  emailVerified: boolean;
  provider: "local" | "google" | "facebook" | "email";
  passwordHash?: string;
  salt?: string;
  verificationCode?: string;
  verificationExpiresAt?: number;
  twoFactorCode?: string;
  twoFactorExpiresAt?: number;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  username: string;
  displayName: string;
  provider: ServerUser["provider"];
  expiresAt: number;
}

function ensureDataDir() {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filePath: string, data: unknown) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 100_000, 64, "sha512").toString("hex");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

function emailToUsername(email: string): string {
  return normalizeEmail(email).replace(/[^a-z0-9_-]/g, "_");
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 4) return "****";
  return `***${digits.slice(-4)}`;
}

function generateSixDigitCode(): string {
  return String(crypto.randomInt(100_000, 1_000_000));
}

async function sendVerificationEmail(
  toEmail: string,
  code: string,
  purpose: "register" | "login-2fa",
): Promise<{ sentExternally: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "Social Buddy <onboarding@resend.dev>";
  const subject =
    purpose === "register"
      ? "Social Buddy — Email Verification Code"
      : "Social Buddy — 2FA Sign-In Confirmation Code";

  if (apiKey) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject,
          text: `Your Social Buddy verification code is: ${code}\nThis code expires in 10 minutes.`,
        }),
      });
      if (resp.ok) {
        return { sentExternally: true };
      }
    } catch {
      // fall back to local dev preview
    }
  }

  console.log(`[Social Buddy Auth] ${subject} -> ${toEmail}: ${code}`);
  return { sentExternally: false };
}

function getCookieFromHeader(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      return decodeURIComponent(trimmed.slice(name.length + 1));
    }
  }
  return null;
}

function signJson(obj: unknown): string {
  const payload = Buffer.from(JSON.stringify(obj), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySignedJson<T>(token: string | null): T | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as T;
  } catch {
    return null;
  }
}

function readUsersWithCookie(cookieHeader?: string): Record<string, ServerUser> {
  const users = readJson<Record<string, ServerUser>>(USERS_FILE, {});
  const acctToken = getCookieFromHeader(cookieHeader, ACCT_COOKIE);
  const cookieUser = verifySignedJson<ServerUser>(acctToken);
  if (cookieUser?.username && !users[cookieUser.username]) {
    users[cookieUser.username] = cookieUser;
  }
  return users;
}

function buildAccountCookie(user: ServerUser): string {
  const secure = process.env.VERCEL ? "; Secure" : "";
  return `${ACCT_COOKIE}=${encodeURIComponent(signJson(user))}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax; HttpOnly${secure}`;
}

function createSession(user: ServerUser): SessionRecord {
  const sessions = readJson<Record<string, SessionRecord>>(SESSIONS_FILE, {});
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 30;
  const token = signJson({
    username: user.username,
    displayName: user.displayName,
    provider: user.provider,
    expiresAt,
  });
  const record: SessionRecord = {
    token,
    username: user.username,
    displayName: user.displayName,
    provider: user.provider,
    expiresAt,
  };
  sessions[token] = record;
  writeJson(SESSIONS_FILE, sessions);
  return record;
}

function getUserByToken(token: string | null): SessionRecord | null {
  if (!token) return null;
  const signed = verifySignedJson<Omit<SessionRecord, "token">>(token);
  if (signed && signed.expiresAt > Date.now()) {
    return { token, ...signed };
  }
  const sessions = readJson<Record<string, SessionRecord>>(SESSIONS_FILE, {});
  const session = sessions[token];
  if (!session || session.expiresAt < Date.now()) {
    if (session) {
      delete sessions[token];
      writeJson(SESSIONS_FILE, sessions);
    }
    return null;
  }
  return session;
}

function buildSessionCookie(token: string): string {
  const secure = process.env.VERCEL ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax; HttpOnly${secure}`;
}

export async function handleAuthRequest(
  method: string,
  urlPath: string,
  body: unknown,
  cookieHeader?: string,
): Promise<{ status: number; data: Record<string, unknown>; setCookie?: string | string[] }> {
  const cleanPath = urlPath.split("?")[0];

  if (method === "GET" && cleanPath.endsWith("/me")) {
    const token = getCookieFromHeader(cookieHeader, SESSION_COOKIE);
    const session = getUserByToken(token);
    if (!session) {
      return { status: 200, data: { ok: true, user: null } };
    }
    const users = readUsersWithCookie(cookieHeader);
    const user = users[session.username];
    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: session.username,
          displayName: user?.displayName || session.displayName,
          email: user?.email || "",
          provider: session.provider,
          twoFactorEnabled: Boolean(user?.twoFactorEnabled && user?.phone),
          maskedPhone: user?.phone ? maskPhone(user.phone) : "",
        },
      },
    };
  }

  if (method === "POST" && cleanPath.endsWith("/logout")) {
    const token = getCookieFromHeader(cookieHeader, SESSION_COOKIE);
    if (token) {
      const sessions = readJson<Record<string, SessionRecord>>(SESSIONS_FILE, {});
      delete sessions[token];
      writeJson(SESSIONS_FILE, sessions);
    }
    return {
      status: 200,
      data: { ok: true },
      setCookie: `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly`,
    };
  }

  const payload = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  // 1. Register Start (Email + Password -> sends Email Verification Code; no 2FA here)
  if (method === "POST" && cleanPath.endsWith("/register-start")) {
    const email = normalizeEmail(String(payload.email ?? ""));
    const password = String(payload.password ?? "");

    if (!email || !email.includes("@") || !email.includes(".")) {
      return { status: 400, data: { ok: false, error: "Please enter a valid email address." } };
    }
    if (password.length < 6) {
      return { status: 400, data: { ok: false, error: "Password must be at least 6 characters." } };
    }

    const users = readUsersWithCookie(cookieHeader);
    const username = emailToUsername(email);
    const existing = users[username];
    if (existing && existing.emailVerified) {
      return { status: 409, data: { ok: false, error: "This email is already registered. Please Sign In." } };
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const code = generateSixDigitCode();
    const newUser: ServerUser = {
      id: existing?.id || crypto.randomUUID(),
      username,
      displayName: existing?.displayName || email.split("@")[0],
      email,
      phone: existing?.phone || "",
      twoFactorEnabled: Boolean(existing?.twoFactorEnabled),
      emailVerified: false,
      provider: "email",
      salt,
      passwordHash: hashPassword(password, salt),
      verificationCode: code,
      verificationExpiresAt: Date.now() + 1000 * 60 * 10,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    users[username] = newUser;
    writeJson(USERS_FILE, users);

    const { sentExternally } = await sendVerificationEmail(email, code, "register");
    return {
      status: 200,
      data: {
        ok: true,
        email,
        sentExternally,
        ...(sentExternally ? {} : { devPreviewCode: code }),
      },
      setCookie: buildAccountCookie(newUser),
    };
  }

  // 2. Verify Email Code after registration -> creates session so user can set nickname
  if (method === "POST" && cleanPath.endsWith("/verify-email")) {
    const email = normalizeEmail(String(payload.email ?? ""));
    const code = String(payload.code ?? "").trim();
    const users = readUsersWithCookie(cookieHeader);
    const username = emailToUsername(email);
    const user = users[username];

    if (!user) {
      return { status: 404, data: { ok: false, error: "Account not found." } };
    }
    if (!user.verificationCode || user.verificationCode !== code) {
      return { status: 401, data: { ok: false, error: "Invalid verification code." } };
    }
    if (!user.verificationExpiresAt || user.verificationExpiresAt < Date.now()) {
      return { status: 401, data: { ok: false, error: "Verification code expired. Please register again." } };
    }

    user.emailVerified = true;
    user.verificationCode = undefined;
    user.verificationExpiresAt = undefined;
    users[username] = user;
    writeJson(USERS_FILE, users);

    const session = createSession(user);
    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: user.username,
          displayName: user.displayName,
          provider: user.provider,
        },
      },
      setCookie: [buildSessionCookie(session.token), buildAccountCookie(user)],
    };
  }

  // 3. Set Nickname right after registration (or update nickname for current session)
  if (method === "POST" && cleanPath.endsWith("/set-nickname")) {
    const token = getCookieFromHeader(cookieHeader, SESSION_COOKIE);
    const session = getUserByToken(token);
    if (!session) {
      return { status: 401, data: { ok: false, error: "Not authenticated." } };
    }

    const nickname = String(payload.nickname ?? "").trim();
    if (nickname.length < 2) {
      return { status: 400, data: { ok: false, error: "Nickname must be at least 2 characters." } };
    }

    const users = readUsersWithCookie(cookieHeader);
    const user = users[session.username];
    let updatedSessionToken: string | null = null;
    if (user) {
      user.displayName = nickname;
      users[session.username] = user;
      writeJson(USERS_FILE, users);
      updatedSessionToken = createSession(user).token;
    }

    const sessions = readJson<Record<string, SessionRecord>>(SESSIONS_FILE, {});
    if (token && sessions[token]) {
      sessions[token].displayName = nickname;
      writeJson(SESSIONS_FILE, sessions);
    }

    const cookies: string[] = [];
    if (updatedSessionToken) cookies.push(buildSessionCookie(updatedSessionToken));
    if (user) cookies.push(buildAccountCookie(user));

    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: session.username,
          displayName: nickname,
          provider: session.provider,
        },
      },
      ...(cookies.length ? { setCookie: cookies } : {}),
    };
  }

  // 3b. Enable 2FA (from My Account settings)
  if (method === "POST" && cleanPath.endsWith("/enable-2fa")) {
    const token = getCookieFromHeader(cookieHeader, SESSION_COOKIE);
    const session = getUserByToken(token);
    if (!session) {
      return { status: 401, data: { ok: false, error: "Not authenticated." } };
    }

    const countryCode = String(payload.countryCode ?? "").trim();
    const rawPhone = String(payload.phone ?? "").trim();
    const digits = rawPhone.replace(/\D/g, "");
    if (!countryCode || !countryCode.startsWith("+")) {
      return { status: 400, data: { ok: false, error: "Please select a country first." } };
    }
    if (digits.length < 6) {
      return { status: 400, data: { ok: false, error: "Please enter a valid phone number." } };
    }

    const fullPhone = `${countryCode}${digits}`;
    const users = readUsersWithCookie(cookieHeader);
    const user = users[session.username];
    if (!user) {
      return { status: 404, data: { ok: false, error: "User not found." } };
    }

    user.phone = fullPhone;
    user.twoFactorEnabled = true;
    users[session.username] = user;
    writeJson(USERS_FILE, users);

    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          provider: user.provider,
          twoFactorEnabled: true,
          maskedPhone: maskPhone(fullPhone),
        },
      },
      setCookie: buildAccountCookie(user),
    };
  }

  // 3c. Disable 2FA (from My Account settings)
  if (method === "POST" && cleanPath.endsWith("/disable-2fa")) {
    const token = getCookieFromHeader(cookieHeader, SESSION_COOKIE);
    const session = getUserByToken(token);
    if (!session) {
      return { status: 401, data: { ok: false, error: "Not authenticated." } };
    }

    const users = readUsersWithCookie(cookieHeader);
    const user = users[session.username];
    if (!user) {
      return { status: 404, data: { ok: false, error: "User not found." } };
    }

    user.twoFactorEnabled = false;
    users[session.username] = user;
    writeJson(USERS_FILE, users);

    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          provider: user.provider,
          twoFactorEnabled: false,
          maskedPhone: user.phone ? maskPhone(user.phone) : "",
        },
      },
      setCookie: buildAccountCookie(user),
    };
  }

  // 4. Login Start (Email + Password -> triggers 2FA only if enabled in account settings)
  if (method === "POST" && cleanPath.endsWith("/login-start")) {
    const email = normalizeEmail(String(payload.email ?? ""));
    const password = String(payload.password ?? "");
    const users = readUsersWithCookie(cookieHeader);
    const username = emailToUsername(email);
    const user = users[username];

    if (!user || !user.salt || !user.passwordHash) {
      return { status: 401, data: { ok: false, error: "Account not found. Please register first." } };
    }
    if (!user.emailVerified) {
      return { status: 403, data: { ok: false, error: "Email is not verified yet. Please register again to verify." } };
    }
    if (hashPassword(password, user.salt) !== user.passwordHash) {
      return { status: 401, data: { ok: false, error: "Incorrect password." } };
    }

    if (!user.twoFactorEnabled || !user.phone) {
      const session = createSession(user);
      return {
        status: 200,
        data: {
          ok: true,
          requires2FA: false,
          user: {
            username: user.username,
            displayName: user.displayName,
            email: user.email,
            provider: user.provider,
            twoFactorEnabled: false,
            maskedPhone: "",
          },
        },
        setCookie: buildSessionCookie(session.token),
      };
    }

    const code = generateSixDigitCode();
    user.twoFactorCode = code;
    user.twoFactorExpiresAt = Date.now() + 1000 * 60 * 10;
    users[username] = user;
    writeJson(USERS_FILE, users);

    const { sentExternally } = await sendVerificationEmail(email, code, "login-2fa");
    return {
      status: 200,
      data: {
        ok: true,
        requires2FA: true,
        email,
        maskedPhone: maskPhone(user.phone || ""),
        sentExternally,
        ...(sentExternally ? {} : { devPreviewCode: code }),
      },
      setCookie: buildAccountCookie(user),
    };
  }

  // 5. Login Verify 2FA (Phone Number + 6-digit confirmation code)
  if (method === "POST" && cleanPath.endsWith("/login-verify")) {
    const email = normalizeEmail(String(payload.email ?? ""));
    const phone = normalizePhone(String(payload.phone ?? ""));
    const code = String(payload.code ?? "").trim();

    const users = readUsersWithCookie(cookieHeader);
    const username = emailToUsername(email);
    const user = users[username];

    if (!user) {
      return { status: 401, data: { ok: false, error: "Account not found." } };
    }

    const expectedDigits = (user.phone || "").replace(/\D/g, "");
    const inputDigits = phone.replace(/\D/g, "");
    if (!inputDigits || inputDigits !== expectedDigits) {
      return { status: 401, data: { ok: false, error: "Phone number does not match your account." } };
    }

    if (!user.twoFactorCode || user.twoFactorCode !== code) {
      return { status: 401, data: { ok: false, error: "Invalid 2FA confirmation code." } };
    }
    if (!user.twoFactorExpiresAt || user.twoFactorExpiresAt < Date.now()) {
      return { status: 401, data: { ok: false, error: "Confirmation code expired. Please sign in again." } };
    }

    user.twoFactorCode = undefined;
    user.twoFactorExpiresAt = undefined;
    users[username] = user;
    writeJson(USERS_FILE, users);

    const session = createSession(user);
    return {
      status: 200,
      data: {
        ok: true,
        user: {
          username: user.username,
          displayName: user.displayName,
          provider: user.provider,
        },
      },
      setCookie: buildSessionCookie(session.token),
    };
  }

  return { status: 404, data: { ok: false, error: "Auth endpoint not found" } };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action =
    typeof req.query?.action === "string" && req.query.action
      ? `/${req.query.action}`
      : req.url || "";
  const result = await handleAuthRequest(req.method || "GET", action, req.body, req.headers.cookie);
  if (result.setCookie) {
    res.setHeader("Set-Cookie", result.setCookie);
  }
  return res.status(result.status).json(result.data);
}
