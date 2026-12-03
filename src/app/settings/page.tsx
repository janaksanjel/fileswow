import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = {
  title: "Profile & Settings — Workspace Preferences",
  description:
    "Manage your FilesWow.com profile, theme (Light, Dark, System), sidebar layout, recent files, and local browser storage.",
  alternates: {
    canonical: absoluteUrl("/settings"),
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SettingsPage() {
  return <SettingsClient />;
}
