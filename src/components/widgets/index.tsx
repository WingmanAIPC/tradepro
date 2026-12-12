"use client";

import type { ComponentType } from "react";
import type { WidgetId } from "@/lib/curriculum/types";
import { DrawdownSim, Expectancy, LeverageSim, PipCalculator, PivotCalculator, PositionSize, RRVisualizer } from "./calculators";
import { PlanBuilder, PreTrade } from "./planning";
import { CandleBuilder, ConfluenceMeter, EmaExplorer, SrSpotter, TimeframeZoom } from "./visual";

export const WIDGETS: Record<WidgetId, ComponentType> = {
  "candle-builder": CandleBuilder,
  "pip-calculator": PipCalculator,
  "timeframe-zoom": TimeframeZoom,
  "sr-spotter": SrSpotter,
  "drawdown-sim": DrawdownSim,
  "rr-visualizer": RRVisualizer,
  expectancy: Expectancy,
  "position-size": PositionSize,
  "leverage-sim": LeverageSim,
  "pivot-calculator": PivotCalculator,
  "confluence-meter": ConfluenceMeter,
  "pre-trade": PreTrade,
  "ema-explorer": EmaExplorer,
  "plan-builder": PlanBuilder,
};

export function WidgetView({ id }: { id: WidgetId }) {
  const Widget = WIDGETS[id];
  return Widget ? <Widget /> : null;
}
