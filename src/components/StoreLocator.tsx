"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { STORES, WHATSAPP_NUMBER, mapsUrl } from "@/data/catalog";
import Logo from "./Logo";

type Ctx = { open: () => void };
const StoreCtx = createContext<Ctx>({ open: () => {} });
export const useStoreLocator = () => useContext(StoreCtx);

export function StoreLocatorProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <StoreCtx.Provider value={{ open }}>
      {children}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-forest-950/50 backdrop-blur-[2px] sm:items-center sm:p-6"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Visit The Bin Store"
        >
          <div
            className="rise max-h-[92dvh] w-full max-w-[760px] overflow-y-auto overscroll-contain rounded-t-[14px] bg-bone sm:max-h-[calc(100dvh-3rem)] shadow-[0_40px_120px_-20px_rgb(10_29_21/0.5)] sm:rounded-[14px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-6 min-[400px]:px-6 sm:gap-6 sm:px-8 sm:pt-8">
              <div className="flex min-w-0 items-center gap-4">
                <span className="hidden min-[400px]:block">
                  <Logo size={52} />
                </span>
                <div className="min-w-0">
                  <h2 className="display text-[30px] uppercase text-forest-900 min-[400px]:text-[34px] sm:text-[40px]">Come say hi</h2>
                  <p className="mt-1 text-[14px] text-stone-600">
                    Check any price online, then pay less for it at the counter.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 text-stone-600 transition hover:border-forest-900 hover:text-forest-900"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-px bg-stone-200 sm:mx-8 sm:my-6 sm:grid-cols-2 sm:overflow-hidden sm:rounded-[10px] sm:border sm:border-stone-200">
              {STORES.map((s, i) => (
                <div key={s.id} className="flex flex-col bg-paper p-5 min-[400px]:p-6">
                  <p className="num text-[12px] font-medium text-stone-500">0{i + 1}</p>
                  <h3 className="mt-1 text-[18px] font-semibold text-forest-900">{s.name}</h3>
                  <a
                    href={mapsUrl(s)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-2 text-[14.5px] leading-relaxed text-stone-600"
                  >
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] group-hover:text-forest-900">
                      {s.address}
                    </span>
                  </a>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <a
                      href={mapsUrl(s)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest-900 px-4 text-[13px] font-semibold text-bone transition hover:bg-forest-800"
                    >
                      Directions <ArrowUpRight size={14} />
                    </a>
                    <a
                      href={`tel:${s.tel}`}
                      className="num inline-flex h-9 items-center gap-1.5 rounded-full border border-stone-200 px-4 text-[13px] font-medium text-forest-900 transition hover:border-forest-900"
                    >
                      <Phone size={13} /> {s.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-stretch justify-between gap-3 border-t border-stone-200 px-5 py-5 min-[400px]:px-6 sm:flex-row sm:items-center sm:px-8">
              <p className="text-[14px] text-stone-600">Want to check stock before you come?</p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi The Bin Store! I'd like to check what's in stock.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-forest-900 px-4 text-[14px] font-semibold text-forest-900 transition hover:bg-forest-900 hover:text-bone sm:h-10"
              >
                Message us on WhatsApp <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </StoreCtx.Provider>
  );
}

export function VisitStoreButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const { open } = useStoreLocator();
  return (
    <button type="button" onClick={open} className={className}>
      {children}
    </button>
  );
}
