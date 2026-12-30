"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [setup,setSetup] = useState(false);\n  const [notAdmin,setNotAdmin] = useState(false);\n  useEffect(() => { const q = new URLSearchParams(window.location.search); setSetup(q.get("setup")==="required"); setNotAdmin(q.get("error")==="not-admin"); }, []);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e:FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const supabase = createClient();
      const {data,error:authError} = await supabase.auth.signInWithPassword({email,password});
      if (authError) throw authError;
      if (data.user?.app_metadata?.role !== "admin") { await supabase.auth.signOut(); throw new Error("This account does not have INFOHUB admin access."); }
      router.replace("/admin"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  return <main className="ih-login"><div className="ih-login-card"><a className="ih-login-brand" href="/"><span>I</span><b>INFOHUB<small>ADMIN CONSOLE</small></b></a><div className="admin-kicker">SECURE WORKSPACE</div><h1>Welcome back.</h1><p>Sign in to manage your research catalogue.</p>{setup&&<div className="ih-login-alert">Supabase is not configured yet. Add the environment variables shown in the setup guide before signing in.</div>}{notAdmin&&<div className="ih-login-alert">This account is not assigned the INFOHUB admin role. Contact the project owner.</div>}<form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@yourdomain.com"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>{error&&<div className="ih-login-error">{error}</div>}<button disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button></form><small className="ih-login-foot">Access is restricted to approved INFOHUB administrators.</small></div></main>;
}
