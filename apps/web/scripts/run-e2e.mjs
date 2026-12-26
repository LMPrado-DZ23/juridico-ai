import { spawn } from "node:child_process";

const environment = {
  ...process.env,
  // The Playwright config keeps the authenticated API mode explicit. Public
  // E2E should be self-contained when invoked from the workspace root.
  ...(process.env.E2E_AUTHENTICATED === "1"
    ? {}
    : { E2E_START_SERVER: process.env.E2E_START_SERVER ?? "1" }),
};

const command = [
  "npx",
  "--no-install",
  "playwright",
  "test",
  "--pass-with-no-tests",
  ...process.argv.slice(2),
].join(" ");
const child =
  process.platform === "win32"
    ? spawn(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", command], {
        env: environment,
        stdio: "inherit",
      })
    : spawn("npx", command.split(" ").slice(1), {
        env: environment,
        stdio: "inherit",
      });

child.on("error", (error) => {
  console.error(`Não foi possível iniciar o Playwright: ${error.message}`);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
