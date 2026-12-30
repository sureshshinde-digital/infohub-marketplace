import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!configured) redirect("/admin/login?setup=required");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  if (user.app_metadata?.role !== "admin") {
    return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",fontFamily:"sans-serif",padding:24}}><div><h1>Admin access required</h1><p>This account is not assigned the INFOHUB admin role.</p><form action="/admin/logout" method="post"><button>Sign out</button></form></div></main>;
  }
  return <>{children}</>;
}
