"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Accent, PageHeader, Segmented } from "@/components/ui/primitives";
import { DrawdownSim, Expectancy, LeverageSim, PipCalculator, PivotCalculator, RRVisualizer } from "@/components/widgets/calculators";
import { CandleBuilder, ConfluenceMeter, EmaExplorer, TimeframeZoom } from "@/components/widgets/visual";

const ease = [0.16, 1, 0.3, 1] as const;

const GROUPS = {
  risk: { label: "Risk", tools: [RRVisualizer, Expectancy, DrawdownSim] },
  forex: { label: "Forex", tools: [PipCalculator, LeverageSim] },
  levels: { label: "Levels", tools: [PivotCalculator, ConfluenceMeter] },
  explore: { label: "Explore", tools: [CandleBuilder, EmaExplorer, TimeframeZoom] },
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
