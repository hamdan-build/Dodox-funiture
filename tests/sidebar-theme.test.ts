import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");
const globalsCss = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
const adminShellTsx = fs.readFileSync(
  path.join(ROOT, "components/admin/admin-shell.tsx"),
  "utf8",
);

function extractBlock(css: string, header: string): string {
  const start = css.indexOf(header);
  if (start === -1) return "";
  const openBrace = css.indexOf("{", start);
  let depth = 0;
  for (let i = openBrace; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(openBrace + 1, i);
    }
  }
  return "";
}

function getVar(block: string, varName: string): string | null {
  const re = new RegExp(`${varName}\\s*:\\s*([^;]+);`, "i");
  const match = block.match(re);
  return match ? match[1].trim().toLowerCase() : null;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((idx) => {
    const v = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("Admin Sidebar — Light, Dark & System Theme Architecture & Accessibility", () => {
  it("defines complete semantic sidebar tokens for Light (:root), Dark (html.dark), and Tailwind @theme inline", () => {
    const lightBlock = extractBlock(globalsCss, ":root");
    const darkBlock = extractBlock(globalsCss, "html.dark");
    const themeInlineBlock = extractBlock(globalsCss, "@theme inline");

    // Light mode must use Xirel parchment/ivory surfaces, dark timber ink text, oak accents & warm dividers
    // (ivory reconciled to brand #f3efe5, ink to brand timber #292820 — see DESIGN.md)
    expect(getVar(lightBlock, "--surface-sidebar")).toBe("#fbf8f1");
    expect(getVar(lightBlock, "--surface-sidebar-footer")).toBe("#f3efe5");
    expect(getVar(lightBlock, "--surface-sidebar-hover")).toBe("#efe6d5");
    expect(getVar(lightBlock, "--surface-sidebar-active")).toBe("#f1e4d3");
    expect(getVar(lightBlock, "--fg-sidebar")).toBe("#292820");
    expect(getVar(lightBlock, "--fg-sidebar-secondary")).toBe("#4c443a");
    expect(getVar(lightBlock, "--fg-sidebar-muted")).toBe("#6e5539");
    expect(getVar(lightBlock, "--fg-sidebar-icon")).toBe("#6e5539");
    expect(getVar(lightBlock, "--border-sidebar")).toBe("#ded2be");

    // Dark mode must preserve exact charcoal palette (#1D1A16, #F4EEE4, #C9BDAB, #A99B87, #C49A68, #514638)
    expect(getVar(darkBlock, "--surface-sidebar")).toBe("#1d1a16");
    expect(getVar(darkBlock, "--fg-sidebar")).toBe("#f4eee4");
    expect(getVar(darkBlock, "--fg-sidebar-secondary")).toBe("#c9bdab");
    expect(getVar(darkBlock, "--fg-sidebar-muted")).toBe("#a99b87");
    expect(getVar(darkBlock, "--accent-sidebar")).toBe("#c49a68");
    expect(getVar(darkBlock, "--border-sidebar")).toBe("#514638");

    // Every Tailwind v4 utility referenced by AdminShell must be registered in @theme inline
    const requiredThemeMappings = [
      "--color-bg-sidebar: var(--surface-sidebar)",
      "--color-bg-sidebar-footer: var(--surface-sidebar-footer)",
      "--color-bg-sidebar-hover: var(--surface-sidebar-hover)",
      "--color-bg-sidebar-active: var(--surface-sidebar-active)",
      "--color-fg-sidebar: var(--fg-sidebar)",
      "--color-fg-sidebar-secondary: var(--fg-sidebar-secondary)",
      "--color-fg-sidebar-muted: var(--fg-sidebar-muted)",
      "--color-fg-sidebar-icon: var(--fg-sidebar-icon)",
      "--color-sidebar-accent: var(--accent-sidebar)",
      "--color-border-sidebar: var(--border-sidebar)",
    ];
    for (const mapping of requiredThemeMappings) {
      expect(themeInlineBlock).toContain(mapping);
    }
  });

  it("exceeds WCAG 2.2 AA contrast ratios across all Light and Dark sidebar states", () => {
    const lightBlock = extractBlock(globalsCss, ":root");
    const darkBlock = extractBlock(globalsCss, "html.dark");

    const lightBg = getVar(lightBlock, "--surface-sidebar")!;
    const lightFooterBg = getVar(lightBlock, "--surface-sidebar-footer")!;
    const lightHoverBg = getVar(lightBlock, "--surface-sidebar-hover")!;
    const lightActiveBg = getVar(lightBlock, "--surface-sidebar-active")!;

    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar")!, lightBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar-secondary")!, lightBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar-muted")!, lightBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar-icon")!, lightBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar")!, lightActiveBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(lightBlock, "--accent-sidebar")!, lightActiveBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar")!, lightHoverBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(lightBlock, "--fg-sidebar")!, lightFooterBg)).toBeGreaterThanOrEqual(7);

    const darkBg = getVar(darkBlock, "--surface-sidebar")!;
    const darkActiveBg = getVar(darkBlock, "--surface-sidebar-active")!;
    expect(contrastRatio(getVar(darkBlock, "--fg-sidebar")!, darkBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(darkBlock, "--fg-sidebar-secondary")!, darkBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(darkBlock, "--fg-sidebar-muted")!, darkBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(getVar(darkBlock, "--fg-sidebar")!, darkActiveBg)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(getVar(darkBlock, "--accent-sidebar")!, darkActiveBg)).toBeGreaterThanOrEqual(4.5);
  });

  it("uses only semantic sidebar tokens in AdminShell with zero hardcoded colors and preserves mobile drawer behavior", () => {
    const startIdx = adminShellTsx.indexOf("const renderSidebarContent");
    const endIdx = adminShellTsx.indexOf("<header className=");
    const sidebarSlice = adminShellTsx.slice(startIdx, endIdx);

    // Must not contain hardcoded hex colors or dark-only cream/espresso/white/black classes
    expect(sidebarSlice).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(sidebarSlice).not.toMatch(/\b(text-cream|bg-cream|border-cream|outline-cream|bg-espresso|bg-black|text-white)\b/);

    // Must use semantic sidebar classes
    expect(sidebarSlice).toContain("bg-bg-sidebar");
    expect(sidebarSlice).toContain("bg-bg-sidebar-footer");
    expect(sidebarSlice).toContain("bg-bg-sidebar-active");
    expect(sidebarSlice).toContain("hover:bg-bg-sidebar-hover");
    expect(sidebarSlice).toContain("text-fg-sidebar");
    expect(sidebarSlice).toContain("text-fg-sidebar-secondary");
    expect(sidebarSlice).toContain("text-fg-sidebar-muted");
    expect(sidebarSlice).toContain("text-fg-sidebar-icon");
    expect(sidebarSlice).toContain("text-sidebar-accent");
    expect(sidebarSlice).toContain("border-border-sidebar");

    // Must preserve Escape close, body scroll lock + restoration, click-outside close, scrollable nav, and 82vw drawer width
    expect(adminShellTsx).toContain('event.key === "Escape"');
    expect(adminShellTsx).toContain('document.body.style.overflow = "hidden"');
    expect(adminShellTsx).toContain("document.body.style.overflow = previousOverflow");
    expect(adminShellTsx).toContain("overflow-y-auto overscroll-contain");
    expect(adminShellTsx).toContain("w-[82vw] max-w-[320px]");
  });
});
