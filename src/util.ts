import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";

export function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c: string) => (data += c));
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", reject);
  });
}

export function ensureFile(p: string) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (!fs.existsSync(p)) fs.writeFileSync(p, "");
}

export function getRepoRoot(cwd: string): string | null {
  const r = spawnSync("git", ["-C", cwd, "rev-parse", "--show-toplevel"], {
    encoding: "utf8",
  });
  if (r.status !== 0) return null;
  const out = r.stdout.trim();
  return out.length ? out : null;
}

export function stateDir(): string {
  return (
    process.env.XDG_STATE_HOME ?? path.join(os.homedir(), ".local", "state")
  );
}

export function shouldRateLimit(key: string, seconds: number): boolean {
  const dir = path.join(stateDir(), "copilot-wakatime");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = path.join(dir, key);
  const now = Math.floor(Date.now() / 1000);

  let last = 0;
  try {
    last = parseInt(fs.readFileSync(stamp, "utf8"), 10) || 0;
  } catch {}

  if (now - last < seconds) return true;

  fs.writeFileSync(stamp, String(now));
  return false;
}

export function homeCfgPath(): string {
  return path.join(os.homedir(), ".wakatime.cfg");
}
