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
  return (description ?? "").trim().replace(/\s+/g, " ").slice(0, 160);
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
    <main className="ih-report-page">
      <header className="ih-report-header">
        <div className="ih-report-header-inner">
          <Link className="ih-report-brand" href="/infohub.html" aria-label="INFOHUB home">
            <span className="ih-report-brand-mark">IH</span>
            <span className="ih-report-brand-name">INFOHUB<small>MARKET RESEARCH</small></span>
          </Link>
          <nav className="ih-report-nav" aria-label="Main navigation">
            <Link href="/infohub.html#industries">10 Categories</Link>
            <Link href="/infohub.html#reports">Reports</Link>
            <Link href="/infohub.html#structure">50-Page PDF</Link>
            <Link href="/infohub.html#custom">Custom Research</Link>
          </nav>
          <Link className="ih-report-header-cta" href="/infohub.html#reports">Explore Reports <span>↗</span></Link>
        </div>
      </header>

      <section className="ih-report-main">
        <div className="ih-report-breadcrumb">
          <Link href="/infohub.html">Home</Link><span>/</span>
          <Link href="/infohub.html#reports">Research Library</Link><span>/</span>
          <span className="ih-report-current">Report details</span>
        </div>

        <article className="ih-report-card">
          <div className="ih-report-card-top">
            <span className="ih-report-eyebrow"><span /> OFFICIAL INFOHUB RESEARCH REPORT</span>
            <span className="ih-report-category">{report.category}</span>
          </div>

          <h1>{report.title}</h1>
          <p className="ih-report-intro">Global market intelligence and industry research from INFOHUB.</p>

          <div className="ih-report-purchase">
            <div>
              <span className="ih-report-price-label">REPORT PRICE</span>
              <strong>{Number.isFinite(price) ? `$${price.toFixed(2)} USD` : "Price unavailable"}</strong>
              <span className="ih-report-price-note">One-time purchase • Digital PDF</span>
            </div>
            <Link className="ih-report-buy" href={buyUrl}>Buy Now <span>→</span></Link>
          </div>

          <section className="ih-report-description">
            <span className="ih-report-section-label">REPORT OVERVIEW</span>
            <h2>About this report</h2>
            <p>{description}</p>
          </section>

          <div className="ih-report-delivery">
            <span className="ih-report-delivery-icon">✓</span>
            <div><strong>Digital report delivery</strong><p>PDF access is provided through INFOHUB after successful payment verification.</p></div>
          </div>

          <div className="ih-report-bottom">
            <Link href="/infohub.html#reports">← Back to all research reports</Link>
            <span>INFOHUB · Research. Insights. Better Decisions.</span>
          </div>
        </article>

        <p className="ih-report-trust-note">Secure checkout is handled through the INFOHUB marketplace payment flow.</p>
      </section>

      <footer className="ih-report-footer">
        <div className="ih-report-footer-inner">
          <Link className="ih-report-brand ih-report-footer-brand" href="/infohub.html">
            <span className="ih-report-brand-mark">IH</span>
            <span className="ih-report-brand-name">INFOHUB<small>MARKET RESEARCH</small></span>
          </Link>
          <p>Research. Insights. Better Decisions.<br /><span>© {new Date().getFullYear()} Infohub Market Research.</span></p>
          <Link href="/infohub.html#reports">Explore the library ↗</Link>
        </div>
      </footer>
    </main>
  );
}
