import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inventario informático",
  description: "Portal privado para inventariar ordenadores, componentes y periféricos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}