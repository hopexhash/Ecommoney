import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BAGDATLI",
    short_name: "BAGDATLI",
    description: "A legacy of elegance.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F2EB",
    theme_color: "#F5F2EB",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
