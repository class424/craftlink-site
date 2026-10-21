import { describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  within,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { config, validApkUrl } from "./config";
function route(hash: string) {
  window.history.replaceState({}, "", "/" + hash);
  render(<App />);
}
describe("CraftLink public site", () => {
  it("provides Android downloads only", () => {
    route("");
    expect(
      screen.getAllByRole("link", { name: /Download for Android/ })[0],
    ).toHaveAttribute("href", "#/download/android");
    expect(
      screen.queryByRole("link", { name: /Windows|emulator/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(config.pricingNote)).toBeVisible();
  });
  it("never produces an APK link when no real release is configured", () => {
    const old = config.release.apkUrl;
    config.release.apkUrl = "";
    route("#/download/android");
    expect(screen.getByText("Release download coming soon")).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /Download APK/ }),
    ).not.toBeInTheDocument();
    config.release.apkUrl = old;
  });
  it("uses the configured APK and honest transfer feedback", async () => {
    const old = config.release.apkUrl;
    config.release.apkUrl =
      "https://github.com/test/app/releases/download/v3.67/CraftLink.apk";
    route("#/download/android");
    const a = screen.getByRole("link", { name: /Download APK/ });
    expect(a).toHaveAttribute("href", config.release.apkUrl);
    a.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(a);
    expect(screen.getByText(/Download requested/)).toBeVisible();
    config.release.apkUrl = old;
  });
  it("shows Android instructions without platform tabs", () => {route("#/download/android"); expect(screen.getByRole("heading", {name:"Install on Android"})).toBeVisible(); expect(screen.queryByRole("tablist")).not.toBeInTheDocument(); expect(document.body.textContent).not.toMatch(/windows|emulator/i);});
  it("copies the actual version and checksum", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    route("#/download/android");
    fireEvent.click(screen.getByRole("button", { name: "Copy version" }));
    await screen.findByText("version copied");
    expect(writeText).toHaveBeenCalledWith(config.release.version);
    fireEvent.click(screen.getByRole("button", { name: "Copy checksum" }));
    await screen.findByText("checksum copied");
    expect(writeText).toHaveBeenCalledWith(config.release.sha256);
  });
  it("reports clipboard denial without pretending to copy", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    route("#/download/android");
    fireEvent.click(screen.getByRole("button", { name: "Copy version" }));
    expect(await screen.findByText(/Copy unavailable/)).toBeVisible();
  });
  it("switches theme and opens and closes mobile navigation", async () => {
    const user = userEvent.setup();
    route("");
    await user.click(
      screen.getByRole("button", { name: "Switch to light mode" }),
    );
    expect(document.documentElement.dataset.theme).toBe("light");
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(
      screen.getByRole("button", { name: "Close navigation" }),
    ).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("button", { name: "Open navigation" }),
    ).toHaveAttribute("aria-expanded", "false");
  });
  it("opens FAQ content", async () => {
    const user = userEvent.setup();
    route("");
    const summary = screen.getByText(config.faq[0].question);
    await user.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
  });
  it("shows a custom missing-page view for unknown routes", () => {
    route("#/missing");
    expect(screen.getByText("404 / OFF THE MAP")).toBeVisible();
  });
  it("handles real screenshots with a keyboard-closeable gallery", async () => {
    const user = userEvent.setup();
    const old = config.screenshots;
    Object.assign(config, {
      screenshots: [
        {
          src: "images/app-icon.png",
          alt: "Test screenshot",
          caption: "Example capture",
        },
      ],
    });
    route("");
    await user.click(
      screen.getByRole("button", { name: "Enlarge Example capture" }),
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByAltText("Test screenshot")).toBeVisible();
    fireEvent(dialog, new Event("cancel"));
    expect(dialog).not.toHaveAttribute("open");
    Object.assign(config, { screenshots: old });
  });
});
describe("Release URL validation", () => {
  it("accepts GitHub release APK assets only", () => {
    expect(
      validApkUrl(
        "https://github.com/owner/repo/releases/download/v1/CraftLink%20Servers.apk",
      ),
    ).toBe(true);
    for (const url of [
      "",
      "#",
      "javascript:alert(1)",
      "https://example.com/app.apk",
      "https://github.com/owner/repo",
      "https://github.com.evil.test/a/b/releases/download/v1/app.apk",
    ])
      expect(validApkUrl(url)).toBe(false);
  });
});
