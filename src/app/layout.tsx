import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import { ToastProvider } from "@/components/Toast";
import LayoutShell from "@/components/LayoutShell";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Brü Haus — Every Bean Has A Story | Premium Specialty Coffee, Surat",
  description: "Experience Brü Haus, Surat's finest premium specialty coffee shop. Indulge in artisanal single-origin pour-overs, handcrafted gourmet food, late-night speakeasy vibes, and cinematic ambiance. Located on VIP Road, Surat.",
  keywords: ["Bru Haus", "coffee shop Surat", "specialty coffee Surat", "Surat cafe", "premium cafe Surat", "speakeasy cafe", "VIP Road Surat", "best coffee Surat", "surat coffee culture"],
  authors: [{ name: "Brü Haus Team" }],
  openGraph: {
    title: "Brü Haus — Premium Specialty Coffee, Surat",
    description: "Every Bean Has A Story. Indulge in artisanal pour-overs, handcrafted gourmet food, and cinematic speakeasy vibes on VIP Road, Surat.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased custom-cursor-active`}
    >
      <body className="min-h-full flex flex-col bg-dark text-cream font-sans">
        <ToastProvider>
          <CustomCursor />
          <LayoutShell navbar={<Navbar />} footer={<Footer />}>
            {children}
          </LayoutShell>
        </ToastProvider>
      </body>
    </html>
  );
}

