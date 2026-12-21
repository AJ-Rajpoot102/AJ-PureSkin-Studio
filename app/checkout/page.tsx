// Modified for the independent student store template.

/* eslint-disable @next/next/no-img-element */
// app/checkout/page.tsx
"use client";

import { getStockIssue } from "@/lib/stock";

import { storeConfig } from "@/lib/store-config";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { uploadImage } from "@/lib/upload-image";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FaMoneyBillWave, FaTruck, FaImage, FaBoxOpen } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import {
  readGuestCart,
  writeGuestCart,
  readGuestOrders,
  writeGuestOrders,
  type GuestOrder,
} from "@/lib/guest-storage";

export const dynamic = "force-dynamic";

type PaymentMethod = "COD" | "EASYPAISA";
type OrderResponse = {
  message?: string;
  id?: string;
  createdAt?: string;
  totalAmount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  status?: string;
  items?: { id?: string; productId?: string; title?: string; quantity?: number; price?: number }[];
};

type CartProduct = {
  id: string;
  title: string;
  price: number;
  stock: number;
  images: { id: string; url: string }[];
};

type CartItem = {
  id: string;
  quantity: number;
  product: CartProduct;
};

const pageVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated" && !!session;

  const router = useRouter();

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    city: "",
    street: "",
    postalCode: "",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(true);

  // load cart summary: authed -> /api/cart, guest -> localStorage -> /api/guest-cart
  useEffect(() => {
    const load = async () => {
      try {
        setCartLoading(true);
        setErrorMsg(null);

        if (isAuthed) {
          const res = await fetch("/api/cart", { cache: "no-store" });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            setErrorMsg(data.message || "Error loading your cart. Please try again.");
            setCartItems([]);
            return;
          }
          setCartItems(data.items || []);
          return;
        }

        // Guest cart
        const guest = readGuestCart();
        if (guest.length === 0) {
          setCartItems([]);
          return;
        }

        const res = await fetch("/api/guest-cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: guest }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrorMsg(data.message || "Error loading your cart. Please try again.");
          setCartItems([]);
          return;
        }

        setCartItems(data.items || []);
      } catch (err) {
        console.error(err);
        setErrorMsg("Error loading your cart. Please try again.");
        setCartItems([]);
      } finally {
        setCartLoading(false);
      }
    };

    load();
  }, [isAuthed]);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const hasStockIssues = cartItems.some(item => getStockIssue(item.product.stock, item.quantity) !== null);

  const total = subtotal; // free delivery

  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingReceipt(true);
      setErrorMsg(null);

      setReceiptUrl(await uploadImage(file, "payment-receipts"));
      setUploadingReceipt(false);
    } catch (err) {
      console.error("Receipt upload exception:", err);
      setErrorMsg("Error uploading receipt image");
      setUploadingReceipt(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (hasStockIssues) { setErrorMsg("Some products are out of stock or exceed current stock. Please update your cart before placing an order."); return; }

    if (!address.fullName || !address.phone || !address.city || !address.street) {
      setErrorMsg("Please fill name, phone, city and street address");
      return;
    }

    if (cartItems.length === 0) {
      setErrorMsg("Your cart is empty. Please add some products first.");
      return;
    }

    if (paymentMethod === "EASYPAISA" && !receiptUrl) {
      setErrorMsg("Please upload EasyPaisa payment screenshot");
      return;
    }

    try {
      setSubmitting(true);

      // For guest orders send minimal items list (productId + quantity)
      const outgoingItems = cartItems.map((it) => ({
        productId: it.product.id,
        quantity: it.quantity,
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          paymentMethod,
          receiptUrl,
          items: isAuthed ? undefined : outgoingItems,
        }),
      });

      const data: OrderResponse = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.message || "Error placing order");
        setSubmitting(false);
        return;
      }

      // ✅ after success
      if (!isAuthed) {
        // 1) Save guest order into localStorage (so /orders shows it)
        const orderFromApi = data;

        const guestOrder: GuestOrder = {
          id: String(orderFromApi.id),
          createdAt: new Date(orderFromApi.createdAt ?? Date.now()).toISOString(),
          totalAmount: Number(orderFromApi.totalAmount ?? total),
          paymentMethod: String(orderFromApi.paymentMethod ?? paymentMethod),
          paymentStatus: String(orderFromApi.paymentStatus ?? "PENDING"),
          status: String(orderFromApi.status ?? "PENDING"),
          items: Array.isArray(orderFromApi.items)
            ? orderFromApi.items.map((it) => ({
                id: String(it.id ?? `${it.productId}-${Math.random()}`),
                title: String(it.title ?? "Item"),
                quantity: Number(it.quantity ?? 1),
                price: Number(it.price ?? 0),
                productId: String(it.productId ?? ""),
              }))
            : outgoingItems.map((it) => {
                const local = cartItems.find((c) => c.product.id === it.productId);
                return {
                  id: `${it.productId}-${Date.now()}`,
                  title: local?.product.title ?? "Item",
                  quantity: it.quantity,
                  price: local?.product.price ?? 0,
                  productId: it.productId,
                };
              }),
        };

        const prev = readGuestOrders();
        writeGuestOrders([guestOrder, ...prev]);

        // 2) Clear guest cart (and update navbar badge)
        writeGuestCart([]);

        // 3) Go to guest orders page (now it will show)
        router.push("/orders");
        return;
      }

      // Logged-in
      router.push("/orders");
    } catch (err) {
      console.error(err);
      setErrorMsg("Error placing order");
      setSubmitting(false);
    }
  };

  return (
    <motion.main
      variants={pageVariants}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm">
              <HiSparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Checkout
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                Complete your delivery details and choose a payment option to place your order with Softskin.store.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-pink-200/60 bg-pink-50/70 px-3 py-1.5 text-[11px] font-semibold text-pink-800 shadow-sm sm:text-xs">
            <FaTruck className="h-3 w-3" />
            <span>Delivery across Pakistan</span>
          </div>
        </div>

        <div className="relative mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="show"
              className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5"
            >
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 sm:text-base">
                <FaTruck className="h-4 w-4 text-pink-600" />
                Delivery address
              </h2>

              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full name
                  </label>
                  <input
                    name="fullName"
                    value={address.fullName}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone (WhatsApp preferred)
                  </label>
                  <input
                    name="phone"
                    value={address.phone}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    placeholder="03xx-xxxxxxx"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    name="city"
                    value={address.city}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    placeholder="Islamabad, Lahore, Karachi..."
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Street / House / Area
                  </label>
                  <textarea
                    name="street"
                    value={address.street}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    rows={3}
                    placeholder="House #, Street, Area, landmark..."
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Postal code (optional)
                  </label>
                  <input
                    name="postalCode"
                    value={address.postalCode}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    placeholder="e.g. 44000"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Notes (optional)
                  </label>
                  <textarea
                    name="notes"
                    value={address.notes}
                    onChange={handleAddressChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-200"
                    rows={2}
                    placeholder="Floor, gate, landmark..."
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="show"
              className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5"
            >
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 sm:text-base">
                <FaMoneyBillWave className="h-4 w-4 text-pink-600" />
                Payment method
              </h2>

              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                    paymentMethod === "COD"
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-white/70 text-slate-800 hover:bg-white"
                  }`}
                >
                  <span
                    className={`text-xs font-semibold uppercase ${
                      paymentMethod === "COD" ? "text-white/80" : "text-slate-600"
                    }`}
                  >
                    Cash on Delivery
                  </span>
                  <p
                    className={`mt-1 text-[11px] ${
                      paymentMethod === "COD" ? "text-white/80" : "text-slate-600"
                    }`}
                  >
                    Pay in cash when the parcel arrives at your doorstep.
                  </p>
                </button>

                {storeConfig.paymentNumber && <button
                  type="button"
                  onClick={() => setPaymentMethod("EASYPAISA")}
                  className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                    paymentMethod === "EASYPAISA"
                      ? "border-pink-300 bg-pink-50/80 shadow-sm"
                      : "border-slate-200 bg-white/70 hover:bg-white"
                  }`}
                >
                  <span className="text-xs font-semibold uppercase text-slate-700">
                    EasyPaisa (prepaid)
                  </span>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Send payment via EasyPaisa and upload screenshot for verification.
                  </p>
                </button>}
              </div>

              <AnimatePresence mode="wait">
                {paymentMethod === "EASYPAISA" && storeConfig.paymentNumber && (
                  <motion.div
                    key="easypaisa"
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.99 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-4 rounded-2xl border border-pink-200 bg-pink-50/60 p-4"
                  >
                    <p className="text-xs font-semibold text-pink-900">
                      EasyPaisa account details
                    </p>
                    <p className="mt-1 text-xs text-pink-900/80">
                      <span className="font-semibold">Number:</span> {storeConfig.paymentNumber}
                    </p>
                    <p className="text-xs text-pink-900/80">
                      <span className="font-semibold">Account title:</span> {storeConfig.paymentTitle}
                    </p>

                    <div className="mt-3 space-y-2">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Upload payment screenshot
                      </label>

                      <motion.label
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-pink-300 bg-white/80 px-4 py-5 text-center text-[11px] text-slate-700 hover:bg-white"
                      >
                        <FaImage className="h-6 w-6 text-pink-600" />
                        <span className="font-semibold">Click to choose image</span>
                        <span className="text-[10px] text-slate-500">
                          JPG/PNG screenshots supported
                        </span>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReceiptChange}
                          className="hidden"
                        />
                      </motion.label>

                      {uploadingReceipt && (
                        <p className="text-[11px] text-slate-600">Uploading receipt...</p>
                      )}

                      {receiptUrl && !uploadingReceipt && (
                        <p className="text-[11px] font-semibold text-pink-700">
                          ✅ Receipt uploaded successfully.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="mt-3 text-[11px] text-slate-600">
                Delivery is <span className="font-semibold">100% free</span> in Pakistan.
              </p>
            </motion.div>

            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {errorMsg}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting || cartLoading || cartItems.length === 0 || hasStockIssues}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaBoxOpen className="h-4 w-4" />
              {submitting
                ? "Placing order..."
                : subtotal > 0
                ? `Place order · Rs. ${total.toLocaleString("en-PK")}`
                : "Place order"}
            </motion.button>
          </form>

          <motion.aside
            variants={cardVariants}
            initial="hidden"
            animate="show"
            className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                  Order summary
                </h2>
                <p className="text-[11px] text-slate-600 sm:text-xs">
                  {cartLoading
                    ? "Loading your cart..."
                    : itemCount > 0
                    ? `${itemCount} item${itemCount > 1 ? "s" : ""} in cart`
                    : "No items in your cart yet."}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-[10px] font-semibold text-pink-800 sm:text-xs">
                <FaTruck className="h-3 w-3" />
                Free delivery
              </span>
            </div>

            {hasStockIssues && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><p className="font-semibold">Some items cannot be ordered.</p><ul className="mt-2 list-inside list-disc space-y-2">{cartItems.filter(item => getStockIssue(item.product.stock, item.quantity)).map(item => <li key={item.id}>{item.product.title}: {getStockIssue(item.product.stock, item.quantity)}</li>)}</ul><a href="/cart" className="mt-3 inline-flex min-h-11 items-center font-semibold underline">Return to cart to remove or update these items</a></div>}
            {!cartLoading && cartItems.length === 0 && (
              <p className="mt-3 text-[11px] text-slate-600 sm:text-xs">
                Your cart is empty. Add some products, then come back here to checkout.
              </p>
            )}

            {!cartLoading && cartItems.length > 0 && (
              <>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-xs sm:text-sm">
                  {cartItems.map((item) => {
                    const img = item.product.images[0]?.url;
                    const lineTotal = item.product.price * item.quantity;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-2"
                      >
                        {img && (
                          <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <img
                              src={img}
                              alt={item.product.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="line-clamp-2 text-[11px] font-semibold text-slate-900 sm:text-xs">
                            {item.product.title}
                          </p>
                          <p className="text-[10px] text-slate-600">
                            {item.quantity} × Rs.{" "}
                            {item.product.price.toLocaleString("en-PK")}
                          </p>
                        </div>
                        <p className="text-[11px] font-bold text-slate-900 sm:text-xs">
                          Rs. {lineTotal.toLocaleString("en-PK")}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-xs text-slate-700 sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold">
                      Rs. {subtotal.toLocaleString("en-PK")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Delivery</span>
                    <span className="font-semibold text-pink-700">Free</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                    <span className="font-semibold text-slate-900">Total</span>
                    <span className="text-base font-extrabold text-slate-900">
                      Rs. {total.toLocaleString("en-PK")}
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      </section>
    </motion.main>
  );
}
