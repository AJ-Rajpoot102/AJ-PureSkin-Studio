// Modified for the independent student store template.
// components/footer.tsx
import { storeConfig } from "@/lib/store-config";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { FaTiktok } from "react-icons/fa6";

// ✅ Ecommerce Store contact (Pakistan)
const DISPLAY_PHONE = storeConfig.phone;
const WHATSAPP_NUMBER = storeConfig.whatsapp; // demo phone in international format (no +)
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`;

const EMAIL = storeConfig.email;
const EMAIL_LINK = `mailto:${EMAIL}`;

// ✅ Social links
const FACEBOOK_LINK = storeConfig.facebook;
const INSTAGRAM_LINK = storeConfig.instagram;
const TIKTOK_LINK = storeConfig.tiktok;

// (Optional) Your portfolio
const PORTFOLIO_URL = "https://www.salmandeveloper.xyz/";

export function Footer() {
  return (
    <footer className="mt-8 w-full border-t border-slate-200/70 bg-white/60 backdrop-blur">
      {/* subtle top glow */}
      <div className="pointer-events-none relative h-10 w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-200/60 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {/* Brand */}
          <div className="space-y-3">
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              Ecommerce <span className="text-slate-500">Store</span>
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Premium essentials with simple shopping — trusted orders, clear communication,
              and fast support across Pakistan.
            </p>

            {/* Social */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Connect with us
              </p>
              <div className="mt-2 flex items-center gap-3">
                <a
                  href={FACEBOOK_LINK}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit our Facebook page"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-800 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                >
                  <FaFacebook className="h-4 w-4" />
                </a>

                <a
                  href={INSTAGRAM_LINK}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit our Instagram profile"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-800 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                >
                  <FaInstagram className="h-4 w-4" />
                </a>

                <a
                  href={TIKTOK_LINK}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit our TikTok profile"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-800 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                >
                  <FaTiktok className="h-4 w-4" />
                </a>

                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chat with us on WhatsApp"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-800 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                >
                  <FaWhatsapp className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="grid min-w-0 grid-cols-2 gap-6 text-sm text-slate-700 sm:grid-cols-3">
            <div className="space-y-2">
              <p className="font-semibold text-slate-900">Shop</p>
              <ul className="space-y-1">
                <li>
                  <Link href="/products" className="text-slate-600 hover:text-slate-900 transition-colors">
                    All products
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="text-slate-600 hover:text-slate-900 transition-colors">
                    My orders
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Cart
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-slate-900">Company</p>
              <ul className="space-y-1">
                <li>
                  <Link href="/about" className="text-slate-600 hover:text-slate-900 transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-slate-600 hover:text-slate-900 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 min-w-0 space-y-2 break-words sm:col-span-1">
              <p className="font-semibold text-slate-900">Support</p>
              <ul className="space-y-1">
                <li>
  <Link
    href="/policies"
    className="text-slate-600 hover:text-slate-900 transition-colors"
  >
    Return & Exchange Policy
  </Link>
</li>

                <li>
                  <a
                    href={WHATSAPP_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-600 hover:text-emerald-700 transition-colors"
                  >
                    WhatsApp: {DISPLAY_PHONE}
                  </a>
                </li>
                <li>
                  <a href={EMAIL_LINK} className="text-slate-600 hover:text-slate-900 transition-colors">
                    Email: {EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-200/70 bg-white/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>© {new Date().getFullYear()} Ecommerce Store. All rights reserved.</p>
          <p className="text-center">
            Built by{" "}
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors"
            >
              Salman Developer
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
