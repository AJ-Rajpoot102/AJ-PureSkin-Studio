// Modified for the independent student store template.
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/admin/products/new/page.tsx
// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { uploadImage } from "@/lib/upload-image";
// import { HiSparkles } from "react-icons/hi2";
// import {
//   MdCloudUpload,
//   MdImage,
//   MdErrorOutline,
//   MdTag,
// } from "react-icons/md";
// export const dynamic = "force-dynamic";
// export default function AdminNewProductPage() {
//   const router = useRouter();

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [price, setPrice] = useState("");
//   const [stock, setStock] = useState("0");
//   const [tagsInput, setTagsInput] = useState("");
//   const [isFeatured, setIsFeatured] = useState(false);

//   // ✅ store as File[] instead of FileList so we can merge & limit to 5
//   const [files, setFiles] = useState<File[]>([]);
//   const [previews, setPreviews] = useState<string[]>([]);

//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState<string | null>(null);

//   const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const selected = Array.from(e.target.files || []);
//     if (!selected.length) return;

//     setErrorMsg(null);

//     setFiles((prev) => {
//       // merge old + new
//       const merged = [...prev, ...selected];
//       // limit to 5
//       const limited = merged.slice(0, 5);

//       if (merged.length > 5) {
//         setErrorMsg("Maximum 5 images allowed. Extra files were ignored.");
//       }

//       // update previews for the limited set
//       const urls = limited.map((file) => URL.createObjectURL(file));
//       setPreviews(urls);

//       return limited;
//     });

//     // allow re-selecting the same files if needed
//     e.target.value = "";
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setErrorMsg(null);
//     setLoading(true);

//     try {
//       // 1) Upload images to Supabase Storage
//       if (files.length === 0) {
//         setErrorMsg("Please select at least one image.");
//         setLoading(false);
//         return;
//       }

//       const imageUrls: string[] = [];

//       for (let i = 0; i < files.length; i++) {
//         const file = files[i];
//         const fileExt = file.name.split(".").pop();
//         const fileName = `product-${Date.now()}-${i}.${fileExt}`;
//         const filePath = `${fileName}`;

//         const { error: uploadError } = await supabaseBrowserClient.storage
//           .from("products")
//           .upload(filePath, file);

//         if (uploadError) {
//           console.error(uploadError);
//           setErrorMsg("Error uploading images. Please try again.");
//           setLoading(false);
//           return;
//         }

//         const {
//           data: { publicUrl },
//         } = supabaseBrowserClient.storage
//           .from("products")
//           .getPublicUrl(filePath);

//         imageUrls.push(publicUrl);
//       }

//       // 2) Prepare tags (comma-separated, max 10)
//       const tags = tagsInput
//         .split(",")
//         .map((t) => t.trim())
//         .filter((t) => t.length > 0);

//       if (tags.length > 10) {
//         setErrorMsg("Maximum 10 tags allowed.");
//         setLoading(false);
//         return;
//       }

//       // 3) Call our API route to create product in DB
//       const res = await fetch("/api/admin/products", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           title,
//           description,
//           price: Number(price),
//           stock: Number(stock),
//           isFeatured,
//           tags,
//           imageUrls,
//         }),
//       });

//       if (!res.ok) {
//         const data = await res.json().catch(() => ({} as any));
//         setErrorMsg(data.message || "Error creating product.");
//         setLoading(false);
//         return;
//       }

//       router.push("/admin/products");
//     } catch (err) {
//       console.error(err);
//       setErrorMsg("Something went wrong. Please try again.");
//       setLoading(false);
//     }
//   };

