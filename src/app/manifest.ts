import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AlgoQuest",
    short_name: "AlgoQuest",
    description: "Your 60-day DSA placement sprint: roadmap, XP, streaks, revision and focus timer.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a1633",
    theme_color: "#0a1633",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
