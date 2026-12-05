// Modified for the independent student store template.
// app/policies/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Return & Exchange Policy | Ecommerce Store",
  description:
    "Read Ecommerce Store return, exchange, refund, shipping, and inspection policy before placing your order.",
};

import PolicyPageClient from "./policy-client";

export default function PoliciesPage() {
  return <PolicyPageClient />;
}
