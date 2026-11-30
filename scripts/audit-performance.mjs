import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const ports = { candidate: 4174 };
if (process.env.AUDIT_BASE && process.env.AUDIT_BASE !== process.env.GITHUB_SHA) {
  ports.baseline = 4175;
}

const samples = ports.baseline ? 3 : 1;
const reports = { mobile: {}, desktop: {} };
const auditKeys = {
  fcp: "first-contentful-paint",
  lcp: "largest-contentful-paint",
  speedIndex: "speed-index",
  tbt: "total-blocking-time",
  cls: "cumulative-layout-shift",
};

await mkdir("qa/lighthouse", { recursive: true });
for (const port of Object.values(ports)) {
  const url = "http://127.0.0.1:" + port + "/";
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url).catch(() => null);
    if (response?.ok) break;
    if (attempt === 30) throw new Error("Não foi possível iniciar " + url);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

for (const device of ["mobile", "desktop"]) {
  for (let run = 1; run <= samples; run++) {
    const order = Object.keys(ports);
    if (run % 2) order.reverse();
    for (const variant of order) {
      const path = `qa/lighthouse/${device}-${variant}-${run}.json`;
      const result = spawnSync(
        "npx",
        [
          "--yes",
          "lighthouse@13.6.0",
          "http://127.0.0.1:" + ports[variant] + "/",
          ...(device === "desktop" ? ["--preset=desktop"] : []),
          "--chrome-flags=--headless --no-sandbox",
          "--only-categories=performance,accessibility,best-practices,seo",
          "--output=json",
          "--output-path=" + path,
          "--quiet",
        ],
        { stdio: "inherit" },
      );
      if (result.status !== 0) throw result.error ?? new Error("Lighthouse falhou: " + path);
      const { audits, categories } = JSON.parse(await readFile(path, "utf8"));
      const diagnostics = audits.diagnostics.details.items[0];
      const requests = audits["network-requests"].details.items;
      const origin = "http://127.0.0.1:" + ports[variant] + "/";
      const externalRequests = requests.filter(
        ({ url }) => /^https?:/.test(url) && !url.startsWith(origin),
      );
      const metrics = Object.fromEntries(
        Object.entries(auditKeys).map(([label, key]) => [label, audits[key].numericValue]),
      );
      const data = {
        ...metrics,
        performance: Math.round(categories.performance.score * 100),
        accessibility: Math.round(categories.accessibility.score * 100),
        bestPractices: Math.round(categories["best-practices"].score * 100),
        seo: Math.round(categories.seo.score * 100),
        bytes: diagnostics.totalByteWeight,
        fontBytes: requests
          .filter((request) => request.resourceType === "Font")
          .reduce((total, request) => total + request.transferSize, 0),
        thirdPartyRequests: externalRequests.length,
        unusedJS: audits["unused-javascript"]?.details?.overallSavingsBytes ?? 0,
        unusedCSS: audits["unused-css-rules"]?.details?.overallSavingsBytes ?? 0,
      };
      (reports[device][variant] ??= []).push(data);
      console.log(device, variant, run, JSON.stringify(data));
    }
  }
}

function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

const summary = {};
for (const [device, variants] of Object.entries(reports)) {
  summary[device] = {};
  for (const [variant, runs] of Object.entries(variants)) {
    summary[device][variant] = {
      scores: runs.map((run) => run.performance),
      medians: Object.fromEntries(
        Object.keys(runs[0]).map((key) => [key, median(runs.map((run) => run[key]))]),
      ),
    };
    console.log("Audit median", device, variant, JSON.stringify(summary[device][variant]));
  }
}

await writeFile("qa/lighthouse/summary.json", JSON.stringify({ summary, reports }, null, 2) + "\n");
