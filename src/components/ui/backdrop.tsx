/** Fixed, decorative background: soft white light, faint grid, drifting glow and film grain. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(1100px_560px_at_50%_-180px,rgba(255,255,255,0.11),transparent_65%)]" />
      <div className="backdrop-grid absolute inset-0" />
      <div className="animate-float-slow absolute -left-[12%] top-[8%] h-[46vh] w-[46vh] rounded-full bg-white/[0.045] blur-[110px]" />
      <div className="animate-float-slower absolute -right-[10%] top-[38%] h-[54vh] w-[54vh] rounded-full bg-white/[0.035] blur-[130px]" />
      <div className="absolute inset-x-0 bottom-0 h-[40vh] bg-[radial-gradient(900px_300px_at_50%_120%,rgba(255,255,255,0.05),transparent_70%)]" />
      <div className="backdrop-noise absolute inset-0" />
    </div>
  );
}
