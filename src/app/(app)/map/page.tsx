import type { Metadata } from "next";
import { Suspense } from "react";
import { SkillMap } from "@/components/map/skill-map";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Learning Map" };

export default function MapPage() {
  return (
    <Page>
      <Suspense fallback={<MapSkeleton />}>
        <SkillMap />
      </Suspense>
    </Page>
  );
}

function MapSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="skeleton h-3 w-28 rounded" />
        <div className="skeleton h-11 w-80 rounded-xl" />
        <div className="skeleton h-4 w-[28rem] max-w-full rounded" />
      </div>
      <div className="skeleton h-[900px] rounded-[28px]" />
    </div>
  );
}
