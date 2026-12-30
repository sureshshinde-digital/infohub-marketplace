"use client";

import { useMemo, useState } from "react";
import { Search, Plus, LayoutDashboard, FileText, ShoppingBag, Settings, Eye, EyeOff, Archive, MoreHorizontal, ArrowUpRight, X } from "lucide-react";

type Report = { id:number; title:string; category:string; price:number; status:"Published"|"Draft"|"Archived"; updated:string };
const initial:Report[] = [
 {id:1,title:"Global Digital Health Market",category:"Healthcare & Life Sciences",price:39,status:"Published",updated:"Today"},
 {id:2,title:"Artificial Intelligence in Enterprise Market",category:"Information Technology",price:49,status:"Published",updated:"Today"},
 {id:3,title:"Global Battery Energy Storage Market",category:"Energy & Power",price:39,status:"Draft",updated:"Yesterday"},
 {id:4,title:"Electric Vehicle Components Market",category:"Automotive & Transportation",price:45,status:"Archived",updated:"Dec 24"}
];
const categories=["Healthcare & Life Sciences","Information Technology","Automotive & Transportation","Chemicals & Materials","Energy & Power","Food & Agriculture","Construction & Infrastructure","Banking & Financial Services","Consumer Goods & Retail","Aerospace & Defense"];

export default function AdminPage(){
 const [reports,setReports]=useState(initial);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("All");
 const [showForm,setShowForm]=useState(false);
 const [title,setTitle]=useState("");
 const [category,setCategory]=useState(categories[0]);
 const [price,setPrice]=useState("39");
 const [notice,setNotice]=useState("Preview mode · Changes are held in this browser session only.");
 const filtered=useMemo(()=>reports.filter(r=>(filter==="All"||r.status===filter)&&r.title.toLowerCase().includes(query.toLowerCase())),[reports,filter,query]);
 const published=reports.filter(r=>r.status==="Published").length;
 function changeStatus(id:number,status:Report["status"]){setReports(old=>old.map(r=>r.id===id?{...r,status,updated:"Just now"}:r));setNotice("Preview updated. Connect the database to save changes permanently.");}
 function addReport(e:React.FormEvent){e.preventDefault();if(!title.trim())return;setReports(old=>[{id:Math.max(0,...old.map(r=>r.id))+1,title:title.trim(),category,price:Number(price)||0,status:"Draft",updated:"Just now"},...old]);setTitle("");setPrice("39");setShowForm(false);setFilter("All");setNotice("Report added as a draft in preview mode.");}
 return <main className="admin-shell">
  <aside className="admin-sidebar"><a className="admin-brand" href="/"><span>I</span><b>INFOHUB<small>ADMIN CONSOLE</small></b></a><div className="admin-nav-label">WORKSPACE</div><a className="admin-nav active" href="/admin"><LayoutDashboard size={17}/> Overview</a><a className="admin-nav" href="#reports"><FileText size={17}/> Reports <span>{reports.length}</span></a><a className="admin-nav" href="#sales"><ShoppingBag size={17}/> Sales</a><div className="admin-nav-label admin-bottom-label">CONFIGURATION</div><a className="admin-nav" href="#settings"><Settings size={17}/> Settings</a><div className="admin-user"><div className="admin-avatar">IH</div><div><b>Workspace owner</b><small>INFOHUB Admin</small></div></div></aside>
  <section className="admin-main"><header className="admin-top"><div><span className="admin-crumb">Workspace /</span> Overview</div><a href="/" target="_blank">View website <ArrowUpRight size={14}/></a></header>
   <div className="admin-content"><div className="admin-welcome"><div><div className="admin-kicker">CONTROL CENTER</div><h1>Good evening.</h1><p>Manage your research catalogue and keep your marketplace up to date.</p></div><button className="admin-add" onClick={()=>setShowForm(true)}><Plus size={17}/> Add new report</button></div>
   <div className="admin-notice"><span/> {notice}</div>
   <div className="admin-stats"><div><span>ALL REPORTS</span><b>{reports.length.toString().padStart(2,"0")}</b><small>In your catalogue</small></div><div><span>LIVE ON WEBSITE</span><b>{published.toString().padStart(2,"0")} <i>/ 12</i></b><small>Publishing capacity</small></div><div><span>DRAFTS</span><b>{reports.filter(r=>r.status==="Draft").length.toString().padStart(2,"0")}</b><small>Not visible to visitors</small></div><div><span>TOTAL SALES</span><b>—</b><small>Available after payment setup</small></div></div>
   <section className="admin-panel" id="reports"><div className="admin-panel-head"><div><h2>Research catalogue</h2><p>Publish, organise and rotate the reports on your storefront.</p></div><button className="admin-add secondary" onClick={()=>setShowForm(true)}><Plus size={15}/> Add report</button></div>
   <div className="admin-toolbar"><div className="admin-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reports..."/></div><div className="admin-filters">{["All","Published","Draft","Archived"].map(f=><button key={f} className={filter===f?"selected":""} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
   <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>REPORT</th><th>INDUSTRY</th><th>PRICE</th><th>STATUS</th><th>UPDATED</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><div className="admin-report-name"><span className="admin-file"><FileText size={17}/></span><b>{r.title}</b></div></td><td>{r.category}</td><td className="admin-price">${r.price}</td><td><span className={"status status-"+r.status.toLowerCase()}>{r.status}</span></td><td>{r.updated}</td><td><div className="admin-actions">{r.status==="Published"?<button title="Unpublish" onClick={()=>changeStatus(r.id,"Draft")}><EyeOff size={16}/></button>:<button title="Publish" onClick={()=>changeStatus(r.id,"Published")}><Eye size={16}/></button>}{r.status!=="Archived"&&<button title="Archive" onClick={()=>changeStatus(r.id,"Archived")}><Archive size={16}/></button>}<button title="More actions" onClick={()=>setNotice("More report actions will be available after backend setup.")}><MoreHorizontal size={17}/></button></div></td></tr>)}</tbody></table>{filtered.length===0&&<div className="admin-empty">No reports match this view.</div>}</div>
   <div className="admin-table-foot">Showing {filtered.length} of {reports.length} reports <span>Maximum 12 reports recommended live at one time.</span></div>
   </section>
   <section className="admin-sales-placeholder" id="sales"><div className="sales-icon"><ShoppingBag size={19}/></div><div><h3>Sales analytics will appear here</h3><p>Connect a payment provider and verified webhooks to track orders, revenue and customer downloads.</p></div><span>PAYMENTS NOT CONNECTED</span></section>
   <footer className="admin-footer">INFOHUB Admin · Preview interface <span>Production authentication and database not connected</span></footer>
   </div>
  </section>
  {showForm&&<div className="admin-modal-backdrop" onClick={()=>setShowForm(false)}><form className="admin-modal" onSubmit={addReport} onClick={e=>e.stopPropagation()}><div className="admin-modal-head"><div><span className="admin-kicker">CATALOGUE</span><h2>Add a report</h2></div><button type="button" onClick={()=>setShowForm(false)}><X size={19}/></button></div><label>Report title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Global Robotics Market"/></label><label>Industry<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Price (USD)<input type="number" min="1" value={price} onChange={e=>setPrice(e.target.value)}/></label><div className="admin-modal-note">New reports are saved as drafts in this preview. PDF upload and secure storage will be added with the backend.</div><div className="admin-modal-actions"><button type="button" className="cancel-btn" onClick={()=>setShowForm(false)}>Cancel</button><button className="admin-add" type="submit"><Plus size={16}/> Add draft</button></div></form></div>}
 </main>;
}
