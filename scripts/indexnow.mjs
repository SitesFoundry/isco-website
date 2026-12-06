/*
 * Tells IndexNow which pages this build changed.
 *
 * IndexNow is a push channel: instead of waiting for Bing to come back to
 * sitemap.xml, the site says "these URLs are new or updated". Bing is the
 * operator and the endpoint used here; Yandex, Seznam and Naver consume the
 * same protocol through api.indexnow.org, which --endpoints can add.
 * Google does not participate in IndexNow at all, so nothing here affects
 * Google's discovery — that still runs through the sitemap and Search Console.
 *
 * The key is public by design: the file public/<key>.txt is served at
 * https://www.iscogmbh.com/<key>.txt and the engine fetches it to prove the
 * sender controls the host. That is why the key is read from the file name in
 * public/ rather than stored a second time next to it.
 *
 * Which URLs count as changed: those whose sitemap <lastmod> is within --days
 * of today. `lastmod` is derived from git by scripts/prerender.mjs, so on a
 * push this is exactly the set of pages whose content moved. --days defaults to
 * 3 rather than 1 so a deploy that fails and is retried the next day still
 * submits the pages it was supposed to. Submitting a URL twice is harmless;
 * missing one is not.
 *
 * Exit status: 0 when every endpoint accepted the list (200) or accepted it
 * pending key validation (202). 1 when an endpoint rejected it (400/403/422/429)
 * or stayed unreachable after one retry — those two are reported separately,
 * because one needs a person to fix the key or the host and the other is a
 * network path problem. --soft forces 0 regardless; CI deliberately does not
 * use it, so a rejection shows as a failed step while continue-on-error keeps
 * the deployment itself green.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const publicDir = join(root, "public");

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return fallback;
  return hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : true;
};

const has = (name) => arg(name, false) === true;

const soft = has("soft");
const days = Number(arg("days", "3"));
const waitSeconds = Number(arg("wait", "90"));
const endpoints = String(
  arg("endpoints", "https://www.bing.com/indexnow"),
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const HOST = "www.iscogmbh.com";
const ORIGIN = `https://${HOST}`;

function fail(message) {
  console.error(`indexnow: ${message}`);
  if (!soft) process.exit(1);
  process.exit(0);
}

/* ── the key ─────────────────────────────────────────────────────────────── */

const keyFiles = (await readdir(publicDir)).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) {
  fail(
    `expected exactly one IndexNow key file (public/<32 hex>.txt) in public/, found ${keyFiles.length}`,
  );
}
const key = keyFiles[0].replace(/\.txt$/, "");
const keyLocation = `${ORIGIN}/${key}.txt`;

/* ── which URLs ──────────────────────────────────────────────────────────── */

const sitemapSource = arg("sitemap", join(root, "dist", "sitemap.xml"));
const sitemap = sitemapSource.startsWith("http")
  ? await fetch(sitemapSource).then((r) => {
      if (!r.ok) fail(`sitemap ${sitemapSource} returned HTTP ${r.status}`);
      return r.text();
    })
  : await readFile(sitemapSource, "utf8").catch(() =>
      fail(`cannot read ${sitemapSource} — run the build first, or pass --sitemap=<url>`),
    );

const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(
  ([, loc, lastmod]) => ({ loc, lastmod }),
);
if (entries.length === 0) fail("no <loc>/<lastmod> pairs found in the sitemap");

const cutoff = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
const urls = has("all")
  ? entries.map((e) => e.loc)
  : entries.filter((e) => e.lastmod >= cutoff).map((e) => e.loc);

console.log(
  `indexnow: ${urls.length} of ${entries.length} URLs changed since ${cutoff}` +
    (has("all") ? " (--all: submitting every URL)" : ""),
);
for (const url of urls) console.log(`  ${url}`);

if (urls.length === 0) {
  console.log("indexnow: nothing to submit");
  process.exit(0);
}

/* ── the key file must be live before the engine is asked to fetch it ────── */

async function keyIsLive() {
  try {
    const res = await fetch(keyLocation, { cache: "no-store" });
    if (!res.ok) return `HTTP ${res.status}`;
    const body = (await res.text()).trim();
    if (body !== key) return `body is "${body.slice(0, 40)}", expected the key`;
    return null;
  } catch (error) {
    return error.message;
  }
}

