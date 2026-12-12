import type { Metadata } from "next";
import { PracticeHub } from "@/components/practice/practice-hub";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <Page>
      <PracticeHub />
    </Page>
  );
}
