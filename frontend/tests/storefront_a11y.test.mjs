import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { isPublicUrl } from "../src/api/client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_ROOT = path.resolve(__dirname, "..");
const SRC_ROOT = path.join(FRONTEND_ROOT, "src");

const nodeModulesDir = process.env.FRONTEND_NODE_MODULES
  ? path.resolve(process.env.FRONTEND_NODE_MODULES)
  : path.join(FRONTEND_ROOT, "node_modules");
const req = createRequire(path.join(nodeModulesDir, "_resolver.js"));

const esbuild = req("esbuild");
const React = req("react");
const { renderToStaticMarkup } = req("react-dom/server");

function loadFrontendModules() {
  const entrySource = `
    export { I18nProvider, useI18n } from "./i18n/index.jsx";
    export { ScoreRing } from "./components/Icons.jsx";
    export { default as PageShell } from "./layout/PageShell.jsx";
    export { default as ShowcaseSection } from "./sections/ShowcaseSection.jsx";
    export { default as ServiceStatusWidget } from "./widgets/ServiceStatusWidget.jsx";
    export { default as ReportPreviewWidget } from "./widgets/ReportPreviewWidget.jsx";
    export { listRegisteredWidgets } from "./widgets/registry.js";
    export {
      DEFAULT_SECTION_ORDER,
      resolveHomepageSections,
    } from "./sections/registry.js";
  `;
  const result = esbuild.buildSync({
    stdin: {
      contents: entrySource,
      resolveDir: SRC_ROOT,
      loader: "jsx",
    },
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    jsx: "transform",
    nodePaths: [nodeModulesDir],
    external: ["react", "react-dom", "react-dom/server"],
  });
  const mod = { exports: {} };
  const fn = new Function("require", "exports", "module", result.outputFiles[0].text);
  fn(req, mod.exports, mod);
  return mod.exports;
}

const {
  I18nProvider,
  ScoreRing,
  PageShell,
  ShowcaseSection,
  ServiceStatusWidget,
  ReportPreviewWidget,
  listRegisteredWidgets,
  DEFAULT_SECTION_ORDER,
  resolveHomepageSections,
} = loadFrontendModules();

describe("isPublicUrl", () => {
  it("accepts public http/https URLs and rejects unsafe or placeholder URLs", () => {
    assert.equal(isPublicUrl("https://app.sutureai.org"), true);
    assert.equal(isPublicUrl("  http://sutureai.org/login  "), true);
    assert.equal(isPublicUrl(""), false);
    assert.equal(isPublicUrl("   "), false);
    assert.equal(isPublicUrl(null), false);
    assert.equal(isPublicUrl(123), false);
    assert.equal(isPublicUrl("javascript:alert(1)"), false);
    assert.equal(isPublicUrl("data:text/html,hi"), false);
    assert.equal(isPublicUrl("ftp://files.sutureai.org"), false);
    assert.equal(isPublicUrl("https://example.com/platform"), false);
    assert.equal(isPublicUrl("https://demo.example/app"), false);
    assert.equal(isPublicUrl("not-a-url"), false);
  });
});

describe("ScoreRing numerical safety", () => {
  it("clamps scores and never emits NaN or Infinity on invalid inputs", () => {
    const cases = [
      { score: 74, max: 100, expectedLabel: "74 / 100" },
      { score: 150, max: 100, expectedLabel: "100 / 100" },
      { score: -12, max: 100, expectedLabel: "0 / 100" },
      { score: Number.NaN, max: 100, expectedLabel: "0 / 100" },
      { score: Number.POSITIVE_INFINITY, max: 100, expectedLabel: "0 / 100" },
      { score: 50, max: 0, expectedLabel: "50 / 100" },
      { score: 50, max: -20, expectedLabel: "50 / 100" },
      { score: 50, max: Number.NaN, expectedLabel: "50 / 100" },
    ];

    for (const c of cases) {
      const html = renderToStaticMarkup(
        React.createElement(ScoreRing, { score: c.score, max: c.max })
      );
      assert.ok(
        html.includes(`aria-label="${c.expectedLabel}"`),
        `expected aria-label ${c.expectedLabel} in ${html}`
      );
      assert.ok(!html.includes("NaN"), `unexpected NaN in SVG markup: ${html}`);
      assert.ok(!html.includes("Infinity"), `unexpected Infinity in SVG markup: ${html}`);
    }
  });
});

describe("Storefront ARIA semantics (SSR contract)", () => {
  it("PageShell exposes language aria-pressed, mobile aria-controls, and filters placeholder URLs", () => {
    const site = {
      brand: { name: "SutureAI" },
      platformUrl: "https://example.com",
      nav: [{ id: "pillars", href: "#pillars", label: { en: "Pillars", zh: "核心价值" } }],
      footer: { note: { en: "Footer", zh: "页脚" } },
    };

    const htmlEn = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "en" },
        React.createElement(PageShell, { site }, React.createElement("div", null, "Body"))
      )
    );

    assert.match(htmlEn, /aria-pressed="false"[^>]*>中文<\/button>/);
    assert.match(htmlEn, /aria-pressed="true"[^>]*>EN<\/button>/);
    assert.match(htmlEn, /aria-expanded="false"/);
    assert.match(htmlEn, /aria-controls="[^"]+-mobile-nav"/);
    assert.ok(htmlEn.includes(">Pillars<"), "expected English nav label");
    assert.ok(!htmlEn.includes("https://example.com"), "placeholder URL must not render");

    const htmlZh = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "zh" },
        React.createElement(PageShell, { site }, React.createElement("div", null, "Body"))
      )
    );

    assert.match(htmlZh, /aria-pressed="true"[^>]*>中文<\/button>/);
    assert.match(htmlZh, /aria-pressed="false"[^>]*>EN<\/button>/);
    assert.ok(htmlZh.includes(">核心价值<"), "expected Chinese nav label");
  });

  it("ShowcaseSection exposes status and alert roles for loading and error states", () => {
    const loadingHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "en" },
        React.createElement(ShowcaseSection, { state: "loading", widgets: [] })
      )
    );
    assert.match(loadingHtml, /role="status"/);
    assert.match(loadingHtml, /aria-live="polite"/);

    const errorHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "en" },
        React.createElement(ShowcaseSection, { state: "error", widgets: [] })
      )
    );
    assert.match(errorHtml, /role="alert"/);
  });

  it("ServiceStatusWidget and ReportPreviewWidget expose initial loading accessibility states", () => {
    const statusHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "en" },
        React.createElement(ServiceStatusWidget, { descriptor: {} })
      )
    );
    assert.match(statusHtml, /aria-busy="true"/);
    assert.match(statusHtml, /aria-hidden="true"/);

    const reportHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLang: "en" },
        React.createElement(ReportPreviewWidget)
      )
    );
    assert.match(reportHtml, /role="status"/);
    assert.match(reportHtml, /aria-live="polite"/);
  });

  it("Section and widget registries expose deterministic defaults and safe ordering", () => {
    assert.deepEqual(listRegisteredWidgets(), ["report-preview", "status-ping"]);
    assert.deepEqual(
      resolveHomepageSections(null).map((s) => s.key),
      DEFAULT_SECTION_ORDER
    );
    assert.deepEqual(
      resolveHomepageSections({ sectionOrder: ["workflow", "unknown", "hero", "hero"] }).map(
        (s) => s.key
      ),
      ["workflow", "hero"]
    );
  });
});
