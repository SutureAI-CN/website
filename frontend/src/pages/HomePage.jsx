import React, { useEffect, useState } from "react";
import { apiClient } from "../api/client.js";
import PageShell from "../layout/PageShell.jsx";
import HeroSection from "../sections/HeroSection.jsx";
import PillarsSection from "../sections/PillarsSection.jsx";
import ShowcaseSection from "../sections/ShowcaseSection.jsx";
import WorkflowSection from "../sections/WorkflowSection.jsx";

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

  return (
    <PageShell site={site}>
      <div className="space-y-12 sm:space-y-16">
        <HeroSection site={site} />
        <PillarsSection
          heading={site?.pillarsHeading}
          pillars={site?.pillars || []}
        />
        <ShowcaseSection
          heading={site?.showcaseHeading}
          widgets={widgets}
          state={widgetsState}
        />
        <WorkflowSection
          heading={site?.workflowHeading}
          steps={site?.workflow || []}
        />
      </div>
    </PageShell>
  );
}
