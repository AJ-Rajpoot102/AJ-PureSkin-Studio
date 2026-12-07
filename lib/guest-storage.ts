// // lib/guest-storage.ts
// export type GuestCartItem = { productId: string; quantity: number };

// export type GuestOrder = {
//   id: string; // local id
//   createdAt: string;
//   totalAmount: number;
//   paymentMethod: "COD" | "EASYPAISA";
//   paymentStatus: string;
//   status: string;
//   receiptUrl?: string | null;
//   address: {
//     fullName: string;
//     phone: string;
//     city: string;
//     street: string;
//     postalCode?: string;
//     notes?: string;
//   };
//   items: Array<{
//     productId: string;
//     title: string;
//     price: number;
//     quantity: number;
//     imageUrl?: string | null;
//   }>;
// };

// export const GUEST_CART_KEY = "adzify_guest_cart_v1";
// export const GUEST_ORDERS_KEY = "adzify_guest_orders_v1";

// export function readGuestCart(): GuestCartItem[] {
//   if (typeof window === "undefined") return [];
//   try {
//     const raw = localStorage.getItem(GUEST_CART_KEY);
//     const parsed = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// export function writeGuestCart(items: GuestCartItem[]) {
//   if (typeof window === "undefined") return;
//   localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
//   emitGuestCartUpdated();
// }

// export function getGuestCartCount(): number {
//   return readGuestCart().reduce((sum, i) => sum + (i.quantity || 0), 0);
// }

// export function emitGuestCartUpdated() {
//   if (typeof window === "undefined") return;
//   window.dispatchEvent(new Event("adzify:guest-cart-updated"));
// }

// export function readGuestOrders(): GuestOrder[] {
//   if (typeof window === "undefined") return [];
//   try {
//     const raw = localStorage.getItem(GUEST_ORDERS_KEY);
//     const parsed = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// export function pushGuestOrder(order: GuestOrder) {
//   if (typeof window === "undefined") return;
//   const all = readGuestOrders();
//   all.unshift(order);
//   localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(all));
// }
export type GuestCartItem = {
  productId: string;
  quantity: number;
};

export type GuestOrderItem = {
  id: string;
  title: string;
  quantity: number;
  price: number;
  productId: string;
};

export type GuestOrder = {
  id: string;
  createdAt: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  items: GuestOrderItem[];
};

export const GUEST_CART_KEY = "adzify_guest_cart_v1";
export const GUEST_ORDERS_KEY = "adzify_guest_orders_v1";

export function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGuestCart(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  // ✅ notify navbar / UI
  window.dispatchEvent(new Event("adzify:guest-cart-updated"));
}

export function readGuestOrders(): GuestOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGuestOrders(orders: GuestOrder[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(orders));
}
