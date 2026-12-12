import type { Metadata } from "next";
import { LevelTrainer } from "@/components/practice/level-trainer";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Level Spotter" };

export default function LevelsPage() {
  return (
    <Page>
      <LevelTrainer />
    </Page>
  );
}
