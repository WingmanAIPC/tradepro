import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/settings-view";
import { Page } from "@/components/shell/page";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Page>
      <SettingsView />
    </Page>
  );
}
