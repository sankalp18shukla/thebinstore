import { cx } from "@/lib/utils";

/** Rounded-square logo with a looping "drop into the bin" + light sweep animation. */
export default function Logo({ size = 40, className, still = false }: { size?: number; className?: string; still?: boolean }) {
  return (
    <span
      className={cx("block shrink-0 overflow-hidden", !still && "logo-mark", className)}
      style={{ width: size, height: size, borderRadius: Math.max(4, Math.round(size * 0.17)) }}
    >
      <img src="/logo.png" alt="" width={size} height={size} className="h-full w-full object-cover" />
    </span>
  );
}
