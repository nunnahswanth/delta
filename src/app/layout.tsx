import type { Metadata, Viewport } from "next";
import { themeScript } from "@/components/nulo/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nulo Diff",
  description: "Compare two texts or JSON documents side by side, with word-level highlights.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
