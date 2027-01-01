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

type ViewState = "checking" | "paid" | "failed" | "dropped" | "expired" | "pending" | "missing";

const endpoint = "https://ncqmobotyjvbqxbuzepy.supabase.co/functions/v1/deliver-report";

export default function PaymentStatusPage() {
  const [orderId, setOrderId] = useState("");
  const [state, setState] = useState<ViewState>("checking");
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const verify = useCallback(async () => {
    if (!orderId.trim()) {
      setState("missing");
      setMessage("No order ID was provided. Please return to INFOHUB and contact support if you completed checkout.");
      return;
    }

    setBusy(true);
    setState("checking");
    setMessage("");
    setDelivery(null);

    const started = Date.now();
    try {
      while (Date.now() - started < 15000) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id: orderId }),
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({} as Delivery)) as Delivery;
        const status = String(data.status || "").trim().toUpperCase();

        // The server response is the only authority for payment and download access.
        if (status === "PAID") {
          if (response.ok && data.ok === true && typeof data.download_url === "string" && data.download_url.trim()) {
            setDelivery(data);
            setState("paid");
            return;
          }
          setMessage("Payment is marked as paid. Your secure download link is being prepared; please refresh shortly.");
          setState("pending");
          return;
        }

        if (status === "FAILED") {
          setState("failed");
          setMessage(data.message || data.error || "Payment was not completed. You can try checking the order again.");
          return;
        }

        if (status === "USER_DROPPED") {
          setState("dropped");
          setMessage(data.message || data.error || "Checkout was cancelled or closed before payment was completed.");
          return;
        }

        if (status === "EXPIRED" || status === "TERMINATED") {
          setState("expired");
          setMessage(data.message || data.error || "This payment session has expired or was terminated. Please start a new order from INFOHUB.");
          return;
        }

        if (status === "ORDER_NOT_FOUND" || status === "NOT_FOUND" || response.status === 404) {
          setState("missing");
          setMessage(data.message || data.error || "We could not find an order matching this ID.");
          return;
        }

        // PENDING may be returned with HTTP 403; keep checking, but never unlock a file.
        if (status !== "PENDING" && !response.ok) {
          setMessage(data.message || data.error || "The order is still being checked. Please refresh in a moment.");
        }
        await new Promise(resolve => setTimeout(resolve, 2500));
      }

      setState("pending");
      setMessage("Verifying payment... Your order is not confirmed yet. Please refresh manually in a moment. Do not pay again while this order is pending.");
    } catch {
      setState("pending");
      setMessage("We could not reach the payment verification service. Please refresh to check the order again.");
    } finally {
      setBusy(false);
    }
  }, [orderId]);

  useEffect(() => {
    setOrderId(new URLSearchParams(window.location.search).get("order_id") || "");
  }, []);

  useEffect(() => {
    if (orderId) void verify();
    else setState("missing");
  }, [orderId, verify]);

  const heading =
    state === "paid" ? "Payment successful" :
    state === "failed" ? "Payment failed" :
    state === "dropped" ? "Checkout cancelled" :
    state === "expired" ? "Payment session expired" :
    state === "missing" ? "Order not found" :
    state === "pending" ? "Verifying payment..." :
    "Verifying payment...";

  return (
    <main style={{minHeight:"100vh",background:"#f5f8fa",display:"grid",placeItems:"center",padding:20,fontFamily:"Arial,sans-serif",color:"#172b3a"}}>
      <section style={{width:"min(560px,100%)",background:"#fff",border:"1px solid #e3eaee",borderRadius:16,padding:28,boxShadow:"0 12px 40px #102b3a12"}}>
        <a href="/" style={{fontWeight:800,letterSpacing:1,color:"#245b72"}}>INFOHUB</a>
        <h1 style={{fontSize:26,margin:"28px 0 10px"}}>{heading}</h1>
        {state === "checking" && <p>We are securely checking your order with INFOHUB. Please keep this page open.</p>}
        {message && <p role="status" style={{color:"#64748b",lineHeight:1.6}}>{message}</p>}
        {state === "paid" && delivery && <>
          <p style={{lineHeight:1.6}}>Thank you. Your payment has been verified by INFOHUB and your report is ready.</p>
          <h2 style={{fontSize:18,marginTop:20}}>{delivery.report_title || "Your report"}</h2>
          <p style={{color:"#64748b"}}>Order: {orderId} · {delivery.currency || "USD"} {Number(delivery.amount || 0).toFixed(2)}</p>
          <a href={delivery.download_url} style={{display:"block",textAlign:"center",background:"#0e8f83",color:"#fff",padding:14,borderRadius:10,fontWeight:700,marginTop:20}} target="_blank" rel="noreferrer">Download PDF</a>
          <p style={{fontSize:12,color:"#64748b",marginTop:12}}>Link expires in 15 minutes{delivery.expires_at ? " (at "+new Date(delivery.expires_at).toLocaleTimeString()+")" : ""}.</p>
          <button onClick={() => void verify()} disabled={busy} style={{border:0,background:"transparent",color:"#245b72",fontWeight:700,padding:"10px 0",cursor:"pointer"}}>{busy ? "Getting link..." : "Get Fresh Download Link"}</button>
        </>}
        {(state === "pending" || state === "failed" || state === "dropped" || state === "expired") && <button onClick={() => void verify()} disabled={busy} style={{border:0,background:"#245b72",color:"#fff",padding:"12px 18px",borderRadius:9,fontWeight:700,marginTop:14,cursor:"pointer"}}>{busy ? "Checking..." : "Refresh order status"}</button>}
        {state === "missing" && <p style={{marginTop:18}}><a href="/" style={{color:"#245b72",fontWeight:700}}>← Back to INFOHUB</a></p>}
        <p style={{fontSize:11,color:"#94a3b8",marginTop:28}}>INFOHUB never releases a report until payment and download access are verified by the server.</p>
      </section>
    </main>
  );
}
