# CraftLink Servers — public beta website

A static React + Vite + TypeScript site with Tailwind CSS and Lucide icons. No backend, paid service, analytics, remote fonts, account form, or credit card is needed for the site. The beta APK download is free; the app itself has optional paid features.

## What is ready

- Responsive dark/light landing page, animated phone illustrations, actual app logo, feature cards, about section, gallery, roadmap, changelog, FAQ, privacy and support links.
- Android-only download center with an APK asset, honest browser-download feedback, version/checksum copy controls, and installation steps.
- Custom `404.html`, page metadata, structured data, canonical URL, sitemap (when site URL is provided), and GitHub Pages Actions workflow.
- Mobile menu, focus styles, skip link, native FAQ details and screenshot dialog, reduced-motion support, persistent theme preference.
- No fabricated screenshots, emulator guarantees, release links, download counters, reviews, or fake progress bar.

## Current release and missing publisher information

The local supplied APK is version **3.67**, versionCode **272**, **130,200,713 bytes**, built **2026-10-21**. Its SHA-256 is recorded in `src/app.config.json`. Metadata was read from the provided APK and release record. A public GitHub release date is deliberately blank until a real release is published.

Website address: **https://class424.github.io/craftlink-site/**. Source repository: **https://github.com/class424/craftlink-site**.

The APK is not included in the website repository. APK publication is pending, so the download center displays “Release download coming soon”. Only enable the download after the account-security issue in the app has been resolved and a corrected signed APK has been published. Do not use a guessed or placeholder download URL.

Actual screenshots are still missing. The supplied phone visuals are explicitly labeled illustrations. The screenshot gallery switches to real captures automatically when configured. The site supports Android only.

## Run locally

Requires Node.js **22.12+**, preferably Node 22 LTS (the workflow uses 22).

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. For a production build:

```sh
npm test
npm run build
npm run preview
```

The production output is `dist/`. `npm run build` runs TypeScript, Vite, and metadata generation. The APK signing/build workflow in `Download/Cls-agent` is separate and was not modified by this website project.

## Publish free on GitHub Pages

1. Sign in to a free GitHub account. Create a **public** repository, for example `craftlink-site`. Keep the website repository separate from the Android app source, signing keys, backend, and private files.
2. Upload the project files, including the hidden `.github/workflows/deploy.yml`, `package.json`, and `package-lock.json`. Do **not** upload `node_modules/`, `dist/`, APKs, `.env` files, keystores, or credentials. With Git:

   ```sh
   git init -b main
   git add .
   git commit -m "Build CraftLink beta website"
   git remote add origin https://github.com/YOUR_USERNAME/craftlink-site.git
   git push -u origin main
   ```

   Authenticate through your own GitHub client when prompted; never put tokens in source files.

3. Open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. Open **Actions → Deploy website to GitHub Pages → Run workflow**. Future pushes to `main` deploy automatically. If the initial run happened before enabling Pages, rerun it.
5. Read the real address from the completed workflow or Settings → Pages. For a repository named `craftlink-site`, it will be `https://YOUR_USERNAME.github.io/craftlink-site/`. For a repository named `YOUR_USERNAME.github.io`, it will be `https://YOUR_USERNAME.github.io/`.

The workflow obtains the correct base path and site URL from `actions/configure-pages`. There is no paid domain or DNS setup. Hash routes such as `#/download/android` survive refreshes on Pages; nonexistent pathname URLs receive the custom static 404.

