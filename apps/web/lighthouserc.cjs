module.exports = {
  ci: {
    collect: {
      startServerCommand: "node scripts/lighthouse-server.mjs",
      startServerReadyPattern: "LHCI_READY",
      startServerReadyTimeout: 120000,
      port: Number(process.env.LHCI_PORT ?? 43173),
      url: [
        `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}/`,
        `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}/planos`,
        `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}/privacidade`,
        `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}/termos`,
        `http://127.0.0.1:${process.env.LHCI_PORT ?? 43173}/areas-juridicas`,
      ],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox",
        preset: "desktop",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 1.0 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
