import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  HardDrive,
  Layers3,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Terminal,
  Users,
  X,
} from "lucide-react";
import {
  asset,
  config as c,
  formatDate,
  formatSize,
  validApkUrl,
} from "./config";
import type { Screenshot } from "./config";

const icons = {
  server: Server,
  terminal: Terminal,
  world: Globe2,
  cloud: Cloud,
  network: Layers3,
  users: Users,
};
function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
function External({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
function CopyButton({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <span className="copy-control">
      <button
        type="button"
        className="icon-button"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setMessage(`${label} copied`);
          } catch {
            setMessage("Copy unavailable. Select and copy the text manually.");
          }
        }}
      >
        <Copy size={15} />
      </button>
      <span className="copy-result" role="status">
        {message}
      </span>
    </span>
  );
}
function Phone({
  kind = 0,
  compact = false,
}: {
  kind?: number;
  compact?: boolean;
}) {
  return (
    <div
      className={`phone ${compact ? "phone-small" : ""}`}
      aria-label="Illustrative app preview, not an actual screenshot"
    >
      <div className="phone-camera" />
      <div className="phone-top">
        <span>9:41</span>
        <span>● ▰</span>
      </div>
      <div className="phone-header">
        <img src={asset(c.logo)} alt="" />
        <strong>
          {c.shortName}
          <small>YOUR SERVER SPACE</small>
        </strong>
        <Menu size={16} />
      </div>
      {kind === 1 ? (
        <>
          <div className="phone-title">
            Your command center<span>Server console</span>
          </div>
          <div className="terminal-preview">
            <span>CRAFTLINK / CONSOLE</span>
            <p>› Server output appears here</p>
            <p>› Keep your world in view</p>
            <p>› Send commands in the app</p>
            <b>
              _<i className="cursor" />
            </b>
          </div>
          <div className="phone-row">
            <Terminal size={18} /> Server controls
            <ChevronRight size={15} />
          </div>
        </>
      ) : kind === 2 ? (
        <>
          <div className="phone-title">
            A world of possibilities<span>World management</span>
          </div>
          <div className="voxel-scene small-scene">
            <div className="voxel one" />
            <div className="voxel two" />
            <div className="voxel three" />
          </div>
          <div className="phone-row">
            <Globe2 size={18} /> Your worlds
            <ChevronRight size={15} />
          </div>
          <div className="phone-grid">
            <span>
              <ArrowDownToLine size={19} />
              Import
            </span>
            <span>
              <ArrowUpRight size={19} />
              Export
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="phone-title">
            Build something great.<span>Your next adventure starts here.</span>
          </div>
          <div className="phone-world">
            <div className="voxel-scene">
              <div className="voxel one" />
              <div className="voxel two" />
              <div className="voxel three" />
              <div className="voxel four" />
            </div>
            <div className="world-caption">
              <small>MAKE IT YOURS</small>
              <strong>Your Minecraft world</strong>
            </div>
          </div>
          <div className="phone-grid">
            <span>
              <Server size={19} />
              Servers
            </span>
            <span>
              <Terminal size={19} />
              Console
            </span>
          </div>
          <div className="phone-row">
            <Globe2 size={18} /> Worlds & content
            <ChevronRight size={15} />
          </div>
          <div className="phone-row">
            <Cloud size={18} /> Cloud saves
            <ChevronRight size={15} />
          </div>
        </>
      )}
      <div className="phone-bottom">
        <Server size={18} />
        <Globe2 size={18} />
        <Layers3 size={18} />
        <Users size={18} />
      </div>
      <span className="phone-home" />
    </div>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme || "dark",
  );
  useEffect(() => {
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("hashchange", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", close);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("craftlink-theme", next);
    } catch {
      /* preference still works in memory */
    }
  };
  return (
    <header className="site-header">
      <div className="nav-inner">
        <a className="brand" href="#" aria-label={`${c.name} home`}>
          <img src={asset(c.logo)} alt="" />
          <span>
            {c.shortName}
            <span className="brand-suffix"> SERVERS</span>
          </span>
        </a>
        <nav
          className={`nav-links ${open ? "is-open" : ""}`}
          id="navigation"
          aria-label="Main navigation"
        >
          <a href="#features">Features</a>
          <a href="#screenshots">Preview</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button theme-toggle"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={toggle}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a className="button button-small primary" href="#/download/android">
            Get the beta <ArrowDownToLine size={15} />
          </a>
          <button
            className="icon-button mobile-toggle"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Gallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const screenshots = c.screenshots as Screenshot[];
  useEffect(() => {
    if (selected !== null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [selected]);
  return (
    <section className="section gallery-section" id="screenshots">
      <div className="container">
        <SectionTitle
          eyebrow="A CLOSER LOOK"
          title="Big possibilities. Pocket-sized."
          description={
            screenshots.length
              ? "Explore the app, one screen at a time."
              : "An illustrated look at the tools inside. Actual app screenshots are coming soon."
          }
        />
        <div className="gallery-grid">
          {screenshots.length
            ? screenshots.map((s, i) => (
                <button
                  key={s.src}
                  className="screenshot-button"
                  onClick={() => setSelected(i)}
                  aria-label={`Enlarge ${s.caption}`}
                >
                  <img src={asset(s.src)} alt={s.alt} loading="lazy" />
                  <span>
                    {s.caption}
                    <Plus size={18} />
                  </span>
                </button>
              ))
            : c.previewLabels.map((label, i) => (
                <div className={`preview-card preview-${i}`} key={label}>
                  <span className="preview-index">
                    0{i + 1} / {label}
                  </span>
                  <Phone kind={i} compact />
                  <div className="preview-caption">
                    <span>Illustrative preview</span>
                    <span>Not a screenshot</span>
                  </div>
                </div>
              ))}
        </div>
        <p className="small-text gallery-note">
          {screenshots.length
            ? "Screenshots supplied by the app publisher."
            : "These visual concepts illustrate documented features; the actual app interface may differ."}
        </p>
      </div>
      <dialog
        ref={dialog}
        onCancel={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setSelected(null);
        }}
        className="lightbox"
        aria-label="Application screenshots"
      >
        {selected !== null && screenshots[selected] && (
          <>
            <button
              autoFocus
              className="icon-button close-lightbox"
              aria-label="Close screenshot"
              onClick={() => setSelected(null)}
            >
              <X />
            </button>
            <img
              src={asset(screenshots[selected].src)}
              alt={screenshots[selected].alt}
            />
            <div className="lightbox-controls">
              <button
                className="icon-button"
                aria-label="Previous screenshot"
                onClick={() =>
                  setSelected(
                    (selected - 1 + screenshots.length) % screenshots.length,
                  )
                }
              >
                <ChevronLeft />
              </button>
              <p>{screenshots[selected].caption}</p>
              <button
                className="icon-button"
                aria-label="Next screenshot"
                onClick={() => setSelected((selected + 1) % screenshots.length)}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
function Home() {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <a href="#/download/android" className="beta-pill">
            <span className="status-dot" /> PUBLIC BETA{" "}
            <span className="pill-divider" /> v{c.release.version}
            <ArrowRight size={13} />
          </a>
          <h1>
            {c.tagline
              .split(".")
              .filter(Boolean)
              .map((part, i, parts) => (
                <span
                  key={part}
                  className={
                    i === parts.length - 1 ? "gradient-text" : undefined
                  }
                >
                  {part.trim()}.{i < parts.length - 1 && <br />}
                </span>
              ))}
          </h1>
          <p className="hero-description">{c.description}</p>
          <div className="hero-buttons">
            <a href="#/download/android" className="button primary">
              <Smartphone size={19} />
              Download for Android
              <ArrowDownToLine size={17} />
            </a>
          </div>
          <div className="hero-meta">
            <span>
              <Check size={14} /> Free APK download
            </span>
            <span>
              <ShieldCheck size={14} />
              {c.android.minimumVersion}
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-glow" />
          <div className="floating-note note-top">
            <div className="mini-icon">
              <Terminal size={19} />
            </div>
            <div>
              <strong>Take control.</strong>
              <span>Your console, wherever you go.</span>
            </div>
          </div>
          <div className="hero-phone">
            {c.screenshots.length ? <img className="hero-screenshot" src={asset(c.screenshots[0].src)} alt={c.screenshots[0].alt} width="945" height="2048" fetchPriority="high" /> : <Phone />}
          </div>
          <div className="floating-note note-bottom">
            <div className="mini-icon green">
              <Globe2 size={21} />
            </div>
            <div>
              <strong>A world of your own.</strong>
              <span>Built on Android.</span>
            </div>
            <Sparkles size={17} />
          </div>
          <span className="art-label">ILLUSTRATIVE APP PREVIEW</span>
        </div>
      </section>
      <div className="capability-strip">
        <div className="container">
          <span>BUILT FOR YOUR NEXT WORLD</span>
          <div>
            <Server size={18} />
            Java & Bedrock
          </div>
          <div>
            <Terminal size={18} />
            Server console
          </div>
          <div>
            <Globe2 size={18} />
            World management
          </div>
          <div>
            <Cloud size={18} />
            Cloud saves
          </div>
        </div>
      </div>
      <section id="features" className="section container">
        <SectionTitle
          eyebrow="SMALL DEVICE. BIG IDEAS."
          title="Your server toolkit, reimagined."
          description="Less jumping between tools. More time building something worth exploring."
        />
        <div className="feature-grid">
          {c.features.map((f, i) => {
            const Icon = icons[f.icon as keyof typeof icons] || Server;
            return (
              <article
                className={`feature-card reveal tone-${f.tone}`}
                key={f.title}
                style={
                  { "--delay": `${(i % 3) * 80}ms` } as React.CSSProperties
                }
              >
                <div className="feature-top">
                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>
                  <span className="feature-number">0{i + 1}</span>
                </div>
                <h3>{f.title}</h3>
                <p>{f.description}</p>
                <div className="feature-detail">
                  <span className="tiny-line" />
                  {f.detail}
                </div>
              </article>
            );
          })}
        </div>
        <p className="small-text feature-note">{c.pricingNote}</p>
      </section>
      <section id="about" className="about-section container reveal">
        <div className="about-art">
          <img src={asset(c.logo)} alt={`${c.name} app icon`} loading="lazy" />
          <span>CRAFTED FOR YOUR WORLD</span>
        </div>
        <div>
          <span className="eyebrow">MEET CRAFTLINK</span>
          <h2>
            A little app.
            <br />A whole lot of possibility.
          </h2>
          <p>{c.about}</p>
          <a href="#/download/android" className="text-link">
            Meet your next server <ArrowRight size={17} />
          </a>
        </div>
      </section>
      <Gallery />
      <section className="section container" id="platforms">
        <div className="platform-heading">
          <SectionTitle
            eyebrow="BUILT FOR ANDROID"
            title="Your world goes where you go."
          />
          <p>
            Made for Android.
            <br />
            Download the APK and make it yours.
          </p>
        </div>
        <div className="platform-grid">
          <article className="platform-card android-card reveal">
            <Smartphone className="platform-icon" size={35} />
            <span className="tag">BUILT FOR ANDROID</span>
            <h3>Your server. On the go.</h3>
            <p>
              Download the beta directly and get started on your compatible
              Android device.
            </p>
            <ul>
              <li>
                <Check />
                {c.android.minimumVersion}
              </li>
              <li>
                <Check />
                {c.android.architecture}
              </li>
              <li>
                <Check />
                Direct APK installation
              </li>
            </ul>
            <a href="#/download/android" className="button primary">
              Download for Android <ArrowDownToLine size={18} />
            </a>
          </article>
          <article className="platform-card reveal"><ShieldCheck className="platform-icon" size={35}/><span className="tag">GET STARTED</span><h3>A few taps. A new adventure.</h3><p>Follow the Android installation guide, review the release notes, and keep a backup of your important worlds.</p><ul><li><Check/>Download the official APK</li><li><Check/>Install on your compatible Android device</li><li><Check/>Open CraftLink and create your world</li></ul><a href="#/download/android" className="button secondary">Android installation guide <ArrowRight size={18}/></a></article>
        </div>
      </section>
      <section id="roadmap" className="section roadmap-section">
        <div className="container">
          <SectionTitle
            eyebrow="BUILT IN THE OPEN"
            title="A beta is just the beginning."
            description="Try it. Break it. Tell us what would make it better. Your feedback belongs in the conversation."
          />
          <div className="roadmap-grid">
            {c.roadmap.map((r, i) => (
              <article className="roadmap-item reveal" key={r.title}>
                <div className="roadmap-step">
                  <span>{i === 0 ? <Check size={16} /> : `0${i + 1}`}</span>
                  <small>{r.stage}</small>
                </div>
                <h3>{r.title}</h3>
                <p>{r.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container changelog-section" id="changelog">
        <div>
          <SectionTitle
            eyebrow="THE LATEST"
            title="Small changes. Better adventures."
            description="A transparent record of what changed in the beta."
          />
        </div>
        <div className="release-list">
          {c.changelog.map((r) => (
            <article className="release-entry" key={r.version}>
              <div>
                <span className="version-tag">v{r.version}</span>
                <time dateTime={r.date}>{formatDate(r.date)}</time>
              </div>
              <ul>
                {r.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section className="section container faq-section" id="faq">
        <div>
          <SectionTitle
            eyebrow="GOOD QUESTIONS"
            title="A few things to know."
          />
          <p className="muted">Still have a question?</p>
          <External href={c.contact.supportUrl} className="text-link">
            Talk to the community
          </External>
        </div>
        <div className="faq-list">
          {c.faq.map((f, i) => (
            <details name="faq" key={f.question}>
              <summary>
                <span>
                  <small>0{i + 1}</small>
                  {f.question}
                </span>
                <Plus size={19} />
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section id="contact" className="container contact-section">
        <div className="contact-glow" />
        <span className="eyebrow">YOUR NEXT ADVENTURE STARTS HERE</span>
        <h2>
          Make room for
          <br />
          <span className="gradient-text">your world.</span>
        </h2>
        <p>Join the public beta. Bring your ideas along.</p>
        <div className="hero-buttons">
          <a className="button primary" href="#/download/android">
            Get the free beta <ArrowDownToLine size={18} />
          </a>
          <External
            className="button secondary"
            href={c.contact.issuesUrl || c.contact.supportUrl}
          >
            <MessageCircle size={18} />
            Report a bug
          </External>
        </div>
        <p className="small-text">
          Include your version and device. Never share passwords or tokens.
        </p>
      </section>
    </>
  );
}
function DownloadCenter() {
  const [downloadMessage, setDownloadMessage] = useState("");
  const ready = validApkUrl(c.release.apkUrl);
  return (
    <div className="container download-page">
      <a href="#" className="back-link">
        <ChevronLeft size={16} />
        Back to home
      </a>
      <div className="download-heading">
        <span className="eyebrow">THE DOWNLOAD CENTER</span>
        <h1>
          Your next world
          <br />
          <span className="gradient-text">starts with a download.</span>
        </h1>
        <p>The official Android beta. Everything you need to get started.</p>
      </div>
      <div className="download-layout">
        <section className="download-card">
          <div className="download-app">
            <img src={asset(c.logo)} alt="" />
            <div>
              <span className="tag">PUBLIC BETA</span>
              <h2>{c.name}</h2>
              <p>
                v{c.release.version}
                <CopyButton label="version" value={c.release.version} />
              </p>
            </div>
          </div>
          <div className="android-download-label"><Smartphone size={18}/> Android APK</div>
          <div id="platform-panel">
            <h3>Built for your Android device.</h3>
            <p className="muted">Install the beta directly on a compatible {c.android.minimumVersion} device. This APK includes ARM64 native libraries.</p>
            <dl className="release-metadata">
              <div>
                <dt>Version</dt>
                <dd>
                  {c.release.version}{" "}
                  <span className="metadata-badge">BETA</span>
                </dd>
              </div>
              <div>
                <dt>APK file</dt>
                <dd>{c.release.filename}</dd>
              </div>
              <div>
                <dt>Download size</dt>
                <dd>
                  {formatSize(c.release.sizeBytes)}{" "}
                  <small>
                    ({c.release.sizeBytes.toLocaleString("en-US")} bytes)
                  </small>
                </dd>
              </div>
              <div>
                <dt>Release date</dt>
                <dd>
                  {c.release.publishedAt
                    ? formatDate(c.release.publishedAt)
                    : "Not published to GitHub yet"}
                </dd>
              </div>
              <div>
                <dt>Build date</dt>
                <dd>{formatDate(c.release.buildDate)}</dd>
              </div>
              <div>
                <dt>Requires</dt>
                <dd>
                  {c.android.minimumVersion} · ARM64
                  
                </dd>
              </div>
            </dl>
            {ready ? (
              <a
                className="button primary download-button"
                href={c.release.apkUrl}
                onClick={() =>
                  setDownloadMessage(
                    "Download requested. Check your browser’s Downloads for progress.",
                  )
                }
              >
                <ArrowDownToLine size={20} />
                Download APK · {formatSize(c.release.sizeBytes)}
              </a>
            ) : (
              <div className="release-pending" role="status">
                <Cloud size={21} />
                <div>
                  <strong>Release download coming soon</strong>
                  <p>
                    The APK has not been published to GitHub Releases yet. Check
                    back here for the official download.
                  </p>
                </div>
              </div>
            )}
            <p className="download-status" role="status">
              {downloadMessage ||
                "Free APK download. Optional paid features inside the app."}
            </p>
            <p className="small-text">
              GitHub handles the file transfer. This page cannot measure
              cross-origin download progress or confirm completion.
            </p>
            {c.release.sha256 && (
              <div className="checksum">
                <div>
                  <span>
                    <ShieldCheck size={15} />
                    SHA-256 CHECKSUM
                  </span>
                  <CopyButton label="checksum" value={c.release.sha256} />
                </div>
                <code tabIndex={0}>{c.release.sha256}</code>
              </div>
            )}
            {c.release.releaseUrl && (
              <External href={c.release.releaseUrl} className="text-link">
                View release on GitHub
              </External>
            )}
          </div>
        </section>
        <aside className="installation-guide">
          <span className="eyebrow">SET UP & GET GOING</span>
          <h2>Install on Android</h2>
          <ol className="steps">
            {c.android.steps.map((step, i) => (
              <li key={step}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <div className="requirements">
            <h3>
              <HardDrive size={18} />
              Before you start
            </h3>
            <ul>
              {c.android.requirements.map(
                (r) => (
                  <li key={r}>{r}</li>
                ),
              )}
            </ul>
          </div>
        </aside>
      </div>
      <div className="download-notes">
        <section>
          <h2>
            <Sparkles size={20} />
            What’s new in {c.release.version}
          </h2>
          <ul>
            {c.release.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>
            <ShieldCheck size={20} />
            Beta notes & known issues
          </h2>
          <ul>
            {c.release.knownIssues.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      </div>
      <section className="support-strip">
        <MessageCircle />
        <div>
          <h3>Something not quite right?</h3>
          <p>Tell us your app version, device, and steps to reproduce.</p>
        </div>
        <External
          className="button secondary"
          href={c.contact.issuesUrl || c.contact.supportUrl}
        >
          Report a bug
        </External>
      </section>
    </div>
  );
}
function Footer() {
  return (
    <footer className="site-footer" id="privacy">
      <div className="container">
        <div className="footer-top">
          <div>
            <a className="brand" href="#">
              <img src={asset(c.logo)} alt="" />
              {c.name}
            </a>
            <p>{c.tagline}</p>
          </div>
          <div className="footer-links">
            <a href="#/download/android">Download</a>
            <a href="#changelog">Changelog</a>
            <External href={c.privacy.appPolicyUrl}>App privacy</External>
            <External href={c.privacy.deletionUrl}>Delete account</External>
            <External href={c.contact.supportUrl}>Community</External>
          </div>
        </div>
        <details className="website-privacy">
          <summary>
            Website privacy <ChevronDown size={14} />
          </summary>
          <p>
            {c.privacy.websiteNotice}{" "}
            <External href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
              GitHub privacy statement
            </External>
          </p>
        </details>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {c.name}
          </span>
          <p>{c.disclaimer}</p>
          <span className="footer-status">
            <span className="status-dot" />
            PUBLIC BETA
          </span>
        </div>
      </div>
    </footer>
  );
}
function NotFound() {
  return (
    <section className="container not-found">
      <span className="eyebrow">404 / OFF THE MAP</span>
      <h1>
        This chunk
        <br />
        hasn’t loaded.
      </h1>
      <p>
        The page you’re looking for doesn’t exist. Let’s get you back to your
        world.
      </p>
      <a href="#" className="button primary">
        Back to home <ArrowRight size={18} />
      </a>
    </section>
  );
}
export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const download = hash.startsWith("#/download");
  const unknown =
    hash.startsWith("#/") &&
    !["#/download/android", "#/download"].includes(hash);
  useEffect(() => {
    document.title = `${unknown ? "Page not found" : download ? "Download the beta" : "Your world. Your server."} — ${c.name}`;
    const timer = window.setTimeout(() => {
      if (hash && !hash.startsWith("#/"))
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    }, 20);
    return () => clearTimeout(timer);
  }, [hash, download, unknown]);
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      el.classList.add("will-reveal");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [download, unknown]);
  return (
    <>
      <a
        href="#main"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
          document.getElementById("main")?.scrollIntoView();
        }}
      >
        Skip to content
      </a>
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="page-enter"
        key={download ? "download" : unknown ? "404" : "home"}
      >
        {unknown ? (
          <NotFound />
        ) : download ? (
          <DownloadCenter />
        ) : (
          <Home />
        )}
      </main>
      <Footer />
    </>
  );
}
