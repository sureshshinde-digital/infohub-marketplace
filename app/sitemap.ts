import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://infohub-marketplace.vercel.app";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("slug,updated_at")
    .ilike("status", "published");

  if (error) {
    console.error("Unable to build report sitemap:", error.message);
    return [{ url: baseUrl }];
  }

  return [
    { url: baseUrl },
    ...(data ?? []).map((report) => ({
      url: `${baseUrl}/reports/${encodeURIComponent(report.slug)}`,
      lastModified: report.updated_at ? new Date(report.updated_at) : new Date(),
      changeFrequency: "weekly" as const,
    })),
  ];
}
