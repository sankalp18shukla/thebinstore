import { cx } from "@/lib/utils";

/** The basket logo, cut out of its green backdrop (public/logo-cutout.png, made by
    scripts/cutout-logo.mjs), with a looping "drop into the bin" + light sweep animation. */
export default function Logo({ size = 40, className, still = false }: { size?: number; className?: string; still?: boolean }) {
  return (
    <span className={cx("block shrink-0", !still && "logo-mark", className)} style={{ width: size, height: size }}>
      <img src="/logo-cutout.png" alt="" width={size} height={size} className="h-full w-full object-contain" />
    </span>
  );
}
