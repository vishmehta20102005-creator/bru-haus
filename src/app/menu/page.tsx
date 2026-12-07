import React from "react";
import { createClient } from "@/lib/supabase/server";
import MenuPageClient from "@/components/MenuPageClient";

export const revalidate = 0; // Disable static cache to guarantee live DB queries

export default async function MenuPage() {
  const supabase = await createClient();

  // Fetch Categories and Items concurrently
  const [{ data: categoriesData }, { data: itemsData }] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select("*")
      .eq("is_available", true)
      .order("display_order", { ascending: true }),
  ]);

  const categories = categoriesData || [];
  const items = itemsData || [];

  return (
    <MenuPageClient
      categories={categories.map((c) => ({
        id: String(c.id),
        name: c.name,
        display_order: c.display_order,
      }))}
      items={items.map((i) => ({
        id: String(i.id),
        category_id: String(i.category_id),
        title: i.name,
        price: i.price,
        description: i.description,
        image: i.image_url,
        tasting_notes: [],
        ingredients: i.ingredients ? i.ingredients.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        origin: '',
        allergens: i.allergens ? i.allergens.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        is_available: i.is_available,
        is_featured: i.is_featured,
        display_order: i.display_order,
      }))}
    />
  );
}
