import Razorpay from "razorpay";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load .env inside /server folder
dotenv.config({ path: './server/.env' });

const app = express();
app.use(cors());
app.use(express.json());

// Debug logs (will show if .env didn't load)
console.log("Loaded Razorpay Key ID:", process.env.RAZORPAY_KEY_ID);
console.log("Loaded Razorpay Secret:", process.env.RAZORPAY_SECRET_KEY ? "✔️ Loaded" : "❌ NOT LOADED");

// VALIDATION – If keys missing → stop server
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_SECRET_KEY) {
  console.error("❌ ERROR: Missing Razorpay environment variables.");
  console.error("👉 Make sure server/.env contains:");
  console.error("RAZORPAY_KEY_ID=your_key_id");
  console.error("RAZORPAY_SECRET_KEY=your_secret_key");
  process.exit(1);
}

// Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET_KEY,
});

// Create Order API
app.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ error: "Amount is required" });
    }

    const options = {
      amount: amount * 100, // Convert to paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);
    console.log("✅ Razorpay Order Created:", order);

    res.json(order);
  } catch (error) {
    console.error("❌ Razorpay Error:", error);
    res.status(500).json({ error: "Failed to create Razorpay order" });
  }
});

// Start Server
app.listen(4242, () => {
  console.log("🚀 Razorpay Server Running at http://localhost:4242");
});
