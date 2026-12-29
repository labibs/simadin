import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SIMADIN — Sistem Informasi Akademik Madrasah Diniyah",
    short_name: "SIMADIN",
    description: "Ruang kerja akademik Madrasah Diniyah.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8f5",
    theme_color: "#247653",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
