import Providers from "./providers";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Elastic Image Search",
  description: "SSR + React Query image gallery with Elasticsearch",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header style={{ padding: 12, borderBottom: "1px solid #eee" }}>
          <nav style={{ display: "flex", gap: 12 }}>
            <a href="/">SSR Gallery</a>
            <a href="/client">Client (React Query)</a>
          </nav>
        </header>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
