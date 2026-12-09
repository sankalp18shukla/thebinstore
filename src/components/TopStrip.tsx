import { ArrowUpRight } from "lucide-react";
import { VisitStoreButton } from "./StoreLocator";

const NOTES = [
  "Scan any product in store and compare it with Amazon & Flipkart",
  "Two stores in Jaipur: Adarsh Nagar and Model Town, Malviya Nagar",
  "New stock lands every week",
  "Branded products at 35–70% below online prices",
  "Lowest price guarantee",
];

export default function TopStrip() {
  const row = [...NOTES, ...NOTES];
  return (
    <div className="relative flex h-8 items-center overflow-hidden bg-forest-950 text-[12px] text-bone/75">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-forest-950 to-transparent" />
      <div className="marquee flex shrink-0 items-center whitespace-nowrap">
        {row.map((n, i) => (
          <span key={i} className="flex items-center">
            <span className="px-6">{n}</span>
            <span className="h-1 w-1 rotate-45 bg-saffron/80" />
          </span>
        ))}
      </div>
      <div className="absolute inset-y-0 right-0 z-10 flex items-center bg-linear-to-l from-forest-950 from-70% to-transparent pl-16 pr-4 sm:pr-6">
        <VisitStoreButton className="inline-flex items-center gap-1 font-medium text-bone hover:text-saffron">
          Get directions <ArrowUpRight size={14} />
        </VisitStoreButton>
      </div>
    </div>
  );
}
