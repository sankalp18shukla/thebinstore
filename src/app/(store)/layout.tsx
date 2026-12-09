import { Suspense } from "react";
import Header from "@/components/Header";
import TopStrip from "@/components/TopStrip";
import Footer from "@/components/Footer";
import { StoreLocatorProvider } from "@/components/StoreLocator";
import { CartProvider } from "@/components/Cart";

/**
 * The page is a "shutter": everything above the footer sits on a raised
 * sheet with rounded bottom corners. The footer is pinned underneath, so
 * scrolling to the end lifts the sheet and reveals it.
 */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreLocatorProvider>
      <CartProvider>
        <div className="shutter relative z-10 bg-bone pb-24">
          <TopStrip />
          <Suspense fallback={<div className="h-[60px] bg-bone" />}>
            <Header />
          </Suspense>
          <main>{children}</main>
        </div>
        <Footer />
      </CartProvider>
    </StoreLocatorProvider>
  );
}