const deadline = Date.now() + waitSeconds * 1000;
let keyProblem = await keyIsLive();
while (keyProblem && Date.now() < deadline) {
  console.log(`indexnow: ${keyLocation} not ready (${keyProblem}); retrying in 10s`);
  await new Promise((r) => setTimeout(r, 10_000));
  keyProblem = await keyIsLive();
}
if (keyProblem) {
  fail(
    `${keyLocation} is not serving the key (${keyProblem}). The engine rejects a ` +
      `submission it cannot verify, so nothing was sent.`,
  );
}
console.log(`indexnow: key verified at ${keyLocation}`);

/* ── submit ──────────────────────────────────────────────────────────────── */

/*
 * Three outcomes, and they need different responses:
 *
 *   accepted    200 or 202 — nothing to do
 *   rejected    403 / 422 / 429 — the engine looked at the request and refused
 *               it. This is our fault: wrong key, wrong host, wrong
 *               keyLocation. Retrying changes nothing; a person has to fix it.
 *   unreachable the connection never got there (DNS, refused, timeout). The
 *               engine made no judgement at all. One retry, because the common
 *               cause is a flaky path rather than a real outage.
 *
 * Reporting a timeout as "rejected" (what this did before) sends whoever reads
 * the log looking for a broken key that is not broken.
 */
const ACCEPTED = new Set([200, 202]);

const STATUS = {
  200: "accepted",
  202: "accepted, key validation pending",
  400: "rejected — malformed payload",
  403: "rejected — key not valid or not found at keyLocation",
  422: "rejected — URLs do not belong to the host, or keyLocation is wrong",
  429: "rejected — too many requests",
};

const payload = JSON.stringify({ host: HOST, key, keyLocation, urlList: urls });

async function post(endpoint) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: payload,
    });
    return { reached: true, status: res.status, statusText: res.statusText };
  } catch (error) {
    return { reached: false, status: 0, statusText: error.message };
  }
}

/** Attempts per endpoint: the first try plus --retries (default 1). */
const retries = Number(arg("retries", "1"));
const backoffMs = Number(arg("backoff", "2000"));

const results = [];
for (const endpoint of endpoints) {
  let result = await post(endpoint);

  for (let attempt = 1; attempt <= retries && !result.reached; attempt++) {
    const delay = backoffMs * 2 ** (attempt - 1);
    console.log(
      `indexnow: ${endpoint} → unreachable (${result.statusText}); ` +
        `retry ${attempt}/${retries} in ${delay}ms`,
    );
    await new Promise((r) => setTimeout(r, delay));
    result = await post(endpoint);
  }

  if (!result.reached) {
    console.log(`indexnow: ${endpoint} → unreachable (${result.statusText})`);
    results.push({ endpoint, outcome: "unreachable" });
    continue;
  }

  const meaning = STATUS[result.status] ?? result.statusText ?? "unexpected status";
  console.log(`indexnow: ${endpoint} → ${result.status} (${meaning})`);
  results.push({
    endpoint,
    status: result.status,
    outcome: ACCEPTED.has(result.status) ? "accepted" : "rejected",
  });
}

const rejected = results.filter((r) => r.outcome === "rejected");
const unreachable = results.filter((r) => r.outcome === "unreachable");
const accepted = results.filter((r) => r.outcome === "accepted");

if (rejected.length || unreachable.length) {
  const parts = [];
  if (rejected.length) {
    parts.push(
      `rejected by ${rejected.map((r) => `${r.endpoint} (${r.status})`).join(", ")}`,
    );
  }
  if (unreachable.length) {
    parts.push(`could not connect to ${unreachable.map((r) => r.endpoint).join(", ")}`);
  }
  if (accepted.length) {
    parts.push(`accepted by ${accepted.map((r) => r.endpoint).join(", ")}`);
  }
  fail(parts.join("; "));
}

console.log(
  `indexnow: done — ${urls.length} URL(s) accepted by ${accepted.length} endpoint(s)`,
);
