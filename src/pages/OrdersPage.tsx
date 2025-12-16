import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type OrderItem = { id: string; name: string; quantity: number; price: number };
type Order = {
  id: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  pickup_time?: string | null;
  notes?: string | null;
  created_at: string;
};

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchOrders = async (uid?: string) => {
    if (!uid) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from<Order>("orders")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } else {
      // Ensure items is parsed (if stored as JSON/JSONB)
      const parsed = (data || []).map((o) => ({
        ...o,
        items: (o.items as unknown) as OrderItem[],
      }));
      setOrders(parsed);
    }
    setLoading(false);
  };

  useEffect(() => {
    // initial fetch
    fetchOrders(user?.id);

    // set up realtime subscription for this user's orders
    if (!user?.id) return;

    const channelName = `orders_user_${user.id}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          // NOTE: filter string must follow supabase format
          // We'll rely on server-side routing below to re-fetch on any change,
          // but the channel will listen to all changes and we will check user_id
        },
        (payload) => {
          // If the change is for this user, re-fetch
          const rec = payload?.new ?? payload?.old;
          if (rec && rec.user_id === user.id) {
            fetchOrders(user.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center py-16">
          <div className="text-center">
            <h2 className="text-2xl font-semibold">Please login to view your orders</h2>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-6">My Orders</h2>

        {loading ? (
          <div className="text-center py-12">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg">You have no orders yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4 bg-white shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-lg">Order #{order.id.slice(0, 8)}</div>
                    <div className="text-sm text-muted-foreground">{order.customer_name} • {order.customer_email}</div>
                    <div className="text-sm mt-1">Ordered: {new Date(order.created_at).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">₹{Number(order.total).toFixed(2)}</div>
                    <div className="text-sm mt-1 capitalize">{order.status}</div>
                  </div>
                </div>

                <div className="mt-3">
                  <h4 className="font-medium">Items</h4>
                  <ul className="list-disc ml-6">
                    {order.items?.map((it) => (
                      <li key={it.id}>
                        {it.name} × {it.quantity} ({it.price})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default OrdersPage;
