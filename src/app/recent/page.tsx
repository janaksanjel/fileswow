import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { RecentClient } from "./recent-client";

export const metadata: Metadata = {
  title: "Recent Tools — Recently Used Browser Utilities",
  description:
    "Your recently used PDF, Word, image, and text tools on FilesWow.com, stored locally in your browser.",
  alternates: {
    canonical: absoluteUrl("/recent"),
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RecentPage() {
  return <RecentClient />;
}
