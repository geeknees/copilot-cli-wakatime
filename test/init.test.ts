import { describe, it, before, after, mock } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { runInit } from "../src/init.js";

describe("init", () => {
  let tmpDir: string;
  let originalCwd: string;

  before(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "wakatime-init-test-"));
    originalCwd = process.cwd();
    process.chdir(tmpDir);
  });

  after(() => {
    process.chdir(originalCwd);
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  describe("runInit", () => {
    it("creates hooks file with correct structure", async () => {
      await runInit({ force: false });

      const hookFile = path.join(tmpDir, ".github", "hooks", "wakatime.json");
      assert.ok(fs.existsSync(hookFile));

      const content = JSON.parse(fs.readFileSync(hookFile, "utf8"));
      assert.strictEqual(content.version, 1);
      assert.ok(content.hooks.sessionStart);
      assert.ok(content.hooks.postToolUse);
      assert.ok(content.hooks.sessionEnd);
      assert.strictEqual(
        content.hooks.sessionStart[0].bash,
        "copilot-cli-wakatime hook sessionStart"
      );
    });

    it("refuses to overwrite existing file without force", async () => {
      const hooksDir = path.join(tmpDir, ".github", "hooks");
      const hookFile = path.join(hooksDir, "wakatime.json");

      fs.mkdirSync(hooksDir, { recursive: true });
      fs.writeFileSync(hookFile, "existing content");

      const mockExit = mock.method(process, "exit", () => {
        throw new Error("process.exit called");
      });

      await assert.rejects(
        async () => runInit({ force: false }),
        /process\.exit called/
      );

      mockExit.mock.restore();
    });

    it("overwrites existing file with force option", async () => {
      const hooksDir = path.join(tmpDir, ".github", "hooks");
      const hookFile = path.join(hooksDir, "wakatime.json");

      fs.mkdirSync(hooksDir, { recursive: true });
      fs.writeFileSync(hookFile, "existing content");

      await runInit({ force: true });

      const content = JSON.parse(fs.readFileSync(hookFile, "utf8"));
      assert.strictEqual(content.version, 1);
      assert.ok(content.hooks);
    });
  });
});
