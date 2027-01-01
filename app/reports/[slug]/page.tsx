import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type PublicReport = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  price_usd: number | string;
  created_at: string;
  updated_at: string;
};

async function getPublishedReport(slug: string): Promise<PublicReport | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("id,title,slug,category,description,price_usd,created_at,updated_at")
    .eq("slug", slug)
    .ilike("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Unable to load public report:", error.message);
    return null;
  }

  return (data as PublicReport | null) ?? null;
}

function cleanDescription(description: string | null): string {
  return (description ?? "").trim().replace(/\\s+/g, " ").slice(0, 160);
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const report = await getPublishedReport(slug);
  if (!report) return { title: "Report Not Found | INFOHUB" };

  const description = cleanDescription(report.description);
  const canonical = `https://infohub-marketplace.vercel.app/reports/${encodeURIComponent(report.slug)}`;

  return {
    title: `${report.title} | INFOHUB`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${report.title} | INFOHUB`,
      description,
      url: canonical,
      type: "website",
      siteName: "INFOHUB",
    },
  };
}

export default async function ReportPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const report = await getPublishedReport(slug);
  if (!report) notFound();

  const description = report.description?.trim() || "Contact INFOHUB for further details about this research report.";
  const price = Number(report.price_usd);
  const buyUrl = `/infohub.html?buy=${encodeURIComponent(report.slug)}`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-lg font-extrabold tracking-wide text-slate-900">INFOHUB</Link>
          <Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-teal-700">← Back to Reports</Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <span className="inline-flex rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">
            {report.category}
          </span>

          <h1 className="mt-6 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {report.title}
          </h1>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-y border-slate-100 py-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Report price</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-950">
                {Number.isFinite(price) ? `$${price.toFixed(2)} USD` : "Price unavailable"}
              </p>
            </div>
            <Link
              href={buyUrl}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal-600 px-7 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-100"
            >
              Buy Now
            </Link>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-extrabold text-slate-950">About this report</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-600 sm:text-base">
              {description}
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-teal-100 bg-teal-50/70 p-4 text-sm font-medium leading-6 text-teal-950">
            Digital PDF report • Delivered via secure link &amp; email after verified payment
          </div>

          <div className="mt-8">
            <Link href="/" className="text-sm font-bold text-teal-700 hover:text-teal-900">← Back to all reports</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
