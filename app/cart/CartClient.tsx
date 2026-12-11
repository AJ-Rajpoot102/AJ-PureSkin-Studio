"use client";

import { getStockIssue } from "@/lib/stock";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import { HiOutlineShoppingBag } from "react-icons/hi2";
import { FaTruck } from "react-icons/fa";
import { MdOutlinePayment, MdOutlineShield } from "react-icons/md";
import { CartItemsList } from "./CartItemsList";

type CartItemPlain = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    stock: number;
    images: { id: string; url: string }[];
  };
};

type GuestCartItem = { productId: string; quantity: number };

const GUEST_CART_KEY = "adzify_guest_cart_v1";

function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CartClient() {
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated" && !!session;

  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [items, setItems] = useState<CartItemPlain[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load cart: authed -> /api/cart, guest -> localStorage + /api/guest-cart
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setErrorMsg(null);

        if (isAuthed) {
          const res = await fetch("/api/cart", { cache: "no-store" });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            setItems([]);
            setErrorMsg(data?.message || "Failed to load cart.");
            return;
          }
          setItems(data.items || []);
          return;
        }

        // Guest cart
        const guest = readGuestCart();
        if (guest.length === 0) {
          setItems([]);
          return;
        }

        const res = await fetch("/api/guest-cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: guest }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setItems([]);
          setErrorMsg(data?.message || "Failed to load cart.");
          return;
        }

        setItems(data.items || []);
      } catch (e) {
        console.error(e);
        setItems([]);
        setErrorMsg("Failed to load cart. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isAuthed]);

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + it.product.price * it.quantity, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  const hasStockIssues = items.some(item => getStockIssue(item.product.stock, item.quantity) !== null);

  const refreshClientCart = () => {
    // used when guest removes from localStorage
    startTransition(async () => {
      router.refresh();
      // also reload by re-triggering effect: simplest approach
      // (refresh won't rerun useEffect always, so do manual reload)
      try {
        setLoading(true);
        setErrorMsg(null);

        if (isAuthed) {
          const res = await fetch("/api/cart", { cache: "no-store" });
          const data = await res.json().catch(() => ({}));
          setItems(res.ok ? data.items || [] : []);
          return;
        }

        const guest = readGuestCart();
        if (guest.length === 0) {
          setItems([]);
          return;
        }

        const res = await fetch("/api/guest-cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: guest }),
        });
        const data = await res.json().catch(() => ({}));
        setItems(res.ok ? data.items || [] : []);
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-60 w-60 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-60 w-60 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
                <HiOutlineShoppingBag className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Your cart
                </h1>
                <p className="text-xs text-slate-600 sm:text-sm">
                  Review your items before checkout. Cash on Delivery and EasyPaisa are available in Pakistan.
                </p>
              </div>
            </div>

            {itemCount > 0 && (
              <p className="text-xs text-slate-600 sm:text-sm">
                <span className="font-semibold text-emerald-700">{itemCount}</span>{" "}
                item{itemCount > 1 ? "s" : ""} in cart
              </p>
            )}
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-600">Loading cart...</p>
          ) : errorMsg ? (
            <p className="mt-6 text-sm text-rose-600">{errorMsg}</p>
          ) : items.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center shadow-sm backdrop-blur">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
                <HiOutlineShoppingBag className="h-7 w-7" />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 sm:text-base">
                  Your cart is empty
                </p>
                <p className="max-w-sm text-xs text-slate-600 sm:text-sm">
                  Explore the collection and add your favorite products to your cart.
                </p>
              </div>

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] sm:text-sm"
              >
                <HiOutlineShoppingBag className="h-4 w-4" />
                <span>Shop skincare</span>
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <CartItemsList
                items={items}
                mode={isAuthed ? "auth" : "guest"}
                onGuestCartChanged={refreshClientCart}
                disabled={isPending}
              />

              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5">
                  <h2 className="mb-3 text-sm font-semibold text-slate-900 sm:text-base">
                    Order summary
                  </h2>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        Rs. {subtotal.toLocaleString("en-PK")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="flex items-center gap-1 text-slate-600">
                        <FaTruck className="h-3 w-3 text-emerald-700" />
                        Shipping
                      </span>
                      <span className="text-[11px] text-slate-500 sm:text-xs">
                        Confirmed after order
                      </span>
                    </div>

                    <div className="mt-2 flex items-start gap-2 rounded-xl bg-white/60 px-3 py-2 text-[11px] text-slate-600 shadow-sm backdrop-blur sm:text-xs">
                      <MdOutlineShield className="mt-0.5 h-4 w-4 text-emerald-700" />
                      <span>
                        We&apos;ll confirm your address & shipping on WhatsApp before finalizing.
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    {hasStockIssues ? <div className="space-y-3"><p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">Some products are unavailable or exceed current stock. Remove or update them before checkout.</p><button type="button" disabled className="min-h-11 w-full rounded-full bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500">Checkout unavailable</button></div> : <Link
                      href="/checkout"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
                    >
                      <MdOutlinePayment className="h-4 w-4" />
                      <span>Proceed to checkout</span>
                    </Link>}

                    <p className="mt-2 text-[11px] text-slate-500">
                      Choose COD or EasyPaisa on the next step.
                    </p>
                  </div>
                </div>

                <div className="space-y-1 rounded-2xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-600 shadow-sm backdrop-blur sm:text-xs">
                  <p className="font-semibold text-slate-900">
                    Need help with your order?
                  </p>
                  <p>
                    If anything looks wrong (quantity, product, address), message us on WhatsApp
                    after placing the order — we’ll fix it quickly.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
