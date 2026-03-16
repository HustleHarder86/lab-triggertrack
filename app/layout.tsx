import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "TriggerTrack — Food & Health Pattern AI",
  description: "Finally understand what your food does to your body. AI finds patterns humans miss.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0f1117] text-gray-100">
        <Nav />
        {children}
      </body>
    </html>
  );
}
