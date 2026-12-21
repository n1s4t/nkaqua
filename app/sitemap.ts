import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data, error } = await supabase.from("products").select("slug").order("slug");
  if (error) throw new Error("Could not load sitemap products");
  return [
    ...["", "/shop", "/contact", "/privacy"].map(path => ({ url: `${siteUrl}${path}` })),
    ...(data || []).map(product => ({ url: `${siteUrl}/shop/${encodeURIComponent(product.slug)}` })),
  ];
}
