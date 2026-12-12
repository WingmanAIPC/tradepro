import type { Metadata } from "next";
import { GlossaryView } from "@/components/glossary/glossary-view";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Glossary" };

export default function GlossaryPage() {
  return (
    <Page>
      <GlossaryView />
    </Page>
  );
}