//   return (
//     <main className="space-y-5">
//       {/* Header */}
//       <section className="rounded-3xl border border-blue-100 bg-gradient-to-br from-slate-50 via-white to-blue-50 p-5 sm:p-6 shadow-sm">
//         <div className="flex flex-wrap items-center justify-between gap-3">
//           <div className="flex items-center gap-3">
//             <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-700">
//               <HiSparkles className="h-5 w-5" />
//             </span>
//             <div>
//               <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
//                 Add new product
//               </h1>
//               <p className="text-xs sm:text-sm text-slate-500">
//                 Upload images to Supabase and create a product listing for
//                 Softskin.store.
//               </p>
//             </div>
//           </div>
//           <p className="text-[11px] sm:text-xs text-slate-500">
//             You can upload up to{" "}
//             <span className="font-semibold text-blue-700">5</span> images.
//           </p>
//         </div>

//         {/* Error banner */}
//         {errorMsg && (
//           <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm text-red-700">
//             <MdErrorOutline className="mt-0.5 h-4 w-4 flex-shrink-0" />
//             <p>{errorMsg}</p>
//           </div>
//         )}

//         {/* Form */}
//         <form
//           onSubmit={handleSubmit}
//           className="mt-5 grid items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
//         >
//           {/* Left column - main fields */}
//           <div className="space-y-4">
//             <div className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5 shadow-sm space-y-4">
//               <div>
//                 <label className="block text-xs font-semibold text-slate-700 mb-1">
//                   Product title
//                 </label>
//                 <input
//                   className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
//                   value={title}
//                   onChange={(e) => setTitle(e.target.value)}
//                   required
//                   placeholder="e.g. Wireless Earbuds, Mobile Cover, Desk Lamp"
//                 />
//               </div>

//               <div>
//                 <label className="block text-xs font-semibold text-slate-700 mb-1">
//                   Description
//                 </label>
//                 <textarea
//                   className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
//                   rows={4}
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                   placeholder="Short description of the product, key features, material, etc."
//                 />
//               </div>

//               <div className="flex flex-col gap-3 sm:flex-row">
//                 <div className="flex-1">
//                   <label className="block text-xs font-semibold text-slate-700 mb-1">
//                     Price (PKR)
//                   </label>
//                   <input
//                     type="number"
//                     min={0}
//                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
//                     value={price}
//                     onChange={(e) => setPrice(e.target.value)}
//                     required
//                     placeholder="e.g. 1599"
//                   />
//                 </div>
//                 <div className="flex-1">
//                   <label className="block text-xs font-semibold text-slate-700 mb-1">
//                     Stock
//                   </label>
//                   <input
//                     type="number"
//                     min={0}
//                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
//                     value={stock}
//                     onChange={(e) => setStock(e.target.value)}
//                     placeholder="e.g. 10"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs font-semibold text-slate-700 mb-1">
//                   Tags{" "}
//                   <span className="font-normal text-slate-400">(optional)</span>
//                 </label>
//                 <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
//                   <MdTag className="h-4 w-4 text-slate-400" />
//                   <input
//                     className="w-full bg-transparent text-sm text-slate-900 outline-none"
//                     value={tagsInput}
//                     onChange={(e) => setTagsInput(e.target.value)}
//                     placeholder="mobile, cover, budget, gift, etc. (comma separated, max 10)"
//                   />
//                 </div>
//                 <p className="mt-1 text-[11px] text-slate-500">
//                   Tags help customers find products via search and filters.
//                 </p>
//               </div>

//               <div className="flex items-center gap-2 pt-1">
//                 <input
//                   id="isFeatured"
//                   type="checkbox"
//                   checked={isFeatured}
//                   onChange={(e) => setIsFeatured(e.target.checked)}
//                   className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
//                 />
//                 <label
//                   htmlFor="isFeatured"
//                   className="text-xs sm:text-sm text-slate-700"
//                 >
//                   Mark as featured{" "}
//                   <span className="text-[11px] text-slate-500">
//                     (shows on homepage in Featured section)
//                   </span>
//                 </label>
//               </div>
//             </div>
//           </div>

