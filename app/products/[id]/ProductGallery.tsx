"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

type GalleryImage = {
  id: string;
  url: string;
};

type ProductGalleryProps = {
  images: GalleryImage[];
  alt: string;
};

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);

  const hasImages = images.length > 0;
  const total = images.length;

  useEffect(() => {
    if (total <= 1) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, 4000);

    return () => clearInterval(timer);
  }, [total]);

  if (!hasImages) {
    return (
      <div className="aspect-square w-full flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-xs text-slate-500">
        No image available
      </div>
    );
  }

  const current = images[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="space-y-3"
    >
      {/* MAIN IMAGE */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
        {/* Counter */}
        <div className="absolute left-3 top-3 z-10 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">
          Image {index + 1} / {total}
        </div>

        {/* Arrows */}
        {total > 1 && (
          <>
            <button
              onClick={() => setIndex((i) => (i - 1 + total) % total)}
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white hover:bg-black/90"
            >
              <HiChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIndex((i) => (i + 1) % total)}
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white hover:bg-black/90"
            >
              <HiChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.url}
            alt={alt}
            className="h-full w-full object-cover object-center"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          />
        </AnimatePresence>
      </div>

      {/* THUMBNAILS */}
      {total > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setIndex(i)}
              className={`aspect-square w-16 overflow-hidden rounded-xl border transition ${
                i === index
                  ? "border-emerald-600 ring-2 ring-emerald-200"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <img
                src={img.url}
                alt={`${alt} ${i + 1}`}
                className="h-full w-full object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
