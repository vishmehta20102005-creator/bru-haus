import React from "react";
import { createClient } from "@/lib/supabase/server";
import GalleryPageClient from "@/components/GalleryPageClient";

export const revalidate = 0; // Live database fetching

export default async function GalleryPage() {
  const supabase = await createClient();

  const { data: photosData } = await supabase
    .from("gallery_photos")
    .select("*")
    .order("display_order", { ascending: true });

  const photos = photosData || [];

  return (
    <GalleryPageClient
      photos={photos.map((p) => ({
        id: String(p.id),
        url: p.url,
        caption: p.caption || "",
        category: p.category || "vibes",
        display_order: p.display_order,
      }))}
    />
  );
}
