// Modified for the independent student store template.
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const mobileOpen = mobilePath === pathname;
  const setMobileOpen = (value: boolean | ((open: boolean) => boolean)) => {
    const open = typeof value === "function" ? value(mobileOpen) : value;
    setMobilePath(open ? pathname : null);
  };
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    menuPanel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        const controls = [menuButton.current, ...Array.from(menuPanel.current?.querySelectorAll<HTMLElement>("a, button") ?? [])].filter((element): element is HTMLElement => element !== null);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1280) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  // ✅ cart badge count
  const [cartCount, setCartCount] = useState<number>(0);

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
      "group relative inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium transition-all",
      "w-full justify-start xl:w-auto xl:justify-center",
      active
        ? "bg-slate-900 text-white shadow-sm"
        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
    ].join(" ");

  const pillButton =
    "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-2.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98]";

  const primaryButton =
    "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]";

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
    const frame = window.requestAnimationFrame(() => { void loadCartCount(); });
    return () => window.cancelAnimationFrame(frame);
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


  return (
    <>
    <header className="store-header sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white text-slate-900 shadow-sm">
      {/* subtle top glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-40 bg-gradient-to-b from-slate-200/60 to-transparent" />

      <div className="store-header-row relative mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="relative h-11 w-11 shrink-0 sm:h-14 sm:w-14">
            <Image
              src="/softskin-logo.svg"
              alt="AJ Pureskin Studio logo"
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
              priority
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-sm sm:text-lg font-extrabold tracking-tight">
              Softskin.store
            </p>
            <p className="store-tagline hidden text-xs text-slate-500 md:block">
              Beauty & skincare
            </p>
          </div>
        </Link>

        {/* ✅ Desktop navigation appears when there is room for all actions */}
        <nav className="hidden xl:flex items-center gap-1">
          {links.map((l) => {
            const active = l.match(pathname);
            const Icon = l.icon;
            return (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className={navLinkClass(active)}>
                <span
                  className={
                    "absolute -left-1 top-1/2 hidden h-2 w-2 -translate-y-1/2 rounded-full xl:block transition-all " +
                    (active ? "bg-pink-500" : "bg-transparent")
                  }
                />
                {Icon ? <Icon className="h-4 w-4" /> : null}
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* ✅ MOBILE + DESKTOP: Cart always visible */}
          <Link href="/cart" aria-label="Shopping cart" className={pillButton + " relative max-sm:w-11 max-sm:px-0"}>
            <FiShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <CartBadge count={cartCount} />
          </Link>

          {/* ✅ MOBILE + DESKTOP: My Orders always visible */}
          <Link href="/orders" aria-label="My orders" className={pillButton + " max-sm:w-11 max-sm:px-0"}>
            <FiPackage className="h-4 w-4" />
            <span className="hidden sm:inline">My Orders</span>

          </Link>

          {/* ✅ DESKTOP ONLY: Admin */}
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden xl:inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-slate-900/20 bg-slate-900/5 px-3 py-2.5 text-sm font-bold text-slate-900 transition-all hover:bg-slate-900/10"
            >
              <MdAdminPanelSettings className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}

          {/* ✅ DESKTOP ONLY: Auth buttons (Login/Register or Username/Logout) */}
          <div className="hidden xl:flex items-center gap-2">
            {status === "authenticated" ? (
              <>
                <span className="hidden 2xl:inline-flex max-w-36 truncate items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-slate-500">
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
                <Link href="/login" onClick={() => setMobileOpen(false)} className={pillButton}>
                  Login
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className={primaryButton}>
                  Register
                </Link>
              </>
            )}
          </div>

          {/* ✅ MOBILE ONLY: Hamburger */}
          <button
            type="button"
            ref={menuButton}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/70 shadow-sm backdrop-blur transition-all hover:shadow-md active:scale-[0.98] xl:hidden"
          >
            {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" ref={menuPanel} className="store-mobile-menu absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-slate-200 bg-white p-4 shadow-xl xl:hidden">
          <div className="mx-auto max-w-7xl sm:px-2 lg:px-4">
            {/* ✅ Links INSIDE mobile drawer */}
            <div className="store-mobile-links flex flex-col gap-1">
              {links.map((l) => {
                const active = l.match(pathname);
                const Icon = l.icon;
                return (
                  <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className={navLinkClass(active)}>
                    {Icon ? <Icon className="h-4 w-4" /> : null}
                    <span>{l.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="my-3 h-px w-full bg-slate-200" />

            <div className="store-mobile-account flex flex-col gap-2">
              {/* ✅ Admin inside drawer (mobile) */}
              {isAdmin && (
                <Link href="/admin" onClick={() => setMobileOpen(false)} className={pillButton}>
                  <MdAdminPanelSettings className="h-4 w-4" />
                  <span>Admin</span>
                </Link>
              )}

              {/* ✅ Auth inside drawer (mobile) */}
              {status !== "authenticated" ? (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className={pillButton}>
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className={primaryButton}>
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
                "Welcome to Softskin.store"
              )}
            </p>
          </div>
        </div>
      )}
    </header>
    {mobileOpen && <button type="button" aria-label="Close navigation" tabIndex={-1} onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-slate-950/30 xl:hidden" />}
    </>
  );
}

function CartBadge({ count }: { count: number }) {
    if (!count) return null;
    return (
      <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-extrabold text-white shadow-sm">
        {count > 99 ? "99+" : count}
      </span>
    );
}
