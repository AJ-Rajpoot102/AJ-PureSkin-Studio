// Modified for the independent student store template.
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiBox,
  FiShoppingCart,
  FiPackage,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { MdAdminPanelSettings } from "react-icons/md";
import { readGuestCart } from "@/lib/guest-storage";

export function Navbar() {
  const { data: session, status } = useSession();
  const user = session?.user as any | undefined;
  const isAdmin = user?.role === "ADMIN";
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  // ✅ cart badge count
  const [cartCount, setCartCount] = useState<number>(0);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent background scroll when menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const links = useMemo(
    () => [
      { href: "/", label: "Home", icon: FiHome, match: (p: string) => p === "/" },
      {
        href: "/products",
        label: "Products",
        icon: FiBox,
        match: (p: string) => p.startsWith("/products"),
      },
      {
        href: "/about",
        label: "About",
        icon: undefined,
        match: (p: string) => p.startsWith("/about"),
      },
      {
        href: "/contact",
        label: "Contact",
        icon: undefined,
        match: (p: string) => p.startsWith("/contact"),
      },
    ],
    []
  );

  const navLinkClass = (active: boolean) =>
    [
      "group relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
      "w-full justify-start md:w-auto md:justify-center",
      active
        ? "bg-slate-900 text-white shadow-sm"
        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
    ].join(" ");

  const pillButton =
    "inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98]";

  const primaryButton =
    "inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]";

  // ✅ Load cart count (guest + logged-in)
  const loadCartCount = async () => {
    try {
      // Logged-in → fetch DB cart
      if (status === "authenticated") {
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (!res.ok) {
          setCartCount(0);
          return;
        }
        const data = await res.json().catch(() => ({}));
        const items = Array.isArray(data?.items) ? data.items : [];
        const count = items.reduce(
          (sum: number, item: any) => sum + (Number(item?.quantity) || 0),
          0
        );
        setCartCount(count);
        return;
      }

      // Guest → localStorage
      const guest = readGuestCart();
      const count = guest.reduce((sum, i) => sum + (i.quantity || 0), 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    loadCartCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, pathname]);

  // ✅ Instant update when AddToCartButton writes guest cart
  useEffect(() => {
    const onGuestCartUpdated = () => loadCartCount();
    window.addEventListener("adzify:guest-cart-updated", onGuestCartUpdated);

    // also update if user changes localStorage in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key === "adzify_guest_cart_v1") loadCartCount();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("adzify:guest-cart-updated", onGuestCartUpdated);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const CartBadge = () => {
    if (!cartCount) return null;
    return (
      <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-extrabold text-white shadow-sm">
        {cartCount > 99 ? "99+" : cartCount}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/75 text-slate-900 backdrop-blur-xl">
      <p className="relative bg-slate-900 px-4 py-2 text-center text-sm text-white">
        This ecommerce store is free by Salman Khan
      </p>
      {/* subtle top glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-40 bg-gradient-to-b from-slate-200/60 to-transparent" />

      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-10 w-10 sm:h-12 sm:w-12">
            <Image
              src="/store-logo.svg"
              alt="Ecommerce Store logo"
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
              priority
            />
          </div>
          <div className="leading-tight">
            <p className="text-base sm:text-lg font-extrabold tracking-tight">
              Ecommerce <span className="text-slate-500">Store</span>
            </p>
            <p className="hidden text-xs text-slate-500 sm:block">
              Premium essentials • simple shopping
            </p>
          </div>
        </Link>

        {/* ✅ Desktop nav (HIDDEN on mobile, visible on md+) */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const active = l.match(pathname);
            const Icon = l.icon;
            return (
              <Link key={l.href} href={l.href} className={navLinkClass(active)}>
                <span
                  className={
                    "absolute -left-1 top-1/2 hidden h-2 w-2 -translate-y-1/2 rounded-full md:block transition-all " +
                    (active ? "bg-emerald-500" : "bg-transparent")
                  }
                />
                {Icon ? <Icon className="h-4 w-4" /> : null}
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* ✅ MOBILE + DESKTOP: Cart always visible */}
          <Link href="/cart" className={pillButton + " relative"}>
            <FiShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <CartBadge />
          </Link>

          {/* ✅ MOBILE + DESKTOP: My Orders always visible */}
          <Link href="/orders" className={pillButton}>
            <FiPackage className="h-4 w-4" />
            <span className="hidden sm:inline">My Orders</span>
            <span className="sm:hidden">Orders</span>
          </Link>

          {/* ✅ DESKTOP ONLY: Admin */}
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-900/20 bg-slate-900/5 px-4 py-2 text-sm font-bold text-slate-900 transition-all hover:bg-slate-900/10"
            >
              <MdAdminPanelSettings className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}

          {/* ✅ DESKTOP ONLY: Auth buttons (Login/Register or Username/Logout) */}
          <div className="hidden md:flex items-center gap-2">
            {status === "authenticated" ? (
              <>
                <span className="hidden lg:inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-slate-500">
                  <FiUser className="h-4 w-4" />
                  {user?.name ?? "Account"}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className={primaryButton}
                >
                  <FiLogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={pillButton}>
                  Login
                </Link>
                <Link href="/register" className={primaryButton}>
                  Register
                </Link>
              </>
            )}
          </div>

          {/* ✅ MOBILE ONLY: Hamburger */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/70 p-2 shadow-sm backdrop-blur transition-all hover:shadow-md active:scale-[0.98] md:hidden"
          >
            {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ✅ MOBILE ONLY: overlay + drawer (everything else goes inside) */}
      <div className={"md:hidden " + (mobileOpen ? "pointer-events-auto" : "pointer-events-none")}>
        {/* Overlay */}
        <div
          onClick={() => setMobileOpen(false)}
          className={
            "fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 " +
            (mobileOpen ? "opacity-100" : "opacity-0")
          }
        />

        {/* Drawer */}
        <div
          className={
            "fixed inset-x-0 top-[64px] z-50 mx-auto w-full max-w-6xl px-4 sm:px-6 " +
            "transition-all duration-300 " +
            (mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0")
          }
        >
          <div className="rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur">
            {/* ✅ Links INSIDE mobile drawer */}
            <div className="flex flex-col gap-1">
              {links.map((l) => {
                const active = l.match(pathname);
                const Icon = l.icon;
                return (
                  <Link key={l.href} href={l.href} className={navLinkClass(active)}>
                    {Icon ? <Icon className="h-4 w-4" /> : null}
                    <span>{l.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="my-3 h-px w-full bg-slate-200" />

            <div className="flex flex-col gap-2">
              {/* ✅ Admin inside drawer (mobile) */}
              {isAdmin && (
                <Link href="/admin" className={pillButton}>
                  <MdAdminPanelSettings className="h-4 w-4" />
                  <span>Admin</span>
                </Link>
              )}

              {/* ✅ Auth inside drawer (mobile) */}
              {status !== "authenticated" ? (
                <>
                  <Link href="/login" className={pillButton}>
                    Login
                  </Link>
                  <Link href="/register" className={primaryButton}>
                    Register
                  </Link>
                </>
              ) : (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className={primaryButton}
                >
                  <FiLogOut className="h-4 w-4" />
                  Logout
                </button>
              )}
            </div>

            <p className="mt-3 text-center text-[11px] text-slate-500">
              {status === "authenticated" ? (
                <span className="inline-flex items-center gap-1">
                  <FiUser className="h-3 w-3" /> {user?.name ?? "Account"}
                </span>
              ) : (
                "Welcome to Ecommerce Store"
              )}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
