import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reports")
      .select("id,title,slug,category,description,price_usd,created_at,updated_at")
      .eq("status", "published")
      .order("updated_at", { ascending: false });

    if (error) {
      return NextResponse.json({ reports: [], error: "Unable to load the report catalogue." }, { status: 500 });
    }

    return NextResponse.json(
      { reports: data ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ reports: [], error: "Catalogue service is temporarily unavailable." }, { status: 500 });
  }
}
