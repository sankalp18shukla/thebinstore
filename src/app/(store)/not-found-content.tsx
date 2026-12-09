import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-6 py-28">
      <Logo size={64} />
      <h1 className="display mt-8 text-[64px] uppercase text-forest-900">Gone from the bin</h1>
      <p className="mt-3 text-[16px] text-stone-600">
        That product sold out or moved. New stock lands every week, so take a look at what&apos;s in store now.
      </p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-forest-900 px-6 text-[15px] font-semibold text-bone hover:bg-forest-800">
        Browse the catalogue
      </Link>
    </div>
  );
}
