"use client";

import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase/client";
import { BarChart3, ReceiptText } from "lucide-react";
import { AdminEmpty, AdminError, AdminPageHeader } from "@/components/admin/page-header";

type Order = { id: string; productId: string; buyerEmail?: string; amount: number; status: string; paystackRef?: string; createdAt?: string };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [revenue, setRevenue] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function load() {
      setStatus("loading");
      try {
        const token = await auth.currentUser?.getIdToken();
        const res = await fetch("/api/admin/orders", { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setOrders(data.orders);
        setRevenue(data.revenue);
        setStatus("ready");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders");
        setStatus("error");
      }
    }
    load();
  }, [attempt]);

  const stats = [
    { label: "Total paid revenue", value: `₦${revenue.toLocaleString()}`, icon: BarChart3 },
    { label: "Paid orders", value: String(orders.length), icon: ReceiptText },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader eyebrow="Sales" title="Orders & revenue" description="Paystack payments verified by the server." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, icon: Icon }) => (
          <li key={label} className="card p-6">
            <span className="grid h-10 w-10 place-items-center rounded-sm bg-brand-soft text-brand"><Icon size={18} aria-hidden="true" /></span>
            <p className="mt-8 font-display text-4xl font-semibold tabular-nums tracking-[-0.03em]">{status === "loading" ? <span className="skeleton inline-block h-9 w-24 align-middle" /> : value}</p>
            <p className="mt-1 text-sm text-fg-muted">{label}</p>
          </li>
        ))}
      </ul>

      {status === "error" && <AdminError message={error} onRetry={() => setAttempt((a) => a + 1)} />}
      {status === "ready" && orders.length === 0 && <AdminEmpty icon={<ReceiptText size={20} aria-hidden="true" />} title="No paid orders yet" body="Orders appear here as soon as a Paystack payment is verified." />}
      {status !== "error" && (status === "loading" || orders.length > 0) && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <caption className="sr-only">Paid orders</caption>
            <thead className="border-b border-border text-xs uppercase tracking-[0.08em] text-fg-muted">
              <tr><th scope="col" className="p-4 font-medium">Product</th><th scope="col" className="p-4 font-medium">Buyer</th><th scope="col" className="p-4 text-right font-medium">Amount</th><th scope="col" className="p-4 font-medium">Status</th><th scope="col" className="p-4 font-medium">Date</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {status === "loading"
                ? [0, 1, 2].map((i) => <tr key={i}>{[0, 1, 2, 3, 4].map((j) => <td key={j} className="p-4"><div className="skeleton h-4 w-full" /></td>)}</tr>)
                : orders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface-raised">
                      <td className="p-4 font-mono text-xs">{order.productId}</td>
                      <td className="p-4">{order.buyerEmail || "—"}</td>
                      <td className="p-4 text-right font-medium tabular-nums">₦{order.amount.toLocaleString()}</td>
                      <td className="p-4"><span className="inline-flex items-center gap-2 text-sm font-medium capitalize text-success"><span className="status-dot" aria-hidden="true" />{order.status}</span></td>
                      <td className="p-4 text-fg-muted">{order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
