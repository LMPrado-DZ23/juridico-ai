const publicPages = require("./ssg-pages.json");
const origin = `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}`;

module.exports = {
  ci: {
    collect: {
      startServerCommand: "node scripts/lighthouse-server.mjs",
      startServerReadyPattern: "LHCI_READY",
      startServerReadyTimeout: 120000,
      port: Number(process.env.LHCI_PORT ?? 43173),
      url: publicPages.map((path) => origin + path),
      numberOfRuns: 3,
      settings: {
        chromeFlags: "--no-sandbox",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:accessibility": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:best-practices": ["error", { minScore: 0.95, aggregationMethod: "median" }],
        "categories:seo": ["error", { minScore: 1.0, aggregationMethod: "median" }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500, aggregationMethod: "median" }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, aggregationMethod: "median" }],
        "total-blocking-time": ["error", { maxNumericValue: 200, aggregationMethod: "median" }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
