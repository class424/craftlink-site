// Fetch real public GitHub Release metadata and hash the actual APK stream.
// No GitHub write access is needed. APKs are never stored in the site repository.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const path = "src/app.config.json";
const c = JSON.parse(await readFile(path, "utf8"));
const repository = process.argv[2] || c.repository;
const tag = process.argv[3];
if (!/^[\w.-]+\/[\w.-]+$/.test(repository))
  throw new Error(
    "Usage: npm run release:sync -- OWNER/REPOSITORY TAG (tag optional; defaults to most recently published release, including beta prereleases)",
  );
const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};
if (process.env.GITHUB_TOKEN)
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const endpoint = `https://api.github.com/repos/${repository}/releases${tag ? "/tags/" + encodeURIComponent(tag) : "?per_page=100"}`;
const response = await fetch(endpoint, {
  headers,
  signal: AbortSignal.timeout(30000),
});
if (!response.ok)
  throw new Error(
    `GitHub API returned ${response.status}. Confirm that the repository and release are public.`,
  );
let release = await response.json();
if (!tag)
  release = release
    .filter((r) => !r.draft)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0];
if (!release || release.draft)
  throw new Error(
    "No published release found. Publish a beta prerelease with an APK asset first.",
  );
const assets = release.assets.filter((a) =>
  a.name.toLowerCase().endsWith(".apk"),
);
const selected =
  assets.find((a) => a.name === c.release.filename) ||
  (assets.length === 1 ? assets[0] : null);
if (!selected)
  throw new Error(
    "No unique APK asset found. Set release.filename to the exact APK asset name.",
  );
const url = new URL(selected.browser_download_url);
if (
  url.protocol !== "https:" ||
  url.hostname !== "github.com" ||
  !url.pathname.includes("/releases/download/")
)
  throw new Error("Unexpected release asset URL");
console.log(
  `Reading ${selected.name} from public release ${release.tag_name}…`,
);
// Deliberately omit API credentials from the asset request and its redirects.
const apk = await fetch(url, { signal: AbortSignal.timeout(300000) });
if (!apk.ok || !apk.body) throw new Error(`APK download failed: ${apk.status}`);
const hash = createHash("sha256");
let size = 0;
let first = Buffer.alloc(0);
for await (const chunk of apk.body) {
  if (first.length < 4)
    first = Buffer.concat([first, Buffer.from(chunk)]).subarray(0, 4);
  hash.update(chunk);
  size += chunk.length;
}
if (first.toString("hex") !== "504b0304")
  throw new Error("Asset is not an APK/ZIP container");
if (size !== selected.size)
  throw new Error("Downloaded size differs from GitHub metadata");
c.repository = repository;
c.release.version = release.tag_name.replace(/^v/, "");
c.release.filename = selected.name;
c.release.sizeBytes = size;
c.release.apkUrl = url.href;
c.release.releaseUrl = release.html_url;
c.release.publishedAt = release.published_at;
c.release.sha256 = hash.digest("hex");
// Notes, build date, versionCode, known issues and compatibility remain publisher-maintained.
await writeFile(path, JSON.stringify(c, null, 2) + "\n");
console.log(
  `Updated ${path}: ${c.release.version}, ${size} bytes, verified public asset and SHA-256. Review release notes and build date before publishing.`,
);
