module.exports = {
  ci: {
    collect: {
      startServerCommand:
        "NODE_ENV=production E2E_TEST=true node dist/index.js",
      startServerReadyPattern: "server started",
      startServerReadyTimeout: 120000,
      url: ["http://127.0.0.1:3000/", "http://127.0.0.1:3000/empresas"],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox --disable-dev-shm-usage",
        onlyCategories: [
          "performance",
          "accessibility",
          "best-practices",
          "seo",
        ],
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.45 }],
        "categories:accessibility": ["warn", { minScore: 0.8 }],
        "categories:best-practices": ["warn", { minScore: 0.8 }],
        "categories:seo": ["warn", { minScore: 0.85 }],
        "resource-summary:script:size": ["warn", { maxNumericValue: 900000 }],
        "resource-summary:total:size": ["warn", { maxNumericValue: 2500000 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./artifacts/lighthouse",
      reportFilenamePattern: "lighthouse-%%PATHNAME%%.%%EXTENSION%%",
    },
  },
};
