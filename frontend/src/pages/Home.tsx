import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import FeaturedProjects from "../components/FeaturedProjects";
import AboutSection from "../components/AboutSection";
import ContactSection from "../components/ContactSection";

import { fetchSiteSettings } from "../services/settingsApi";
import type { SiteSettings } from "../services/settingsApi";
import { getInitialSettings } from "../services/contentCache";

import { useScroll } from "../contexts/ScrollContext";

export default function Home() {
  const { updateScroll } = useScroll();
  // Render instantly from the last known content (localStorage) or the
  // snapshot bundled with the build; refresh from the API in the background.
  const [settings, setSettings] = useState<SiteSettings>(getInitialSettings);

  useEffect(() => {
    let mounted = true;

    fetchSiteSettings()
      .then((data) => {
        if (mounted && data?.hero && data.about && data.contact) setSettings(data);
      })
      .catch((err) => {
        console.warn("Using cached site settings; API unavailable:", err?.message);
      })
      .finally(() => {
        if (!mounted) return;
        // Force locomotive to recalc after content changes
        setTimeout(updateScroll, 100);
        setTimeout(updateScroll, 300);
        setTimeout(updateScroll, 600);
      });

    return () => {
      mounted = false;
    };
  }, [updateScroll]);

  return (
    <>
      <Hero hero={settings.hero} />
      <FeaturedProjects />
      <AboutSection about={settings.about} resumeUrl={settings.hero?.resumeUrl} />
      <ContactSection contact={settings.contact} />
    </>
  );
}
