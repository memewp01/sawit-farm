import { Config } from "@remotion/cli/config";
import fs from "fs";
import os from "os";
import path from "path";

// FARM config — do NOT replace this with the animated-shorts project's own
// remotion.config.ts. The project config pins the local Playwright headless
// shell UNCONDITIONALLY (Config.setBrowserExecutable on a ~/.cache path),
// which does not exist on a GitHub runner and fails every chunk. This farm
// version applies the pin only when the file is actually present (the
// guarded pattern proven on the molase-febrialipay farm), and the workflow
// passes the downloaded Chrome for Testing build via --browser-executable.
//
// No GPU locally or on runners: WebGL runs on SwiftShader ("swangle").
Config.setChromiumOpenGlRenderer("swangle");

const localShell = path.join(
  os.homedir(),
  ".cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
);
if (fs.existsSync(localShell)) {
  Config.setBrowserExecutable(localShell);
}
Config.setTimeoutInMilliseconds(180000);
Config.setConcurrency(1);
