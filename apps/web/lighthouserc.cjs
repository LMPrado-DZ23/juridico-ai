module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run dev -- --host 127.0.0.1 --port 3000",
      startServerReadyPattern: "Local:",
      startServerReadyTimeout: 240000,
      url: ["http://127.0.0.1:3000/"],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox",
        preset: "desktop",
        throttlingMethod: "provided",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
