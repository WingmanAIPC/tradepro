"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Accent, PageHeader, Segmented } from "@/components/ui/primitives";
import { DrawdownSim, Expectancy, LeverageSim, PipCalculator, PivotCalculator, PositionSize, RRVisualizer } from "@/components/widgets/calculators";
import { CandleBuilder, ConfluenceMeter, EmaExplorer, TimeframeZoom } from "@/components/widgets/visual";

const ease = [0.16, 1, 0.3, 1] as const;

const GROUPS = {
  risk: { label: "Risk", note: "Size every position so a loss is a small, planned cost.", tools: [PositionSize, RRVisualizer, Expectancy, DrawdownSim] },
  forex: { label: "Forex", note: "Pips, lots and leverage, the mechanics of currency trading.", tools: [PipCalculator, LeverageSim] },
  levels: { label: "Levels", note: "Find where price is likely to react, and how many reasons agree.", tools: [PivotCalculator, ConfluenceMeter] },
  explore: { label: "Explore", note: "Play with candles, averages and timeframes to build intuition.", tools: [CandleBuilder, EmaExplorer, TimeframeZoom] },
} as const;

type GroupId = keyof typeof GROUPS;

export function ToolsView() {
  const [group, setGroup] = useState<GroupId>("risk");
  const g = GROUPS[group];
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Tools"
        title={
          <>
            Do the <Accent>math</Accent> first
          </>
        }
        description="Every calculator from the lessons, in one place. Run the numbers before every trade."
        actions={
          <Segmented
            id="tools-group"
            value={group}
            onChange={setGroup}
            options={(Object.keys(GROUPS) as GroupId[]).map((k) => ({ value: k, label: GROUPS[k].label }))}
          />
        }
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={group}
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease }}
        >
          <p className="mb-5 text-[14px] text-white/50">{g.note}</p>
          <div className="grid gap-5 xl:grid-cols-2">
            {g.tools.map((Tool, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i, duration: 0.6, ease }}
                className={g.tools.length % 2 === 1 && i === g.tools.length - 1 ? "xl:col-span-2" : undefined}
              >
                <Tool />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
