import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "User Interview Synthesizer — Turn Transcripts into Product Insights",
  description: "Convert pasted interview transcripts into themes, pain points, quotes, and opportunity areas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
