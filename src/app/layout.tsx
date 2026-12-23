import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nomadia Travel · Mesa de soporte",
  description: "Mesa de soporte con clasificación automática de tickets.",
};

// RNF-12: interfaz en español.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-app font-sans text-fg">
        {children}
      </body>
    </html>
  );
}
