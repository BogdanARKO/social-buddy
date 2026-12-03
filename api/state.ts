import type { VercelRequest, VercelResponse } from "@vercel/node";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "social-buddy-data")
  : path.join(process.cwd(), "data");

function getUserFile(rawUser: unknown): string | null {
  if (typeof rawUser !== "string") return null;
  const clean = rawUser.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (clean.length < 2) return null;
  return path.join(DATA_DIR, `social-buddy-db-${clean}.json`);
}

export function readServerState(user?: string | null): unknown | null {
  const file = getUserFile(user);
  if (!file) return null;
  try {
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Could not read server state:", err);
  }
  return null;
}

export function writeServerState(state: unknown, user?: string | null): boolean {
  const file = getUserFile(user);
  if (!file) return false;
  try {
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(file, JSON.stringify(state, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.warn("Could not write server state:", err);
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = typeof req.query.user === "string" ? req.query.user : null;
  if (!user) {
    return res.status(400).json({ ok: false, error: "Anmeldung erforderlich" });
  }

  if (req.method === "GET") {
    const state = readServerState(user);
    return res.status(200).json({ ok: true, state });
  }

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ ok: false, error: "Ungültiges JSON" });
      }
    }
    if (!body || typeof body !== "object") {
      return res.status(400).json({ ok: false, error: "Ungültige Daten" });
    }
    const saved = writeServerState(body, user);
    return res.status(saved ? 200 : 500).json({ ok: saved });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
