import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
key: import.meta.env.VITE_RAZORPAY_KEY_ID;

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useCartStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// ------------------------------
// FORM SCHEMA
// ------------------------------
const checkoutSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  pickupTime: z.string().min(1),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, getTotalPrice, clearCart } = useCartStore();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = getTotalPrice();
  const tax = total * 0.05;
  const grandTotal = Math.round(total + tax);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: user?.email || "",
    },
  });

  // ------------------------------
  // Pickup Time Generator
  // ------------------------------
  const getPickupTimeOptions = () => {
    const now = new Date();
    const start = new Date(now.getTime() + 20 * 60000);
    const options: { value: string; label: string }[] = [];

    for (let i = 0; i < 12; i++) {
      const time = new Date(start.getTime() + i * 15 * 60000);
      const h = time.getHours();
      const m = time.getMinutes();
      const label = `${(h % 12) || 12}:${m.toString().padStart(2, "0")} ${
        h >= 12 ? "PM" : "AM"
      }`;

      options.push({ value: time.toISOString(), label });
    }

    return options;
  };

  // ------------------------------
  // RAZORPAY PAYMENT HANDLER (FIXED)
  // ------------------------------
  const handlePayment = async (data: CheckoutFormData) => {
    if (!user) {
      toast.error("Please login to continue");
      navigate("/auth?redirect=/checkout");
      return;
    }

    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1️⃣ Save order into Supabase first
      const orderItems = items.map((i) => ({
        name: i.menuItem.name,
        price: i.menuItem.price,
        quantity: i.quantity,
      }));

      const { data: created, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          customer_name: data.name,
          customer_email: data.email,
          customer_phone: data.phone,
          pickup_time: data.pickupTime,
          notes: data.notes || null,
          items: orderItems,
          subtotal: total,
          tax,
          total: grandTotal,
          status: "pending",
          payment_status: "unpaid",
        })
        .select("id")
        .single();

      if (error) throw error;

      const order_db_id = created.id;

      // 2️⃣ Create Razorpay Order from backend
      const res = await fetch("http://localhost:4242/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: grandTotal }),
      });

      const razorOrder = await res.json();

      if (!razorOrder.id) {
        throw new Error("Razorpay order creation failed");
      }

      // 3️⃣ Razorpay UI options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, // 🔥 MUST MATCH .env
        amount: razorOrder.amount,
        currency: "INR",
        name: "Sudharsan Restaurant",
        description: "Order Payment",
        order_id: razorOrder.id,

        handler: async function (response: any) {
          // Update payment status in Supabase
          await supabase
            .from("orders")
            .update({ payment_status: "paid", status: "confirmed" })
            .eq("id", order_db_id);

          clearCart();
          toast.success("Payment Successful!");
          navigate("/payment-success");
        },

        prefill: {
          name: data.name,
          email: data.email,
          contact: data.phone,
        },

        theme: { color: "#F37254" },
      };

      // 🔥 FIXED: Razorpay instance
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error("Payment failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  // ------------------------------
  // UI Rendering
  // ------------------------------
  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <main className="flex-1 py-8 container">
        <Link to="/cart" className="inline-flex mb-6 text-muted-foreground">
          <ArrowLeft /> Back to Cart
        </Link>

        <h1 className="font-display text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handlePayment)} className="space-y-5">
                  
                  {/* Name */}
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Email + Phone */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Pickup Time */}
                  <FormField
                    control={form.control}
                    name="pickupTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pickup Time *</FormLabel>

                        <Select onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                          </FormControl>

                          <SelectContent>
                            {getPickupTimeOptions().map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Notes */}
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Notes (optional)</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Pay Button */}
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      `Pay ₹${grandTotal}`
                    )}
                  </Button>
                </form>
              </Form>
            </Card>
          </div>

          {/* Order Summary */}
          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold mb-4">Order Summary</h2>

            {items.map((i) => (
              <div key={i.menuItem.id} className="flex justify-between mb-2">
                <span>
                  {i.menuItem.name} × {i.quantity}
                </span>
                <span>₹{i.menuItem.price * i.quantity}</span>
              </div>
            ))}

            <hr className="my-3" />

            <div className="flex justify-between">
              <span>Total:</span>
              <span className="font-bold">₹{grandTotal}</span>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
