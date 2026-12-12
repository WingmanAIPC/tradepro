"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Accent, PageHeader } from "@/components/ui/primitives";
import { LESSON_BY_ID } from "@/lib/curriculum";
import { GLOSSARY, type GlossaryCategory } from "@/lib/glossary";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const CATEGORIES: (GlossaryCategory | "All")[] = ["All", "Basics", "Candles", "Analysis", "Risk", "Mindset"];

export function GlossaryView() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<GlossaryCategory | "All">("All");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = GLOSSARY.filter(
      (t) =>
        (cat === "All" || t.category === cat) &&
        (!q || t.term.toLowerCase().includes(q) || t.aka?.toLowerCase().includes(q) || t.def.toLowerCase().includes(q)),
    ).sort((a, b) => a.term.localeCompare(b.term));
    const map = new Map<string, typeof list>();
    for (const t of list) {
      const letter = t.term[0].toUpperCase();
      map.set(letter, [...(map.get(letter) ?? []), t]);
    }
    return [...map.entries()];
  }, [query, cat]);

  const count = groups.reduce((n, [, l]) => n + l.length, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Glossary"
        title={
          <>
            Speak the <Accent>language</Accent>
          </>
        }
        description={`${GLOSSARY.length} trading terms in plain English, each linked to the lesson that teaches it.`}
      />

      <div className="sticky top-14 z-20 -mx-4 space-y-3 bg-[#050505]/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-0 lg:mx-0 lg:rounded-2xl lg:px-0">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms or definitions…"
            className="h-12 w-full rounded-2xl border border-white/[0.1] bg-white/[0.03] pl-11 pr-11 text-[15px] text-white outline-none transition-colors placeholder:text-white/30 focus:border-white/35"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-white/40 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cn(
                "relative shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-300",
                cat === c ? "text-black" : "text-white/55 hover:text-white",
              )}
            >
              {cat === c && (
                <motion.span
                  layoutId="glossary-cat"
                  className="absolute inset-0 rounded-full bg-white"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c}</span>
            </button>
          ))}
          <span className="ml-auto shrink-0 self-center pl-3 font-mono text-[11.5px] text-white/30">{count} terms</span>
        </div>
      </div>

      {groups.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-white/[0.1] p-12 text-center text-[14px] text-white/45">
          No terms match &ldquo;{query}&rdquo;.
        </div>
      )}

      <div className="space-y-8">
        <AnimatePresence initial={false} mode="popLayout">
          {groups.map(([letter, terms]) => (
            <motion.section
              key={letter}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="font-serif text-[30px] italic leading-none text-white/80">{letter}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {terms.map((t, i) => {
                  const lesson = t.lesson ? LESSON_BY_ID[t.lesson] : undefined;
                  return (
                    <motion.div
                      key={t.term}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.03, ease }}
                      className="group rounded-[20px] border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/20 hover:bg-white/[0.035]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[16px] font-medium tracking-[-0.01em] text-white">{t.term}</div>
                          {t.aka && <div className="text-[12px] text-white/40">also: {t.aka}</div>}
                        </div>
                        <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10.5px] uppercase tracking-[0.1em] text-white/40">
                          {t.category}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">{t.def}</p>
                      {lesson && (
                        <Link
                          href={`/learn/${lesson.id}`}
                          className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-white/45 transition-colors hover:text-white"
                        >
                          {lesson.title}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
