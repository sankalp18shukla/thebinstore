"use client";

import { useParams } from "next/navigation";
import { ArrowLeft, PackageX } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminApp";
import ProductEditor from "@/components/admin/ProductEditor";
import { Button, Empty } from "@/components/admin/ui";

export default function EditProduct() {
  const { slug } = useParams<{ slug: string }>();
  const { db } = useAdmin();
  const p = db.products.find((x) => x.slug === slug);
  if (!p)
    return (
      <Empty title="Product not found" icon={PackageX}>
        <p>It may have been deleted or renamed.</p>
        <Button href="/admin/products" variant="outline" className="mt-4">
          <ArrowLeft size={15} /> Back to products
        </Button>
      </Empty>
    );
  return <ProductEditor key={p.slug + p.updatedAt} initial={p} />;
}
