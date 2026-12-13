import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Inventario informático",
    short_name: "Inventario",
    description: "Portal privado para inventariar ordenadores, componentes y periféricos",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#ece9d8",
    theme_color: "#245edc",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}