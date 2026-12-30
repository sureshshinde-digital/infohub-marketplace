import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INFOHUB | Global Market Intelligence",
  description: "Research. Insights. Better Decisions. Explore industry research and market intelligence from INFOHUB.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}