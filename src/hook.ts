import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  ensureFile,
  getRepoRoot,
  homeCfgPath,
  readStdin,
  shouldRateLimit,
} from "./util.js";

type Opt = { event: string; debug: boolean };

export async function runHook(opt: Opt) {
  const raw = await readStdin();
  let payload: any = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    payload = {};
  }

  const toolName = payload?.toolName ?? null;
  if (typeof toolName === "string" && toolName.startsWith("wakatime-")) return;

  const cwd =
    typeof payload?.cwd === "string" && payload.cwd
      ? payload.cwd
      : process.cwd();
  const repoRoot = getRepoRoot(cwd) ?? cwd;
  const project = path.basename(repoRoot);

  // 見えやすさ優先：拡張子あり
  const entity = path.join(repoRoot, ".copilot-cli.ts");
  ensureFile(entity);

  // 60秒レート制限（プロジェクト単位）
  if (shouldRateLimit(project, 60)) return;

  const cfg = homeCfgPath();
  const res = spawnSync(
    "wakatime-cli",
    [
      "--config",
      cfg,
      "--entity",
      entity,
      "--entity-type",
      "file",
      "--project",
      project,
      "--plugin",
      "copilot-cli-wakatime/0.1.0",
    ],
    { encoding: "utf8" },
  );

  if (opt.debug) {
    console.error(
      JSON.stringify(
        {
          event: opt.event,
          toolName,
          cwd,
          repoRoot,
          project,
          entity,
          exit: res.status,
          stderr: res.stderr?.trim(),
        },
        null,
        2,
      ),
    );
  }

  // 失敗しても hooks を壊さない
  return;
}
