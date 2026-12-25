import type { Metadata } from "next";
import { getProductDetails } from "@/lib/data/catalog";
import { ProductDetailView } from "@/components/product/product-detail-view";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductDetails(resolvedParams.id);
  if (!product) {
    return { title: "Product Not Found | AfriCart" };
  }
  return {
    title: `${product.name} | AfriCart`,
    description: product.description
      ? String(product.description).slice(0, 155)
      : "Discover product details and shop independent sellers on AfriCart.",
  };
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const productId = resolvedParams.id;

  const product = await getProductDetails(productId);

  return <ProductDetailView product={product} />;
}
