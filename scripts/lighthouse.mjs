import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { chromium } from "@playwright/test";
const require = createRequire(import.meta.url);
const run = promisify(execFile);
const folder = path.resolve("docs/qa/lighthouse");
await mkdir(folder, { recursive: true });
const cli = path.join(
  path.dirname(require.resolve("lighthouse/package.json")),
  "cli/index.js",
);
const cases = [
  ["home", "/en"],
  ["service", "/en/services/endodontics"],
  ["contact", "/en/contact"],
];
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const result = {
  configuration: {
    baseURL: "http://localhost:3001",
    formFactor: "mobile",
    viewport: { width: 390, height: 844, deviceScaleFactor: 1 },
    throttling: "Lighthouse simulated mobile default",
    runsPerPage: 3,
    previewNoindexExpected: true,
  },
  pages: [],
};
for (const [name, route] of cases) {
  const runs = [];
  for (let i = 1; i <= 3; i++) {
    const file = path.join(folder, `${name}-${i}.report.json`);
    await run(
      process.execPath,
      [
        cli,
        `http://localhost:3001${route}`,
        "--chrome-flags=--headless --no-sandbox",
        "--output=json",
        `--output-path=${file}`,
        "--only-categories=performance,accessibility,best-practices,seo",
        "--form-factor=mobile",
        "--screenEmulation.mobile=true",
        "--screenEmulation.width=390",
        "--screenEmulation.height=844",
        "--screenEmulation.deviceScaleFactor=1",
        "--throttling-method=simulate",
        "--quiet",
      ],
      {
        env: { ...process.env, CHROME_PATH: chromium.executablePath() },
        maxBuffer: 2_000_000,
      },
    );
    const report = JSON.parse(await readFile(file, "utf8"));
    const scores = Object.fromEntries(
      Object.entries(report.categories).map(([key, value]) => [
        key,
        Math.round(value.score * 100),
      ]),
    );
    runs.push({
      scores,
      lcp: report.audits["largest-contentful-paint"].numericValue,
      cls: report.audits["cumulative-layout-shift"].numericValue,
      tbt: report.audits["total-blocking-time"].numericValue,
    });
    console.log(`${name} ${i}/3: ${JSON.stringify(scores)}`);
  }
  result.pages.push({
    name,
    route,
    runs,
    median: {
      scores: Object.fromEntries(
        Object.keys(runs[0].scores).map((key) => [
          key,
          median(runs.map((r) => r.scores[key])),
        ]),
      ),
      lcp: median(runs.map((r) => r.lcp)),
      cls: median(runs.map((r) => r.cls)),
      tbt: median(runs.map((r) => r.tbt)),
    },
  });
}
await writeFile(
  path.join(folder, "summary.json"),
  JSON.stringify(result, null, 2) + "\n",
);
for (const page of result.pages)
  console.log(`Median ${page.name}: ${JSON.stringify(page.median)}`);
