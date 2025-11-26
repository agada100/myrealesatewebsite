import { useLocation, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const Checkout = () => {
  const query = useQuery();
  const navigate = useNavigate();
  const propertyId = query.get("propertyId") || "";
  const title = query.get("title") || "Property Checkout";
  const { getAuthHeaders } = useAuth();

  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePay = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name || !card || !expiry || !cvv) {
      toast.error("Please complete all card details");
      return;
    }
    setLoading(true);
    // attempt server payment initiation if authenticated, otherwise fallback to local simulation
    try {
      const headers = (await getAuthHeaders?.()) || {};
      const API = (import.meta as any).env?.VITE_API_BASE || "http://localhost:4000";
      const resp = await fetch(`${API}/api/payments/initiate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({ amount: null, payerName: name, propertyId }),
      });
      if (resp.ok) {
        const data = await resp.json();
        // navigate to mock checkout page if provided
        if (data?.checkoutUrl) {
          setLoading(false);
          window.location.href = data.checkoutUrl;
          return;
        }
      }
    } catch (e) {
      // ignore and fallback to local simulation
    }

    // fallback local simulation
    setTimeout(() => {
      setLoading(false);
      try {
        const raw = localStorage.getItem("payments");
        const payments = raw ? JSON.parse(raw) : [];
        payments.unshift({ id: `pay-${Date.now()}`, propertyId, title, amount: null, payer: name, timestamp: new Date().toISOString(), status: "success" });
        localStorage.setItem("payments", JSON.stringify(payments));
      } catch (err) {
        // ignore
      }
      toast.success("Payment simulated — success!");
      if (propertyId) navigate(`/property/${propertyId}`);
      else navigate("/properties");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold mb-6">Checkout — {title}</h1>
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handlePay} className="max-w-md mx-auto space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name on Card</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Cardholder name" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Card Number</label>
                <Input value={card} onChange={(e) => setCard(e.target.value)} placeholder="4242 4242 4242 4242" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Expiry</label>
                  <Input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" />
                </div>
                <div className="w-28">
                  <label className="block text-sm font-medium mb-1">CVV</label>
                  <Input value={cvv} onChange={(e) => setCvv(e.target.value)} placeholder="123" />
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit" className="w-full" disabled={loading}>{loading ? "Processing…" : "Pay Now"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Checkout;
