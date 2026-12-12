import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartsView } from "@/components/charts/charts-view";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Live Charts" };

export default function ChartsPage() {
  return (
    <Page>
      <Suspense fallback={<ChartsSkeleton />}>
        <ChartsView />
      </Suspense>
    </Page>
  );
}

function ChartsSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div className="space-y-3">
          <div className="skeleton h-10 w-40 rounded-xl" />
          <div className="skeleton h-4 w-56 rounded" />
        </div>
        <div className="skeleton h-10 w-36 rounded-xl" />
      </div>
      <div className="skeleton h-9 w-full max-w-md rounded-full" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="skeleton h-[460px] rounded-[22px] md:h-[600px]" />
        <div className="skeleton h-[600px] rounded-[22px]" />
      </div>
    </div>
  );
}
