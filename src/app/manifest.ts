import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "莓莓心晴｜心情日记",
    short_name: "莓莓心晴",
    description: "把每一种心情轻轻放好。",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf5",
    theme_color: "#fb738c",
    icons: [
      { src: "/app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}

