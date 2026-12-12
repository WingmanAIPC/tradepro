import type { Metadata } from "next";
import { Page } from "@/components/shell/page";
import { ToolsView } from "@/components/tools/tools-view";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <Page>
      <ToolsView />
    </Page>
  );
}
