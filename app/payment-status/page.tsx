"use client";

import { useCallback, useEffect, useState } from "react";

type Delivery = {
  ok?: boolean;
  order_id?: string;
  status?: string;
  report_title?: string;
  amount?: number;
  currency?: string;
  download_url?: string;
  expires_at?: string;
  expires_in_seconds?: number;
  error?: string;
  message?: string;
};

const endpoint = "https://ncqmobotyjvbqxbuzepy.supabase.co/functions/v1/deliver-report";

export default function PaymentStatusPage() {
  const [orderId, setOrderId] = useState("");
  const [state, setState] = useState<"checking" | "paid" | "failed" | "dropped" | "pending" | "missing">("checking");
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const verify = useCallback(async (fresh = false) => {
    if (!orderId) { setState("missing"); return; }
    setBusy(true);
    setState("checking");
    setMessage("");
    const started = Date.now();
    try {
      while (Date.now() - started < (fresh ? 5000 : 15000)) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id: orderId }),
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({} as Delivery)) as Delivery;
        if (response.ok && data.ok && data.download_url) {
          setDelivery(data);
          setState("paid");
          setBusy(false);
          return;
        }
        const status = String(data.status || "").toUpperCase();
        if (status === "FAILED") { setState("failed"); setMessage(data.message || "Payment was not completed."); setBusy(false); return; }
        if (status === "USER_DROPPED" || status === "TERMINATED") { setState("dropped"); setMessage(data.message || "Checkout was cancelled or closed."); setBusy(false); return; }
        if (status === "EXPIRED") { setState("failed"); setMessage("This payment session has expired."); setBusy(false); return; }
        if (response.status === 404) { setState("missing"); setMessage(data.message || data.error || "We could not find this order."); setBusy(false); return; }
        await new Promise(resolve => setTimeout(resolve, 2500));
      }
      setState("pending");
      setMessage("Your payment is still being verified. Please check again in a moment. Do not pay again while this order is pending.");
    } catch {
      setState("pending");
      setMessage("We could not reach the payment verification service. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [orderId]);

  useEffect(() => { setOrderId(new URLSearchParams(window.location.search).get("order_id") || ""); }, []);
  useEffect(() => { if (orderId) void verify(); else if (typeof window !== "undefined" && window.location.search) setState("missing"); }, [orderId, verify]);

  const heading = state === "paid" ? "Payment successful" :
    state === "failed" ? "Payment failed" :
    state === "dropped" ? "Checkout cancelled" :
    state === "missing" ? "Order not found" :
    state === "pending" ? "Payment verification pending" : "Verifying your payment";

  return (
    <main style={{minHeight:"100vh",background:"#f5f8fa",display:"grid",placeItems:"center",padding:20,fontFamily:"Arial,sans-serif",color:"#172b3a"}}>
      <section style={{width:"min(560px,100%)",background:"#fff",border:"1px solid #e3eaee",borderRadius:16,padding:28,boxShadow:"0 12px 40px #102b3a12"}}>
        <a href="/" style={{fontWeight:800,letterSpacing:1,color:"#245b72"}}>INFOHUB</a>
        <h1 style={{fontSize:26,margin:"28px 0 10px"}}>{heading}</h1>
        {state === "checking" && <p>We are securely checking your order with INFOHUB. Please keep this page open.</p>}
        {message && <p style={{color:"#64748b",lineHeight:1.6}}>{message}</p>}
        {state === "paid" && delivery && <>
          <p style={{lineHeight:1.6}}>Thank you. Your payment has been verified and your report is ready.</p>
          <h2 style={{fontSize:18,marginTop:20}}>{delivery.report_title || "Your report"}</h2>
          <p style={{color:"#64748b"}}>Order: {orderId} · {delivery.currency || "USD"} {Number(delivery.amount || 0).toFixed(2)}</p>
          <a href={delivery.download_url} style={{display:"block",textAlign:"center",background:"#0e8f83",color:"#fff",padding:14,borderRadius:10,fontWeight:700,marginTop:20}} target="_blank" rel="noreferrer">Download PDF</a>
          <p style={{fontSize:12,color:"#64748b",marginTop:12}}>This secure download link expires in 15 minutes{delivery.expires_at ? " (at "+new Date(delivery.expires_at).toLocaleTimeString()+")" : ""}.</p>
          <button onClick={() => void verify(true)} disabled={busy} style={{border:0,background:"transparent",color:"#245b72",fontWeight:700,padding:"10px 0",cursor:"pointer"}}>Get fresh download link</button>
        </>}
        {(state === "pending" || state === "failed" || state === "dropped") && <button onClick={() => void verify()} disabled={busy} style={{border:0,background:"#245b72",color:"#fff",padding:"12px 18px",borderRadius:9,fontWeight:700,marginTop:14,cursor:"pointer"}}>{busy ? "Checking…" : "Check payment again"}</button>}
        {state === "missing" && <p style={{marginTop:18}}><a href="/" style={{color:"#245b72",fontWeight:700}}>Return to INFOHUB</a></p>}
        <p style={{fontSize:11,color:"#94a3b8",marginTop:28}}>INFOHUB never releases a report until payment is verified by the server.</p>
      </section>
    </main>
  );
}
