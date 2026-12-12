import type { Metadata } from "next";
import { PatternTrainer } from "@/components/practice/pattern-trainer";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Pattern Trainer" };

export default function PatternsPage() {
  return (
    <Page>
      <PatternTrainer />
    </Page>
  );
}
