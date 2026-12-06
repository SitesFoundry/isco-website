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
 * Exit status: 0 when the engine accepted the list (200) or accepted it pending
 * key validation (202); 1 otherwise, unless --soft is passed, which is what CI
 * uses — indexing is a courtesy to the crawler and must never mark a successful
 * deployment as failed.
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

const STATUS = {
  200: "OK — URLs accepted",
  202: "Accepted — key validation pending",
  400: "Bad request — malformed payload",
  403: "Forbidden — key not valid or not found at keyLocation",
  422: "Unprocessable — URLs do not belong to the host",
  429: "Too many requests — slow down",
};

let rejected = false;
for (const endpoint of endpoints) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key, keyLocation, urlList: urls }),
  }).catch((error) => ({ ok: false, status: 0, statusText: error.message }));

  const meaning = STATUS[res.status] ?? res.statusText ?? "unknown status";
  console.log(`indexnow: ${endpoint} → ${res.status} (${meaning})`);
  if (![200, 202].includes(res.status)) rejected = true;
}

if (rejected) fail("at least one endpoint rejected the submission");
console.log(`indexnow: done — ${urls.length} URL(s) submitted`);
