import { readFile, writeFile, access } from "node:fs/promises";
const c = JSON.parse(await readFile("src/app.config.json", "utf8"));
const base = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const siteUrl = process.env.SITE_URL || c.siteUrl;
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const title = `${c.name} — Download the Android Beta`;
let html = await readFile("dist/index.html", "utf8");
html = html
  .replaceAll("__TITLE__", esc(title))
  .replaceAll("__DESCRIPTION__", esc(c.description));
if (siteUrl) {
  const url = new URL(siteUrl).href.replace(/\/?$/, "/");
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: c.name,
    operatingSystem: c.android.minimumVersion,
    applicationCategory: "UtilitiesApplication",
    softwareVersion: c.release.version,
    description: c.description,
    url,
    image: new URL(c.logo, url).href,
  };
  html = html.replace(
    "</head>",
    `<link rel="canonical" href="${esc(url)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(new URL(c.logo, url).href)}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script></head>`,
  );
  await writeFile(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(url)}</loc></url></urlset>`,
  );
  await writeFile(
    "dist/robots.txt",
    `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`,
  );
} else await writeFile("dist/robots.txt", "User-agent: *\nAllow: /\n");
await writeFile("dist/index.html", html);
await writeFile("dist/.nojekyll", "");
await access(`dist/${c.logo}`);
for (const s of c.screenshots) await access(`dist/${s.src}`);
await writeFile(
  "dist/404.html",
  `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found — ${esc(c.name)}</title><style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#090b13;color:#f0f2fa;font-family:system-ui,sans-serif;padding:30px;text-align:center}main{max-width:560px}img{width:80px;margin:auto}small{color:#ad9eff;letter-spacing:.2em}h1{font-size:clamp(40px,9vw,80px);line-height:1.05;letter-spacing:-.06em}p{color:#a6b0c7;line-height:1.8}a{display:inline-block;background:#7862df;padding:16px 25px;border-radius:10px;color:#fff;text-decoration:none;margin-top:20px}a:focus-visible{outline:3px solid #acd5ff;outline-offset:5px}</style></head><body><main><img src="${esc(base + c.logo)}" alt=""><p><small>404 / OFF THE MAP</small></p><h1>This chunk hasn’t loaded.</h1><p>The page you’re looking for doesn’t exist. Let’s get you back to your world.</p><a href="${esc(base)}">Back to ${esc(c.shortName)}</a></main></body></html>`,
);
console.log("Generated SEO metadata, robots.txt, custom 404 and .nojekyll.");