//           {/* Right column - images & preview */}
//           <div className="space-y-4">
//             {/* Upload card */}
//             <div className="rounded-2xl border border-dashed border-blue-200 bg-white/90 p-4 sm:p-5 shadow-sm">
//               <label className="block text-xs font-semibold text-slate-700 mb-2">
//                 Product images
//               </label>

//               <label
//                 htmlFor="productImages"
//                 className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-blue-50 px-4 py-6 text-center transition hover:border-blue-300"
//               >
//                 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/10 text-blue-700">
//                   <MdCloudUpload className="h-5 w-5" />
//                 </div>
//                 <div className="space-y-1">
//                   <p className="text-xs sm:text-sm font-semibold text-slate-900">
//                     Click to upload images
//                   </p>
//                   <p className="text-[11px] text-slate-500">
//                     JPG, PNG, WEBP · You can select multiple files (up to 5)
//                   </p>
//                 </div>
//               </label>

//               <input
//                 id="productImages"
//                 type="file"
//                 multiple
//                 accept="image/*"
//                 onChange={handleFilesChange}
//                 className="hidden"
//               />

//               {files.length > 0 && (
//                 <div className="mt-3 rounded-xl bg-slate-50/70 p-3 text-[11px] text-slate-600 space-y-2">
//                   <p className="flex items-center gap-2 font-semibold text-slate-800">
//                     <MdImage className="h-4 w-4 text-blue-600" />
//                     Selected {files.length} image
//                     {files.length > 1 ? "s" : ""}
//                   </p>
//                   <ul className="max-h-24 space-y-1 overflow-y-auto pr-1">
//                     {files.map((file, idx) => (
//                       <li key={idx} className="truncate">
//                         • {file.name}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               )}
//             </div>

//             {/* Preview thumbnails */}
//             {previews.length > 0 && (
//               <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
//                 <p className="mb-2 text-[11px] font-semibold text-slate-800">
//                   Preview
//                 </p>
//                 <div className="flex flex-wrap gap-2">
//                   {previews.map((src, idx) => (
//                     <div
//                       key={idx}
//                       className="h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-20 sm:w-20"
//                     >
//                       {/* eslint-disable-next-line @next/next/no-img-element */}
//                       <img
//                         src={src}
//                         alt={`Preview ${idx + 1}`}
//                         className="h-full w-full object-cover"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Submit button */}
//             <div className="pt-1">
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-700 to-blue-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:from-blue-600 hover:to-blue-500 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
//               >
//                 {loading ? "Creating product..." : "Create product"}
//               </button>
//             </div>
//           </div>
//         </form>
//       </section>
//     </main>
//   );
// }
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/products/new/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImage } from "@/lib/upload-image";
import { HiSparkles } from "react-icons/hi2";
import { MdCloudUpload, MdImage, MdErrorOutline, MdTag } from "react-icons/md";

export const dynamic = "force-dynamic";

const BUCKET_PRODUCT_IMAGES = "product-images"; // ✅ must match Supabase bucket name

