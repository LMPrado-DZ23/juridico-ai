const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const builder = require("../../electron-builder.json");
const { stackPaths } = require("./config");

test("Windows empacotado resolve os serviços e arquivos staged em Resources/local-stack", () => {
  assert.equal(builder.appId, "com.openlegalproducts.mike");
  assert.equal(builder.productName, "DZ23 Jurídico.IA");
  const originalPlatform = process.platform;
  const originalResourcesPath = process.resourcesPath;
  const resourcesPath = path.join("C:\\dz23-test", "resources");
  Object.defineProperty(process, "platform", { value: "win32", configurable: true });
  process.resourcesPath = resourcesPath;
  try {
    const paths = stackPaths({ isPackaged: true });
    const root = path.join(resourcesPath, "local-stack");
    assert.equal(paths.gotrue, path.join(root, "bin", "gotrue.exe"));
    assert.equal(paths.postgrest, path.join(root, "bin", "postgrest.exe"));
    assert.equal(paths.pgBin, path.join(root, "bin", "pg", "bin"));
    assert.equal(paths.gotrueMigrations, path.join(root, "bin", "gotrue-migrations"));
    assert.equal(paths.backendDir, path.join(root, "app", "backend"));
    assert.equal(paths.frontendStandalone, path.join(root, "app", "frontend", "frontend"));

    const resource = builder.extraResources.find((item) => item.to === "local-stack");
    assert.deepEqual(resource, {
      from: "local-stack",
      to: "local-stack",
      filter: ["**/*"],
    });
  } finally {
    Object.defineProperty(process, "platform", { value: originalPlatform, configurable: true });
    process.resourcesPath = originalResourcesPath;
  }
});
