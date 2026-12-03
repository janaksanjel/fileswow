import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { FavoritesClient } from "./favorites-client";

export const metadata: Metadata = {
  title: "Favorite Tools — Saved Browser Shortcuts",
  description:
    "Your starred PDF, Word, image, and text tools on FilesWow.com, stored locally in your browser.",
  alternates: {
    canonical: absoluteUrl("/favorites"),
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}