This follows [Vite’s GitHub Pages deployment guidance](https://vite.dev/guide/static-deploy.html) and [GitHub’s custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Upload the real APK beta

1. In the public repository, open **Releases → Draft a new release**.
2. Create tag `v3.67`, name it `CraftLink Servers 3.67 Beta`, and add accurate release notes.
3. Attach the actual signed file **`Download/CraftLink Servers.apk`** as a release asset. Do not commit the APK to Git. Keep its signing key private.
4. Mark the release **pre-release**, then publish it. Do not leave it as a draft: visitors cannot download draft assets.
5. On a published-release event, the workflow resolves the real APK asset, downloads it as a stream to calculate SHA-256, and builds the website with its public URL and release timestamp. No token is sent to the APK download host.
6. Also persist the same metadata in the source configuration before your next source push:

   ```sh
   npm run release:sync -- YOUR_USERNAME/craftlink-site v3.67
   ```

   Review `src/app.config.json`, then commit and push it. A workflow’s temporary synchronization does not commit changes back to your repository. An ordinary push uses the checked-in config, so keep it current.

For APKs hosted in a separate public repository, pass that `OWNER/REPO` to the sync command and commit the resulting config. Its release event cannot automatically trigger this website repository; a push or manually dispatched deploy will publish the change.

The sync tool rejects missing/ambiguous APK assets, failed downloads, non-ZIP files, and mismatched byte counts. It reads published prereleases, unlike GitHub’s `/releases/latest` shortcut, which can omit betas. If no tag is supplied it selects the most recently published release among the first 100 releases; use explicit tags for reproducible deployment. ZIP format and checksum checks do **not** certify app safety or app compatibility.

## Publish the next beta

1. Build/sign the actual new APK using your Android project’s existing process.
2. Update `release.versionCode`, `release.buildDate`, release notes, known issues, and changelog in `src/app.config.json`. Keep historical changelog entries. Never mark a device tested unless it actually was.
3. Upload the signed APK to a **new** GitHub release/tag. Avoid silently replacing an already published asset.
4. Run `npm run release:sync -- OWNER/REPO vNEXT_VERSION` to read the exact filename, version tag, file size, release date, download URL, release URL, and checksum.
5. Commit/push the updated config. The workflow tests, builds, and deploys the site.

The sync script does not invent release notes or infer Android compatibility. The browser’s download manager shows real file transfer progress; the website only announces that the download was requested. Cross-origin GitHub downloads cannot reliably expose progress to this static page, and the site does not buffer a 124 MB APK in browser memory.

## Edit all app information in one place

`src/app.config.json` is the sole editable product-data source:

| Key                                                   | Purpose                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `name`, `shortName`, `tagline`, `description`, `logo` | App identity and introduction                                     |
| `siteUrl`, `repository`                               | Final website address and public `OWNER/REPO`                     |
| `release`                                             | Version, APK, size, dates, URL, SHA-256, notes and known issues   |
| `android`                                             | Minimum version, architecture, requirements, install instructions |
| `features`, `about`, `pricingNote`                    | Source-grounded product descriptions                              |
| `screenshots`, `previewLabels`                        | Real screenshots or labeled illustrative previews                 |
| `roadmap`, `changelog`, `faq`                         | Public updates and questions                                      |
| `contact`, `privacy`, `disclaimer`                    | Support, external app policies, website privacy                   |

Use paths relative to `public/`, with no leading slash, for `logo` and screenshot `src`. Examples: `images/app-icon.png`, `images/dashboard.webp`. Local assets avoid third-party image/font calls.

The design lives in `src/styles.css`; main components are in `src/App.tsx`. Theme is stored locally under `craftlink-theme`. App privacy links point to the publisher’s existing policy; this site does not make independent assertions about the app’s data handling. Review and update that policy separately when app behavior changes.

## Add real screenshots

1. Capture the real released app on a device. Remove personal information and private server data.
2. Optimize screenshots to WebP/PNG and place them in `public/images/`.
3. Replace the empty `screenshots` array in the config:

   ```json
   "screenshots": [
     { "src": "images/dashboard.webp", "alt": "CraftLink dashboard showing my saved servers", "caption": "Server dashboard" },
     { "src": "images/console.webp", "alt": "CraftLink console showing server output", "caption": "Server console" }
   ]
   ```

4. Rebuild. The gallery now uses your captures, with enlargement, previous/next controls, Escape, and focus containment via the native dialog. The hero remains explicitly labeled as an illustration. The build fails if a configured screenshot file is missing.

## Free-tier boundaries

GitHub Pages is available for public repositories on GitHub Free. Standard GitHub-hosted Actions runners are free for public repositories. Keep the repository public, use the standard runner in this workflow, and do not opt into paid runners or services.

GitHub Pages publishes sites up to 1 GB and has a soft 100 GB/month bandwidth limit. The site is much smaller; APKs are served through Releases rather than Pages. GitHub Release assets must each be under 2 GiB. Current policies can change and all services remain subject to their terms and abuse limits. No claim of unlimited free hosting is made.

Official references:

- [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [About releases and asset limits](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

## Validation and limitations

Completed validation: production build passed; 11 interaction tests passed; production HTTP smoke passed; npm reported zero known vulnerabilities after dependency updates. Run `npm run test:smoke` after building to repeat the static HTTP check.

Run `npm test` for Android routing, release URL safeguards, APK links, clipboard success/failure, theme, menu, FAQ, gallery, and 404 behavior. Run `npm run build` to typecheck and produce the static deployment.

No browser executable is installed in the supplied Android/Termux environment. DOM interaction tests do not substitute for a visual browser audit. Check the final deployed site at phone/tablet/desktop widths and confirm the actual public release downloads before announcing it. No real-device app testing is claimed.


## Private source with free public hosting

The source repository stays private. The public site is hosted at https://craftlink-site.king954320.workers.dev/ using Cloudflare static assets. The GitHub workflow runs build/tests for the private repository; GitHub Pages deployment runs only if the repository is public. No paid GitHub plan is needed for the Cloudflare site.

To publish from this Termux workspace with the existing `cf` CLI login:

```sh
npm test
npm run build
npm run test:smoke
python3 scripts/publish-cloudflare.py --dry-run
python3 scripts/publish-cloudflare.py
```

The publisher reads the existing Cloudflare login in memory and uploads only `dist/`. It does not publish source files or save tokens in the repository. If the login expires, refresh/sign in with `cf auth login` before publishing. Static assets stay within the free limits; no request handler or paid backend is created.

Publisher-supplied screenshots live in `public/images/screenshots/`; captions, alt text, and their order are in `src/app.config.json`. Preserve the original proportions. The full screenshot opens from each gallery card; the first screenshot also appears in the hero.

APK releases belong in the separate public `class424/craftlink-downloads` repository. Upload the signed APK as a prerelease asset and update `release` in `src/app.config.json` with its real download URL, version, file size, date, and SHA-256, then run the checks/build/publish commands above. Keep application and website source out of that download repository.
