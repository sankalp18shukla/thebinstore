"use client";

import { useAdmin } from "@/components/admin/AdminApp";
import ProductEditor, { blankProduct } from "@/components/admin/ProductEditor";

export default function NewProduct() {
  const { db } = useAdmin();
  return <ProductEditor isNew initial={blankProduct(db.stores.map((s) => s.id))} />;
}
