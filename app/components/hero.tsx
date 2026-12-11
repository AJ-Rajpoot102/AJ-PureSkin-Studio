import Image from "next/image";
import Link from "next/link";
import { FaBoxOpen, FaMoneyBillWave, FaUndoAlt } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi2";

const benefits = [
  { title: "Cash on Delivery", description: "Pay at your doorstep. Simple and trusted for first-time buyers.", icon: FaMoneyBillWave },
  { title: "EasyPaisa", description: "Upload your payment screenshot at checkout for verification.", icon: FaMoneyBillWave },
  { title: "Returns support", description: "Straightforward communication for exchanges and returns.", icon: FaUndoAlt },
];

export function Hero() {
  return (
    <section className="store-hero overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-emerald-50/70 sm:rounded-3xl">
      <div className="store-hero-grid grid items-center gap-7 p-5 sm:gap-10 sm:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:p-12">
        <div className="store-hero-copy min-w-0 text-center lg:text-left">
          <p className="store-hero-badge inline-flex max-w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold leading-relaxed text-slate-600">
            <HiOutlineShoppingBag className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>COD & EasyPaisa · Across Pakistan</span>
          </p>
          <h1 className="store-hero-title mx-auto mt-5 max-w-2xl text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-4xl lg:text-5xl xl:text-6xl">
            Skincare for your everyday routine, <span className="text-emerald-700">made simple.</span>
          </h1>
          <p className="store-hero-description mx-auto mt-5 max-w-lg text-sm leading-7 text-slate-600 sm:text-base lg:mx-0">
            <span className="store-hero-description-full">Softskin.store brings skincare and self-care essentials into your daily routine.
            Shop confidently with Cash on Delivery or EasyPaisa upload verification.</span>
            <span className="store-hero-description-compact">Skincare and self-care essentials, delivered across Pakistan.</span>
          </p>
          <div className="store-hero-actions mt-6 flex flex-col justify-center gap-3 min-[400px]:flex-row lg:justify-start">
            <Link href="/products" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
              <FaBoxOpen className="h-4 w-4 shrink-0" /> Start shopping
            </Link>
            <a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">How it works</a>
          </div>
        </div>
        <div className="store-hero-image mx-auto w-full max-w-[280px] sm:max-w-sm lg:max-w-md">
          <div className="store-hero-image-frame relative aspect-[4/3] overflow-hidden rounded-2xl border border-white bg-white/70 shadow-sm sm:aspect-square sm:rounded-3xl">
            <Image src="/softskin-collection.svg" alt="Skincare bottles and cream jar from Softskin.store" fill priority sizes="(min-width: 1024px) 40vw, (min-width: 600px) and (max-height: 600px) and (orientation: landscape) 32vw, (min-width: 640px) 384px, 280px" className="object-contain p-4 sm:p-6" />
          </div>
        </div>
      </div>
      <div className="store-hero-benefits grid gap-4 border-t border-slate-200/80 bg-white/70 p-5 sm:grid-cols-3 sm:p-6 lg:px-12">
        {benefits.map(({ title, description, icon: Icon }) => (
          <div key={title} className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon className="h-4 w-4" /></span>
            <div><h2 className="text-sm font-semibold text-slate-900">{title}</h2><p className="mt-1 text-xs leading-5 text-slate-600">{description}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
