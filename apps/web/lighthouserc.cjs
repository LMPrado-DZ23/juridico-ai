const publicRoutes = require("./public-routes.json");

module.exports = {
  ci: {
    collect: {
      startServerCommand: "node scripts/lighthouse-server.mjs",
      startServerReadyPattern: "LHCI_READY",
      startServerReadyTimeout: 120000,
      url: publicRoutes.indexable.map((route) => `http://127.0.0.1:3000${route}`),
      numberOfRuns: 3,
      settings: {
        chromeFlags: "--no-sandbox",
        formFactor: "mobile",
        throttlingMethod: "simulate",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:accessibility": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:best-practices": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:seo": ["error", { minScore: 0.95, aggregationMethod: "median" }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
