import React from "react";
import { createClient } from "@/lib/supabase/server";
import EventsPageClient from "@/components/EventsPageClient";

export const revalidate = 0; // Live database fetching

export default async function EventsPage() {
  const supabase = await createClient();

  const today = new Date().toISOString().split("T")[0];

  const { data: eventsData } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("event_date", today)
    .order("event_date", { ascending: true });

  const events = eventsData || [];

  return (
    <EventsPageClient
      events={events.map((e) => ({
        id: String(e.id),
        title: e.title,
        description: e.description,
        image: e.image_url,
        event_date: e.event_date,
        event_time: e.event_time,
        location: "Brü Haus, 308 IWC Surana, VIP Road, Surat",
        is_active: e.is_active,
      }))}
    />
  );
}
