import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://anuja-jayasinghe.github.io/media-catalog/"),
  title: {
    default: "MTGL archive demo — Movies, TV, and games you remember",
    template: "%s | MTGL",
  },
  description: "A static demonstration of MTGL, a retired personal catalog. Fictional sample data; nothing is stored on a server.",
  applicationName: "MTGL",
  openGraph: {
    type: "website",
    siteName: "MTGL",
    title: "MTGL archive demo",
    description: "A static demonstration of MTGL, a retired personal catalog.",
  },
  twitter: {
    card: "summary",
    title: "MTGL archive demo",
    description: "A static demonstration of MTGL, a retired personal catalog.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
