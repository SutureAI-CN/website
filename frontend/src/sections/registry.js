import HeroSection from "./HeroSection.jsx";
import PillarsSection from "./PillarsSection.jsx";
import ShowcaseSection from "./ShowcaseSection.jsx";
import WorkflowSection from "./WorkflowSection.jsx";

/**
 * Declarative homepage section registry.
 * Add new sections here (and optionally reorder via `site.sectionOrder`)
 * without editing HomePage layout logic.
 */
export const SECTION_REGISTRY = {
  hero: {
    component: HeroSection,
    mapProps: ({ site }) => ({ site }),
  },
  pillars: {
    component: PillarsSection,
    mapProps: ({ site }) => ({
      heading: site?.pillarsHeading,
      pillars: site?.pillars || [],
    }),
  },
  showcase: {
    component: ShowcaseSection,
    mapProps: ({ site, widgets, widgetsState }) => ({
      heading: site?.showcaseHeading,
      widgets,
      state: widgetsState,
    }),
  },
  workflow: {
    component: WorkflowSection,
    mapProps: ({ site }) => ({
      heading: site?.workflowHeading,
      steps: site?.workflow || [],
    }),
  },
};

export const DEFAULT_SECTION_ORDER = ["hero", "pillars", "showcase", "workflow"];

export function listRegisteredSections() {
  return Object.keys(SECTION_REGISTRY);
}

export function resolveHomepageSections(site) {
  const requested =
    Array.isArray(site?.sectionOrder) && site.sectionOrder.length > 0
      ? site.sectionOrder
      : DEFAULT_SECTION_ORDER;

  const seen = new Set();
  const resolved = [];
  for (const rawKey of requested) {
    if (typeof rawKey !== "string") continue;
    const key = rawKey.trim().toLowerCase();
    if (!key || seen.has(key) || !(key in SECTION_REGISTRY)) continue;
    seen.add(key);
    resolved.push({ key, ...SECTION_REGISTRY[key] });
  }
  return resolved.length > 0
    ? resolved
    : DEFAULT_SECTION_ORDER.map((key) => ({ key, ...SECTION_REGISTRY[key] }));
}
