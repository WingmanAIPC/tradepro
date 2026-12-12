import type { Metadata } from "next";
import { Suspense } from "react";
import { ReplayTrainer } from "@/components/practice/replay-trainer";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Replay Trainer" };

export default function ReplayPage() {
  return (
    <Page>
      <Suspense fallback={<div className="skeleton h-[640px] rounded-[28px]" />}>
        <ReplayTrainer />
      </Suspense>
    </Page>
  );
}
