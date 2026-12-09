import type { Metadata, Viewport } from "next";
import "./globals.css";
import AnimatedFavicon from "@/components/AnimatedFavicon";

export const metadata: Metadata = {
  title: "The Bin Store | Jaipur's Branded Deals Destination",
  description:
    "Big brands, better prices. Gadgets, fashion, home & more at up to 70% below online prices. Visit The Bin Store in Adarsh Nagar & Malviya Nagar, Jaipur.",
};

export const viewport: Viewport = {
  themeColor: "#f4f2ed",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        {children}
        <AnimatedFavicon />
      </body>
    </html>
  );
}
