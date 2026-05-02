import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "Taleb+ | AI Academic Intelligence Platform",
  description: "AI-powered academic support that simplifies university life through intelligent planning, predictive insights, and personalized student guidance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className="dark">
      <body className="antialiased bg-bg-dark min-h-screen text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
