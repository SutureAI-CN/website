import React, { useEffect, useState } from "react";
import { apiClient } from "../api/client.js";
import PageShell from "../layout/PageShell.jsx";
import { resolveHomepageSections } from "../sections/registry.js";

export default function HomePage() {
  const [site, setSite] = useState(null);
  const [widgets, setWidgets] = useState([]);
  const [widgetsState, setWidgetsState] = useState("loading");

  useEffect(() => {
    let active = true;

    apiClient
      .getSite()
      .then((data) => {
        if (active) setSite(data);
      })
      .catch(() => {
        // Fallback strings from i18n keep the shell readable if backend is unavailable
      });

    apiClient
      .getWidgets("showcase")
      .then((data) => {
        if (!active) return;
        setWidgets(data?.items || []);
        setWidgetsState("ready");
      })
      .catch(() => {
        if (active) setWidgetsState("error");
      });

    return () => {
      active = false;
    };
  }, []);

  const sections = resolveHomepageSections(site);
  const sectionCtx = { site, widgets, widgetsState };

  return (
    <PageShell site={site}>
      <div className="space-y-12 sm:space-y-16">
        {sections.map(({ key, component: SectionComponent, mapProps }) => (
          <SectionComponent key={key} {...mapProps(sectionCtx)} />
        ))}
      </div>
    </PageShell>
  );
}
