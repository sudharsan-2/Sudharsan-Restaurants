import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  status: string;
  is_bestseller: boolean;
  is_vegetarian: boolean;
  spice_level: number | null;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartState {
  userId: string | null;
  items: CartItem[];
  setUser: (userId: string | null) => void;
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      userId: null,
      items: [],

      // 🔥 NEW — Each user gets separate cart
      setUser: (userId) =>
        set({
          userId,
          items: userId
            ? JSON.parse(localStorage.getItem(`cart-${userId}`) || "[]")
            : [],
        }),

      addItem: (menuItem) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.menuItem.id === menuItem.id
          );

          let newItems;

          if (existingItem) {
            newItems = state.items.map((item) =>
              item.menuItem.id === menuItem.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          } else {
            newItems = [...state.items, { menuItem, quantity: 1 }];
          }

          if (state.userId) {
            localStorage.setItem(`cart-${state.userId}`, JSON.stringify(newItems));
          }

          return { items: newItems };
        });
      },

      removeItem: (itemId) => {
        set((state) => {
          const newItems = state.items.filter(
            (item) => item.menuItem.id !== itemId
          );

          if (state.userId) {
            localStorage.setItem(`cart-${state.userId}`, JSON.stringify(newItems));
          }

          return { items: newItems };
        });
      },

      updateQuantity: (itemId, quantity) => {
        set((state) => {
          let newItems;

          if (quantity <= 0) {
            newItems = state.items.filter(
              (item) => item.menuItem.id !== itemId
            );
          } else {
            newItems = state.items.map((item) =>
              item.menuItem.id === itemId ? { ...item, quantity } : item
            );
          }

          if (state.userId) {
            localStorage.setItem(`cart-${state.userId}`, JSON.stringify(newItems));
          }

          return { items: newItems };
        });
      },

      clearCart: () => {
        set((state) => {
          if (state.userId) {
            localStorage.setItem(`cart-${state.userId}`, JSON.stringify([]));
          }
          return { items: [] };
        });
      },

      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),

      getTotalPrice: () =>
        get().items.reduce(
          (total, item) => total + item.menuItem.price * item.quantity,
          0
        ),
    }),
    {
      name: "sudharsan-cart", // kept but no longer used for final cart storage
    }
  )
);

// Menu categories
export const menuCategories = [
  { id: "biryani", name: "Biryani", icon: "🍚" },
  { id: "starters", name: "Starters", icon: "🍗" },
  { id: "dosa", name: "Dosa & Idli", icon: "🥞" },
  { id: "rice", name: "Rice Items", icon: "🍛" },
  { id: "beverages", name: "Beverages", icon: "☕" },
];
