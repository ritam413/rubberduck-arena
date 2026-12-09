import type { Metadata } from "next";
import {
  DM_Serif_Display,
  Geist_Mono,
  Martel,
  Nunito_Sans,
  Vollkorn,
} from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  weight: "400",
  variable: "--font-dm-serif",
  subsets: ["latin"],
});

const nunitoSans = Nunito_Sans({
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const martel = Martel({
  weight: ["400", "600", "700"],
  variable: "--font-martel",
  subsets: ["latin"],
});

const vollkorn = Vollkorn({
  weight: ["400", "600", "700"],
  variable: "--font-vollkorn",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RubberDuck Arena — Adversarial Concept Stress-Tester",
  description:
    "Teach any concept to 3 skeptical AI personas and uncover blind spots with a live Confusion Heatmap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSerif.variable} ${nunitoSans.variable} ${geistMono.variable} ${martel.variable} ${vollkorn.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-base text-copy-primary font-sans antialiased">
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
