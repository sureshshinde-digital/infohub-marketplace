
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Plus, LayoutDashboard, FileText, ShoppingBag,
  Settings, Eye, EyeOff, Archive, ArrowUpRight, X,
  Upload, LogOut, RefreshCw
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "published" | "draft" | "archived";

type Report = {
  id: string;
  title: string;
  category: string;
  price_usd: number;
  status: Status;
  updated_at: string;
  pdf_path: string | null;
};

const categories = [
  "Artificial Intelligence & Tech",
  "Healthcare & Pharma",
  "Renewable Energy & CleanTech",
  "FinTech & Banking",
  "E-Commerce & Retail",
  "Automotive & EV Mobility",
  "Food & Beverage",
  "Telecommunications & 5G",
  "Aerospace & Defense",
  "Real Estate & Construction"
];

const pretty = (s: Status) =>
  s.charAt(0).toUpperCase() + s.slice(1);

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [reports, setReports] = useState<Report[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [price, setPrice] = useState("39");
  const [description, setDescription] = useState("");
  const [pdf, setPdf] = useState<File | null>(null);

  const [notice, setNotice] = useState("Connecting to your INFOHUB database…");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");

  async function loadReports() {
    setLoading(true);

    const { data, error } = await supabase
      .from("reports")
      .select("id,title,category,price_usd,status,updated_at,pdf_path")
      .order("updated_at", { ascending: false });

    if (error) {
      setNotice("Database error: " + error.message);
    } else {
      setReports((data || []) as Report[]);
      setNotice("Connected to Supabase. Report changes are saved to your database.");
    }

    setLoading(false);
  }

  useEffect(() => {
    let alive = true;

    (async () => {
      const { data } = await supabase.auth.getUser();

      if (alive) {
        setUserEmail(data.user?.email || "");
      }

      await loadReports();
    })();

    return () => {
      alive = false;
    };
  }, [supabase]);

  const filtered = useMemo(
    () =>
      reports.filter(
        (r) =>
          (filter === "All" || pretty(r.status) === filter) &&
          r.title.toLowerCase().includes(query.toLowerCase())
      ),
    [reports, filter, query]
  );

  const published = reports.filter(
    (r) => r.status === "published"
  ).length;

  async function changeStatus(id: string, status: Status) {
    const target = reports.find((r) => r.id === id);
    if (!target) return;

    if (
      status === "published" &&
      published >= 12 &&
      target.status !== "published"
    ) {
      setNotice("You already have 12 published reports. Unpublish or archive one first.");
      return;
    }

    setBusy(true);

    const { error } = await supabase
      .from("reports")
      .update({ status })
      .eq("id", id);

    if (error) {
      setNotice("Could not update report: " + error.message);
    } else {
      setNotice("Report status saved.");
      await loadReports();
    }

    setBusy(false);
  }

  async function addReport(e: FormEvent) {
    e.preventDefault();

    if (!title.trim()) return;

    if (
      pdf &&
      pdf.type !== "application/pdf" &&
      !pdf.name.toLowerCase().endsWith(".pdf")
    ) {
      setNotice("Please select a PDF file.");
      return;
    }

    if (pdf && pdf.size > 50 * 1024 * 1024) {
      setNotice("PDF must be 50 MB or smaller.");
      return;
    }

    setBusy(true);
    setNotice("Saving report…");

    try {
      let pdfPath: string | null = null;

      if (pdf) {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          throw new Error("Your session expired. Please sign in again.");
        }

        pdfPath = user.id + "/" + crypto.randomUUID() + ".pdf";

        const { error: uploadError } = await supabase.storage
          .from("report-pdfs")
          .upload(pdfPath, pdf, {
            contentType: "application/pdf",
            upsert: false
          });

        if (uploadError) throw uploadError;
      }

      const base = slugify(title) || "market-report";

      const { data: existing } = await supabase
        .from("reports")
        .select("id")
        .eq("slug", base)
        .maybeSingle();

      const slug = existing
        ? base + "-" + Date.now().toString(36)
        : base;

      const { error } = await supabase
        .from("reports")
        .insert({
          title: title.trim(),
          slug,
          category,
          description,
          price_usd: Number(price),
          status: "draft",
          pdf_path: pdfPath
        });

      if (error) throw error;

      setTitle("");
      setDescription("");
      setPrice("39");
      setPdf(null);
      setShowForm(false);
      setFilter("All");
      setNotice("Report saved as a draft.");

      await loadReports();

    } catch (err) {
      setNotice(
        "Could not save report: " +
        (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <main className="admin-shell">

      <aside className="admin-sidebar">
        <a className="admin-brand" href="/">
          <span>I</span>
          <b>INFOHUB<small>ADMIN CONSOLE</small></b>
        </a>

        <div className="admin-nav-label">WORKSPACE</div>

        <a className="admin-nav active" href="/admin">
          <LayoutDashboard size={17}/> Overview
        </a>

        <a className="admin-nav" href="#reports">
          <FileText size={17}/> Reports
          <span>{reports.length}</span>
        </a>

        <a className="admin-nav" href="#sales">
          <ShoppingBag size={17}/> Sales
        </a>

        <div className="admin-nav-label admin-bottom-label">
          CONFIGURATION
        </div>

        <a className="admin-nav" href="#settings">
          <Settings size={17}/> Settings
        </a>

        <button className="admin-nav admin-signout" onClick={signOut}>
          <LogOut size={17}/> Sign out
        </button>

        <div className="admin-user">
          <div className="admin-avatar">IH</div>
          <div>
            <b>{userEmail || "INFOHUB Admin"}</b>
            <small>Administrator</small>
          </div>
        </div>
      </aside>

      <section className="admin-main">

        <header className="admin-top">
          <div>
            <span className="admin-crumb">Workspace /</span> Overview
          </div>
          <a href="/" target="_blank">
            View website <ArrowUpRight size={14}/>
          </a>
        </header>

        <div className="admin-content">

          <div className="admin-welcome">
            <div>
              <div className="admin-kicker">CONTROL CENTER</div>
              <h1>Good evening.</h1>
              <p>Manage your research catalogue and keep your marketplace up to date.</p>
            </div>

            <button className="admin-add" onClick={() => setShowForm(true)}>
              <Plus size={17}/> Add new report
            </button>
          </div>

          <div className="admin-notice">
            <span/> {notice}
          </div>

          <div className="admin-stats">
            <div>
              <span>ALL REPORTS</span>
              <b>{reports.length.toString().padStart(2, "0")}</b>
              <small>In your catalogue</small>
            </div>

            <div>
              <span>LIVE ON WEBSITE</span>
              <b>{published.toString().padStart(2, "0")} <i>/ 12</i></b>
              <small>Publishing capacity</small>
            </div>

            <div>
              <span>DRAFTS</span>
              <b>{reports.filter(r => r.status === "draft").length.toString().padStart(2, "0")}</b>
              <small>Not visible to visitors</small>
            </div>

            <div>
              <span>TOTAL SALES</span>
              <b>—</b>
              <small>Available after payment setup</small>
            </div>
          </div>

          <section className="admin-panel" id="reports">

            <div className="admin-panel-head">
              <div>
                <h2>Research catalogue</h2>
                <p>Publish, organise and rotate the reports on your storefront.</p>
              </div>

              <button className="admin-add secondary" onClick={() => setShowForm(true)}>
                <Plus size={15}/> Add report
              </button>
            </div>

            <div className="admin-toolbar">
              <div className="admin-search">
                <Search size={16}/>
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search reports..."
                />
              </div>

              <div className="admin-filters">
                {["All", "Published", "Draft", "Archived"].map(f => (
                  <button
                    key={f}
                    className={filter === f ? "selected" : ""}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <button className="admin-refresh" onClick={loadReports} title="Refresh">
                <RefreshCw size={15}/>
              </button>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>REPORT</th>
                    <th>INDUSTRY</th>
                    <th>PRICE</th>
                    <th>STATUS</th>
                    <th>UPDATED</th>
                    <th>PDF</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id}>
                      <td>
                        <div className="admin-report-name">
                          <span className="admin-file">
                            <FileText size={17}/>
                          </span>
                          <b>{r.title}</b>
                        </div>
                      </td>

                      <td>{r.category}</td>

                      <td className="admin-price">
                        ${Number(r.price_usd).toFixed(2)}
                      </td>

                      <td>
                        <span className={"status status-" + r.status}>
                          {pretty(r.status)}
                        </span>
                      </td>

                      <td>{new Date(r.updated_at).toLocaleDateString()}</td>

                      <td>
                        {r.pdf_path
                          ? <span className="pdf-ready">Uploaded</span>
                          : <span className="pdf-missing">Not added</span>}
                      </td>

                      <td>
                        <div className="admin-actions">
                          {r.status === "published" ? (
                            <button
                              title="Unpublish"
                              disabled={busy}
                              onClick={() => changeStatus(r.id, "draft")}
                            >
                              <EyeOff size={16}/>
                            </button>
                          ) : (
                            <button
                              title="Publish"
                              disabled={busy}
                              onClick={() => changeStatus(r.id, "published")}
                            >
                              <Eye size={16}/>
                            </button>
                          )}

                          {r.status !== "archived" && (
                            <button
                              title="Archive"
                              disabled={busy}
                              onClick={() => changeStatus(r.id, "archived")}
                            >
                              <Archive size={16}/>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {loading && (
                <div className="admin-empty">Loading reports…</div>
              )}

              {!loading && filtered.length === 0 && (
                <div className="admin-empty">
                  No reports found. Add your first report to get started.
                </div>
              )}
            </div>

            <div className="admin-table-foot">
              Showing {filtered.length} of {reports.length} reports
              <span>Maximum 12 reports can be published at once.</span>
            </div>
          </section>

          <section className="admin-sales-placeholder" id="sales">
            <div className="sales-icon">
              <ShoppingBag size={19}/>
            </div>

            <div>
              <h3>Sales analytics will appear here</h3>
              <p>Payment gateway and verified webhooks are the next integration.</p>
            </div>

            <span>PAYMENTS NOT CONNECTED</span>
          </section>

          <section className="admin-panel" id="settings">

            <div className="admin-panel-head">
              <div>
                <h2>Settings</h2>
                <p>Manage your INFOHUB marketplace configuration.</p>
              </div>
            </div>

            <div className="admin-stats">
              <div>
                <span>ADMIN PROFILE</span>
                <b style={{fontSize: "15px", overflowWrap: "anywhere"}}>
                  {userEmail || "Loading..."}
                </b>
                <small>Administrator account</small>
              </div>

              <div>
                <span>STORE NAME</span>
                <b style={{fontSize: "19px"}}>INFOHUB</b>
                <small>Market Research</small>
              </div>

              <div>
                <span>CURRENCY</span>
                <b>USD ($)</b>
                <small>Catalogue pricing</small>
              </div>

              <div>
                <span>PUBLISHING LIMIT</span>
                <b>12</b>
                <small>Maximum live reports</small>
              </div>
            </div>

            <div style={{padding: "20px 0", borderTop: "1px solid #e5e7eb"}}>
              <h3>Store Information</h3>
              <p>
                Website:{" "}
                <a
                  href="https://infohub-marketplace.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                >
                  infohub-marketplace.vercel.app
                </a>
              </p>
              <p>Report storage: Supabase private storage</p>
            </div>

            <div style={{padding: "20px 0", borderTop: "1px solid #e5e7eb"}}>
              <h3>Payment Settings</h3>
              <p>Payment gateway: Not connected</p>
              <p>Sales tracking will become available after payment integration.</p>
              <span className="status status-draft">Coming Soon</span>
            </div>

          </section>

          <footer className="admin-footer">
            INFOHUB Admin · Connected workspace
            <span>Report data is stored in your Supabase project</span>
          </footer>

        </div>
      </section>

      {showForm && (
        <div
          className="admin-modal-backdrop"
          onClick={() => !busy && setShowForm(false)}
        >
          <form
            className="admin-modal"
            onSubmit={addReport}
            onClick={e => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div>
                <span className="admin-kicker">CATALOGUE</span>
                <h2>Add a report</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X size={19}/>
              </button>
            </div>

            <label>
              Report title
              <input
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Global Robotics Market"
              />
            </label>

            <label>
              Industry
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label>
              Price (USD)
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={price}
                onChange={e => setPrice(e.target.value)}
              />
            </label>

            <label>
              Short description
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="What does this report cover?"
              />
            </label>

            <label className="admin-file-label">
              PDF report (optional)
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={e => setPdf(e.target.files?.[0] || null)}
              />
              <small>
                {pdf
                  ? pdf.name
                  : "PDF only · Maximum 50 MB · Stored privately"}
              </small>
            </label>

            <div className="admin-modal-note">
              New reports are saved as drafts. Publishing is limited to 12 live reports. PDFs are stored in a private Supabase bucket.
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="cancel-btn"
                disabled={busy}
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                className="admin-add"
                type="submit"
                disabled={busy}
              >
                <Upload size={16}/>
                {busy ? "Saving…" : "Save draft"}
              </button>
            </div>
          </form>
        </div>
      )}

    </main>
  );
}
