import type { Metadata } from "next";
import { getProductDetails } from "@/lib/data/catalog";
import { ProductDetailView } from "@/components/product/product-detail-view";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductDetails(resolvedParams.id);
  if (!product) {
    return { title: "Product Not Found | AfriCart" };
  }
  const metaDescription =
    (product.shortDescription ? String(product.shortDescription).trim() : "") ||
    (product.description ? String(product.description).replace(/[#*_>`\[\]()]/g, " ").replace(/\s+/g, " ").trim() : "");
  return {
    title: `${product.name} | AfriCart`,
    description: metaDescription ? metaDescription.slice(0, 155) : `View product details for ${product.name} on AfriCart.`,
  };
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const productId = resolvedParams.id;

  const product = await getProductDetails(productId);

  return <ProductDetailView product={product} />;
}
