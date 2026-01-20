import { describe, it, before, after } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {
  ensureFile,
  getRepoRoot,
  shouldRateLimit,
  homeCfgPath,
  stateDir,
} from "../src/util.js";

describe("util", () => {
  let tmpDir: string;

  before(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "wakatime-test-"));
  });

  after(() => {
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  describe("ensureFile", () => {
    it("creates file if it doesn't exist", () => {
      const testFile = path.join(tmpDir, "test", "file.txt");
      ensureFile(testFile);
      assert.ok(fs.existsSync(testFile));
      assert.strictEqual(fs.readFileSync(testFile, "utf8"), "");
    });

    it("doesn't overwrite existing file", () => {
      const testFile = path.join(tmpDir, "existing.txt");
      fs.writeFileSync(testFile, "existing content");
      ensureFile(testFile);
      assert.strictEqual(fs.readFileSync(testFile, "utf8"), "existing content");
    });
  });

  describe("getRepoRoot", () => {
    it("returns null for non-git directory", () => {
      const result = getRepoRoot(tmpDir);
      assert.strictEqual(result, null);
    });

    it("returns repo root for git directory", () => {
      const result = getRepoRoot(process.cwd());
      assert.ok(result !== null);
      assert.ok(fs.existsSync(path.join(result, ".git")));
    });
  });

  describe("shouldRateLimit", () => {
    it("allows first call", () => {
      const key = "test-key-" + Date.now();
      const result = shouldRateLimit(key, 60);
      assert.strictEqual(result, false);
    });

    it("blocks second call within time window", () => {
      const key = "test-key-block-" + Date.now();
      shouldRateLimit(key, 60);
      const result = shouldRateLimit(key, 60);
      assert.strictEqual(result, true);
    });

    it("allows call after time window expires", () => {
      const key = "test-key-expire-" + Date.now();
      const dir = path.join(stateDir(), "copilot-wakatime");
      fs.mkdirSync(dir, { recursive: true });
      const stamp = path.join(dir, key);
      const pastTime = Math.floor(Date.now() / 1000) - 61;
      fs.writeFileSync(stamp, String(pastTime));
      const result = shouldRateLimit(key, 60);
      assert.strictEqual(result, false);
    });
  });

  describe("homeCfgPath", () => {
    it("returns path to .wakatime.cfg in home directory", () => {
      const result = homeCfgPath();
      assert.strictEqual(result, path.join(os.homedir(), ".wakatime.cfg"));
    });
  });

  describe("stateDir", () => {
    it("returns XDG_STATE_HOME if set", () => {
      const original = process.env.XDG_STATE_HOME;
      process.env.XDG_STATE_HOME = "/custom/state";
      const result = stateDir();
      assert.strictEqual(result, "/custom/state");
      if (original) {
        process.env.XDG_STATE_HOME = original;
      } else {
        delete process.env.XDG_STATE_HOME;
      }
    });

    it("returns default state directory if XDG_STATE_HOME not set", () => {
      const original = process.env.XDG_STATE_HOME;
      delete process.env.XDG_STATE_HOME;
      const result = stateDir();
      assert.strictEqual(result, path.join(os.homedir(), ".local", "state"));
      if (original) {
        process.env.XDG_STATE_HOME = original;
      }
    });
  });
});
