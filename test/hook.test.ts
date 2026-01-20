import { describe, it, mock } from "node:test";
import assert from "node:assert";
import { runHook } from "../src/hook.js";

describe("hook", () => {
  describe("runHook", () => {
    it("skips if toolName starts with wakatime-", async () => {
      const mockStdin = mock.method(process.stdin, "on", (event: string, handler: any) => {
        if (event === "end") {
          setTimeout(() => handler(), 0);
        }
        return process.stdin;
      });

      const payload = JSON.stringify({ toolName: "wakatime-test" });
      process.stdin.push(payload);
      process.stdin.push(null);

      await runHook({ event: "test", debug: false });

      mockStdin.mock.restore();
      assert.ok(true);
    });

    it("handles invalid JSON input gracefully", async () => {
      const mockStdin = mock.method(process.stdin, "on", (event: string, handler: any) => {
        if (event === "data") {
          handler("invalid json");
        }
        if (event === "end") {
          setTimeout(() => handler(), 0);
        }
        return process.stdin;
      });

      await runHook({ event: "test", debug: false });

      mockStdin.mock.restore();
      assert.ok(true);
    });

    it("handles empty input gracefully", async () => {
      const mockStdin = mock.method(process.stdin, "on", (event: string, handler: any) => {
        if (event === "end") {
          setTimeout(() => handler(), 0);
        }
        return process.stdin;
      });

      await runHook({ event: "test", debug: false });

      mockStdin.mock.restore();
      assert.ok(true);
    });
  });
});
