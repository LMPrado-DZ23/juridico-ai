import test from "node:test";
import assert from "node:assert/strict";
import { ConsoleLogger, sanitizeLogContext } from "../src/services/logger/console-logger.ts";

test("SEC-LOG descarta dados livres em todos os níveis", (t) => {
  const calls = [];
  for (const level of ["debug", "info", "warn", "error", "log"]) {
    t.mock.method(console, level, (...args) => calls.push(args));
  }
  const secret = "pessoa@example.com token=segredo";
  const logger = new ConsoleLogger(secret);
  for (const level of ["debug", "info", "warn", "error"]) {
    logger[level](secret, { email: secret, error: new Error(secret), nested: { token: secret } });
  }
  logger.info("Password reset email sent", { email: secret });
  const output = JSON.stringify(calls);
  assert.equal(calls.length, 5);
  assert.ok(!output.includes(secret));
  assert.ok(!output.includes("segredo"));
  assert.ok(output.includes("Password reset email sent"));
});

test("SEC-LOG valida campos permitidos", () => {
  assert.deepEqual(sanitizeLogContext({ status: 403, boundary: "window_onerror", email: "x" }), {
    status: 403,
    boundary: "window_onerror",
  });
  assert.deepEqual(sanitizeLogContext({ status: 12345678, boundary: "token=secret" }), {});
});
