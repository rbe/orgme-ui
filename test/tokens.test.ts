// id: ADR-0001
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Checks on src/styles. The contrast part is taken from OrgMe
// test/themeTokens.test.ts (ADR-0026 decision 3): a text pair below 4.5:1
// fails.

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STYLES = join(ROOT, "src/styles");

function read(file: string): string {
  return readFileSync(join(STYLES, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
}

/** The declarations of the first block that opens with `selector {`. */
function block(css: string, selector: string): Map<string, string> {
  const open = css.indexOf(`${selector} {`);
  if (open < 0) throw new Error(`tokens.css has no ${selector} block`);
  const body = css.slice(css.indexOf("{", open) + 1, css.indexOf("}", open));
  return new Map([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

function themes() {
  const css = read("tokens.css");
  const light = block(css, ":root");
  const darkManual = block(css, ':root[data-theme="dark"]');
  const darkSystem = block(css, ':root:not([data-theme="light"])');
  return { light, dark: new Map([...light, ...darkManual]), darkManual, darkSystem };
}

type Rgb = number[];

function rgb(value: string | undefined): Rgb {
  const hex = /^#([0-9a-f]{6})$/i.exec(value ?? "");
  if (!hex) throw new Error(`not a #rrggbb colour: ${value}`);
  return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
}

// WCAG 2 relative luminance and contrast ratio.
function luminance(c: Rgb): number {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Each pair is [text, ground] as components.css and base.css use it.
const TEXT_PAIRS: Array<[string, string]> = [
  ["--fg", "--bg"],
  ["--fg", "--surface"],
  ["--muted", "--bg"],
  ["--muted", "--surface"],
  ["--accent", "--bg"],
  ["--accent", "--surface"],
  ["--accent", "--accent-soft"],
  ["--fg", "--accent-soft"],
  ["--surface", "--accent"],
  ["--bg", "--fg"],
  ["--fg", "--side-s-soft"],
  ["--ok", "--ok-soft"],
  ["--warn", "--warn-soft"],
  ["--bad", "--bad-soft"],
  ["--bad", "--surface"],
  ["--ok", "--surface"],
  ["--warn", "--surface"],
  ["--fg", "--bad-soft"],
  ["--mark-fg", "--mark"],
  ["--side-a", "--surface"],
  ["--side-b", "--surface"],
  ["--side-i", "--surface"],
  ["--side-s", "--surface"],
  ["--side-a", "--side-a-soft"],
  ["--side-b", "--side-b-soft"],
  ["--side-i", "--side-i-soft"],
  ["--side-s", "--side-s-soft"],
];

describe("tokens", () => {
  it("reads at 4.5:1 or more for each text pair, in light and dark", () => {
    const below: string[] = [];
    for (const [theme, tokens] of Object.entries({ light: themes().light, dark: themes().dark })) {
      for (const [text, ground] of TEXT_PAIRS) {
        const ratio = contrast(rgb(tokens.get(text)), rgb(tokens.get(ground)));
        if (ratio < 4.5) below.push(`${theme} ${text} on ${ground} ${ratio.toFixed(2)}:1`);
      }
    }
    expect(TEXT_PAIRS.length).toBeGreaterThan(20);
    expect(below).toEqual([]);
  });

  it("keeps the dark block of the system setting equal to the manual dark block", () => {
    const { darkManual, darkSystem } = themes();
    expect(darkManual.size).toBeGreaterThan(20);
    expect([...darkSystem]).toEqual([...darkManual]);
  });

  it("defines every variable that a style sheet or a component reads through var()", () => {
    const defined = themes().light;
    const local = new Set(["--c", "--csoft"]);
    const sources = [
      ...readdirSync(STYLES).map((f) => join(STYLES, f)),
      ...readdirSync(join(ROOT, "src/components")).map((f) => join(ROOT, "src/components", f)),
      join(ROOT, "demo/DemoPage.tsx"),
    ];
    const missing: string[] = [];
    for (const file of sources) {
      for (const m of readFileSync(file, "utf8").matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (!defined.has(m[1]) && !local.has(m[1])) missing.push(`${file} ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("style sheets", () => {
  it("load no file from another host (ADR-0026 decision 4)", () => {
    const remote: string[] = [];
    for (const file of readdirSync(STYLES)) {
      for (const m of read(file).matchAll(/(?:url\(|@import)\s*["']?([^"')\s;]+)/g)) {
        if (/^(https?:)?\/\//.test(m[1])) remote.push(`${file} ${m[1]}`);
      }
    }
    expect(remote).toEqual([]);
  });

  it("point every font url at a file of the package", () => {
    const urls = [...read("fonts.css").matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
    expect(urls.length).toBe(12);
    const fonts = new Set(readdirSync(join(ROOT, "src/fonts")));
    expect(urls.filter((u) => !fonts.has(u.replace("../fonts/", "")))).toEqual([]);
  });

  it("use only the phone (700px) and tablet (900px) breakpoints", () => {
    const widths = new Set<string>();
    for (const file of readdirSync(STYLES)) {
      for (const m of read(file).matchAll(/@media[^{]*\((?:max|min)-width:\s*([\d.]+px)\)/g)) {
        widths.add(m[1]);
      }
    }
    expect([...widths].sort()).toEqual(["700px", "900px"]);
  });
});
