import type { Metadata } from "next";
import { JournalView } from "@/components/journal/journal-view";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Journal" };

export default function JournalPage() {
  return (
    <Page>
      <JournalView />
    </Page>
  );
}
