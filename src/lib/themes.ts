import water from "@/assets/theme-water.jpg.asset.json";
import agri from "@/assets/theme-agri.jpg.asset.json";
import education from "@/assets/theme-education.jpg.asset.json";
import health from "@/assets/theme-health.jpg.asset.json";
import women from "@/assets/theme-women.jpg.asset.json";
import tribal from "@/assets/theme-tribal.jpg.asset.json";

const IMAGES: Record<string, { url: string; alt: string }> = {
  water: { url: water.url, alt: "Stone check dam holding water beside farmland" },
  agri: { url: agri.url, alt: "Rows of banana plants with drip irrigation lines" },
  education: { url: education.url, alt: "Empty village classroom with benches and tablets" },
  health: { url: health.url, alt: "Health screening table set up under a canopy" },
  women: { url: women.url, alt: "Hands guiding fabric through a sewing machine" },
  tribal: { url: tribal.url, alt: "Hamlet at the foot of misty forested hills" },
};

export function themeImage(themeId: string) {
  return IMAGES[themeId] ?? { url: water.url, alt: "Project site" };
}
