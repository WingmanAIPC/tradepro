/** Fixed, decorative background: bright top light, colored glows, faint grid and film grain. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#020202]" />
      <div className="absolute inset-0 bg-[radial-gradient(900px_420px_at_50%_-140px,rgba(255,255,255,0.18),transparent_62%)]" />
      <div className="backdrop-grid absolute inset-0" />
      <div className="animate-float-slow absolute -left-[14%] top-[4%] h-[42vh] w-[42vh] rounded-full bg-sky-400/[0.09] blur-[120px]" />
      <div className="animate-float-slower absolute -right-[8%] top-[30%] h-[48vh] w-[48vh] rounded-full bg-violet-400/[0.08] blur-[130px]" />
      <div className="absolute bottom-[8%] left-[28%] h-[34vh] w-[34vh] rounded-full bg-amber-300/[0.06] blur-[120px]" />
      <div className="absolute inset-x-0 bottom-0 h-[40vh] bg-[radial-gradient(900px_300px_at_50%_120%,rgba(255,255,255,0.06),transparent_70%)]" />
      <div className="backdrop-noise absolute inset-0" />
    </div>
  );
}