export default function AdminNewProductPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [tagsInput, setTagsInput] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;

    setErrorMsg(null);

    setFiles((prev) => {
      const merged = [...prev, ...selected];
      const limited = merged.slice(0, 5);

      if (merged.length > 5) {
        setErrorMsg("Maximum 5 images allowed. Extra files were ignored.");
      }

      const urls = limited.map((file) => URL.createObjectURL(file));
      setPreviews(urls);

      return limited;
    });

    e.target.value = "";
  };

  const uploadProductImages = async (pickedFiles: File[]) => {
    const imageUrls: string[] = [];

    for (let i = 0; i < pickedFiles.length; i++) {
      const file = pickedFiles[i];

      // ✅ safe extension fallback
      imageUrls.push(await uploadImage(file, BUCKET_PRODUCT_IMAGES));
    }

    return imageUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      // 1) Validate images
      if (files.length === 0) {
        setErrorMsg("Please select at least one image.");
        setLoading(false);
        return;
      }

      // 2) Upload images to Supabase Storage (product-images bucket)
      const imageUrls = await uploadProductImages(files);

      // 3) Prepare tags (comma-separated, max 10)
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      if (tags.length > 10) {
        setErrorMsg("Maximum 10 tags allowed.");
        setLoading(false);
        return;
      }

      // 4) Create product in DB
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          stock: Number(stock),
          isFeatured,
          tags,
          imageUrls,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any));
        setErrorMsg(data.message || "Error creating product.");
        setLoading(false);
        return;
      }

      router.push("/admin/products");
    } catch (err: any) {
      console.error(err);

      // ✅ better error messages
      if (err?.message?.includes("Bucket not found")) {
        setErrorMsg(
          `Bucket not found. Create bucket "${BUCKET_PRODUCT_IMAGES}" in Supabase Storage.`
        );
      } else if (err?.statusCode === "403" || err?.message?.includes("Unauthorized")) {
        setErrorMsg(
          "Upload blocked by Storage policy (RLS). Allow authenticated users to upload in Supabase Storage policies."
        );
      } else {
        setErrorMsg("Something went wrong. Please try again.");
      }

      setLoading(false);
    }
  };

  return (
    <main className="space-y-5">
      {/* Header */}
      <section className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
              <HiSparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Add new product
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Upload images to Supabase and create a product listing for Softskin.store.
              </p>
            </div>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500">
            You can upload up to{" "}
            <span className="font-semibold text-slate-900">5</span> images.
          </p>
        </div>

        {/* Error banner */}
        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm text-red-700">
            <MdErrorOutline className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-5 grid items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        >
          {/* Left column */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur sm:p-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Product title
                </label>
                <input
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Everyday essentials"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of the product, material, size, etc."
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    placeholder="e.g. 2599"
                  />
                </div>

                <div className="flex-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="e.g. 10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tags <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/60 px-3 py-2">
                  <MdTag className="h-4 w-4 text-slate-400" />
                  <input
                    className="w-full bg-transparent text-sm text-slate-900 outline-none"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="women, tote, leather, gift (comma separated)"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Tags help customers find products via search and filters.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="isFeatured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                />
                <label htmlFor="isFeatured" className="text-xs sm:text-sm text-slate-700">
                  Mark as featured{" "}
                  <span className="text-[11px] text-slate-500">
                    (shows on homepage in Featured section)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 shadow-sm backdrop-blur sm:p-5">
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Product images
              </label>

              <label
                htmlFor="productImages"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-4 py-6 text-center transition hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
                  <MdCloudUpload className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">
                    Click to upload images
                  </p>
                  <p className="text-[11px] text-slate-500">
                    JPG, PNG, WEBP · You can select multiple files (up to 5)
                  </p>
                </div>
              </label>

              <input
                id="productImages"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFilesChange}
                className="hidden"
              />

              {files.length > 0 && (
                <div className="mt-3 rounded-xl bg-slate-50/70 p-3 text-[11px] text-slate-600 space-y-2">
                  <p className="flex items-center gap-2 font-semibold text-slate-800">
                    <MdImage className="h-4 w-4 text-slate-900" />
                    Selected {files.length} image{files.length > 1 ? "s" : ""}
                  </p>
                  <ul className="max-h-24 space-y-1 overflow-y-auto pr-1">
                    {files.map((file, idx) => (
                      <li key={idx} className="truncate">
                        • {file.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {previews.length > 0 && (
              <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-3 shadow-sm backdrop-blur">
                <p className="mb-2 text-[11px] font-semibold text-slate-800">
                  Preview
                </p>
                <div className="flex flex-wrap gap-2">
                  {previews.map((src, idx) => (
                    <div
                      key={idx}
                      className="h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-20 sm:w-20"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-slate-800 hover:to-slate-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating product..." : "Create product"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
