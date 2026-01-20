import fs from "node:fs";
import path from "node:path";

type Opt = { force: boolean };

export async function runInit(opt: Opt) {
  const repo = process.cwd();
  const hooksDir = path.join(repo, ".github", "hooks");
  const file = path.join(hooksDir, "wakatime.json");

  const content = {
    version: 1,
    hooks: {
      sessionStart: [
        {
          type: "command",
          bash: "copilot-cli-wakatime hook sessionStart",
          timeoutSec: 10,
        },
      ],
      postToolUse: [
        {
          type: "command",
          bash: "copilot-cli-wakatime hook postToolUse",
          timeoutSec: 10,
        },
      ],
      sessionEnd: [
        {
          type: "command",
          bash: "copilot-cli-wakatime hook sessionEnd",
          timeoutSec: 10,
        },
      ],
    },
  };

  fs.mkdirSync(hooksDir, { recursive: true });

  if (fs.existsSync(file) && !opt.force) {
    console.error(`${file} already exists. Use --force to overwrite.`);
    process.exit(1);
  }

  fs.writeFileSync(file, JSON.stringify(content, null, 2) + "\n");
  console.log(`Wrote ${file}`);
}
