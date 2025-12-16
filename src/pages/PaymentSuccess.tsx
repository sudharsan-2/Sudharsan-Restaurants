import { useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const order_id = params.get("order_id");

  useEffect(() => {
    if (!order_id) return;

    fetch("http://localhost:4242/update-order-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id }),
    })
      .then(() => toast.success("Order confirmed!"))
      .catch(() => toast.error("Could not update order"));
  }, [order_id]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <h1 className="text-3xl font-bold text-green-600">Payment Successful!</h1>

        <Link to="/orders">
          <Button className="mt-6 w-full">View My Orders</Button>
        </Link>
      </main>

      <Footer />
    </div>
  );
}
