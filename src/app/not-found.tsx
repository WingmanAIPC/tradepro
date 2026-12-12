import Link from "next/link";
import { BrandMark } from "@/components/ui/brand";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.06] blur-3xl"
      />
      <div className="relative">
        <div className="mx-auto w-fit">
          <BrandMark size={44} />
        </div>
        <div className="mt-8 font-mono text-[13px] tracking-[0.3em] text-white/40">404</div>
        <h1 className="mt-3 text-[40px] font-medium leading-tight tracking-[-0.04em] md:text-[52px]">
          This chart has <span className="font-serif italic text-white/70">no data</span>
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] text-white/50">The page you were looking for doesn&apos;t exist or has moved.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-white px-6 text-[14px] font-medium text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
