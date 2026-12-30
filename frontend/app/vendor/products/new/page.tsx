"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import VendorSidebar from "@/components/vendor/vendor-sidebar";
import VendorTopbar from "@/components/vendor/vendor-topbar";
import ProductBasicInfo from "@/components/vendor/product/product-basic-info";
import MediaUploader from "@/components/vendor/product/media-uploader";
import CategorySelector from "@/components/vendor/product/category-selector";
import PricingCard from "@/components/vendor/product/pricing-card";
import InventoryCard from "@/components/vendor/product/inventory-card";
import SpecificationsCard, { SpecificationRow } from "@/components/vendor/product/specifications-card";
import VariantManager, { GeneratedVariant } from "@/components/vendor/product/variant-manager";
import ShippingCard, { ShippingPolicyOption } from "@/components/vendor/product/shipping-card";
import PoliciesCard from "@/components/vendor/product/policies-card";
import MarketingCard, { CampaignOption } from "@/components/vendor/product/marketing-card";
import SeoCard from "@/components/vendor/product/seo-card";
import PublishPanel from "@/components/vendor/product/publish-panel";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, AlertCircle } from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";

export default function AddProductPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Basic Information");

  const [productData, setProductData] = useState({
    name: "",
    brand: "",
    description: "",
    category: "",
    price: 0,
    costPrice: 0,
    stock: 0,
    sku: "",
  });
  const [shortDescription, setShortDescription] = useState<string>("");
  const [productType, setProductType] = useState<string>("Physical Product");
  const [tags, setTags] = useState<string[]>([]);
  const [slug, setSlug] = useState<string>("");
  const [vendorCategories, setVendorCategories] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<GeneratedVariant[]>([]);
  const [availablePolicies, setAvailablePolicies] = useState<ShippingPolicyOption[]>([]);
  const [selectedPolicyIds, setSelectedPolicyIds] = useState<string[]>([]);

  // Policy Dropdowns State
  const [refundPolicies, setRefundPolicies] = useState<any[]>([]);
  const [returnPolicies, setReturnPolicies] = useState<any[]>([]);
  const [warrantyPolicies, setWarrantyPolicies] = useState<any[]>([]);
  const [storePolicies, setStorePolicies] = useState<any[]>([]);
  const [privacyPolicies, setPrivacyPolicies] = useState<any[]>([]);

  const [selectedRefundPolicyId, setSelectedRefundPolicyId] = useState<string | null>(null);
  const [selectedReturnPolicyId, setSelectedReturnPolicyId] = useState<string | null>(null);
  const [selectedWarrantyPolicyId, setSelectedWarrantyPolicyId] = useState<string | null>(null);
  const [selectedStorePolicyId, setSelectedStorePolicyId] = useState<string | null>(null);
  const [selectedPrivacyPolicyId, setSelectedPrivacyPolicyId] = useState<string | null>(null);

  const [availableCampaigns, setAvailableCampaigns] = useState<CampaignOption[]>([]);
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>([]);
  const [isFeatured, setIsFeatured] = useState<boolean>(false);
  const [seoTitle, setSeoTitle] = useState<string>("");
  const [seoDescription, setSeoDescription] = useState<string>("");
  const [seoKeywords, setSeoKeywords] = useState<string>("");
  const [weight, setWeight] = useState<number>(0);
  const [dimensions, setDimensions] = useState<{ length?: number; width?: number; height?: number }>({});
  const [specRows, setSpecRows] = useState<SpecificationRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMarketingData() {
      try {
        const [policiesRes, campaignsRes, storePoliciesRes, storeRes] = await Promise.all([
          apiFetch("/api/vendor/shipping-policies"),
          apiFetch("/api/vendor/campaigns"),
          apiFetch("/api/vendor/policies"),
          apiFetch("/api/vendor/store"),
        ]);
        if (policiesRes.ok) {
          const data = await policiesRes.json();
          setAvailablePolicies(data.policies || []);
          const activeIds = (data.policies || []).filter((p: any) => p.isActive).map((p: any) => p.id);
          setSelectedPolicyIds(activeIds);
        }
        if (campaignsRes.ok) {
          const cData = await campaignsRes.json();
          setAvailableCampaigns(cData.campaigns || []);
        }
        if (storePoliciesRes.ok) {
          const pData = await storePoliciesRes.json();
          if (pData.policies) {
            setRefundPolicies(pData.policies.refund || []);
            setReturnPolicies(pData.policies.return || []);
            setWarrantyPolicies(pData.policies.warranty || []);
            setStorePolicies(pData.policies.generalStore || []);
            setPrivacyPolicies(pData.policies.privacy || []);
          }
        }
        if (storeRes.ok) {
          const sData = await storeRes.json();
          const storeObj = sData.store || sData;
          const assignedCategories = Array.isArray(storeObj.categories)
            ? storeObj.categories.map((c: any) => c.name).filter(Boolean)
            : [];
          if (assignedCategories.length === 0 && storeObj.category) {
            assignedCategories.push(storeObj.category);
          }
          setVendorCategories(assignedCategories);
          if (assignedCategories.length === 1) {
            setProductData((prev) => ({ ...prev, category: assignedCategories[0] }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch marketing and store data:", err);
      }
    }
    loadMarketingData();
  }, []);

  const submitProduct = async (status: "DRAFT" | "ACTIVE") => {
    setSaving(true);
    setSaveError(null);

    if (!productData.name.trim()) {
      setSaveError("Please enter a product name.");
      setSaving(false);
      return;
    }
    if (!productData.price || productData.price <= 0) {
      setSaveError("Please enter a valid selling price greater than 0.");
      setSaving(false);
      return;
    }

    try {
      const specifications: Record<string, string | string[]> = {};
      specRows.forEach((row) => {
        const key = row.key.trim();
        const value = row.value.trim();
        if (key && value) specifications[key] = value;
      });
      if (productType.trim()) specifications.productType = productType.trim();
      if (tags.length > 0) specifications.tags = tags;

      const cleanedDimensions: Record<string, number> = {};
      if (dimensions.length && dimensions.length > 0) cleanedDimensions.length = dimensions.length;
      if (dimensions.width && dimensions.width > 0) cleanedDimensions.width = dimensions.width;
      if (dimensions.height && dimensions.height > 0) cleanedDimensions.height = dimensions.height;

      const res = await apiFetch("/api/vendor/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: productData.name.trim(),
          brand: productData.brand.trim(),
          description: productData.description.trim(),
          shortDescription: shortDescription.trim(),
          sku: productData.sku.trim(),
          price: productData.price,
          stock: productData.stock,
          categoryName: productData.category.trim() || undefined,
          images,
          variants,
          weight: weight > 0 ? weight : null,
          dimensions: cleanedDimensions,
          shippingPolicyIds: selectedPolicyIds,
          refundPolicyId: selectedRefundPolicyId,
          returnPolicyId: selectedReturnPolicyId,
          warrantyPolicyId: selectedWarrantyPolicyId,
          storePolicyId: selectedStorePolicyId,
          privacyPolicyId: selectedPrivacyPolicyId,
          campaignIds: selectedCampaignIds,
          specifications,
          seoTitle: seoTitle.trim(),
          seoDescription: seoDescription.trim(),
          seoKeywords: seoKeywords.trim(),
          slug: slug.trim() || undefined,
          isFeatured,
          status,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to create product");
      }
      router.push("/vendor/products");
    } catch (e: any) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = () => submitProduct("DRAFT");
  const handlePublish = () => submitProduct("ACTIVE");

  const sections = [
    "Basic Information",
    "Media",
    "Category",
    "Pricing",
    "Inventory",
    "Specifications",
    "Variants",
    "Shipping",
    "Marketing & Labels",
    "SEO",
  ];

  const scrollToSection = (section: string) => {
    setActiveSection(section);
    const id = `section-${section.toLowerCase().replace(/\s+/g, "-")}`;
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -70;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <VendorSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <VendorTopbar
          onMenuClick={() => setSidebarOpen(true)}
          breadcrumbs={[
            { label: "Dashboard", href: "/vendor" },
            { label: "Products", href: "/vendor/products" },
            { label: "Add Product" },
          ]}
        />

        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b shadow-sm p-2 overflow-x-auto">
          <div className="flex gap-2 max-w-7xl mx-auto px-4 min-w-max">
            {sections.map((section) => {
              const isActive = activeSection === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => scrollToSection(section)}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  {section}
                </button>
              );
            })}
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-8">
            <Link href="/vendor/products">
              <Button variant="ghost" className="gap-2 mb-4 text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4" />
                Back to Workspace Catalog
              </Button>
            </Link>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900 mb-0.5">
                  Create Product
                </h1>
                <p className="text-xs text-gray-500 font-medium">
                  Configure specs, media, pricing, stock, marketing campaigns, and shipping terms
                </p>
              </div>
            </div>

            {saveError && (
              <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {saveError}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div id="section-basic-information">
                <ProductBasicInfo
                  name={productData.name}
                  onNameChange={(name) => setProductData((prev) => ({ ...prev, name }))}
                  brand={productData.brand}
                  onBrandChange={(brand) => setProductData((prev) => ({ ...prev, brand }))}
                  description={productData.description}
                  onDescriptionChange={(description) => setProductData((prev) => ({ ...prev, description }))}
                  shortDescription={shortDescription}
                  onShortDescriptionChange={setShortDescription}
                  productType={productType}
                  onProductTypeChange={setProductType}
                  tags={tags}
                  onTagsChange={setTags}
                />
              </div>

              <div id="section-media">
                <MediaUploader onImagesChange={setImages} />
              </div>

              <div id="section-category">
                <CategorySelector
                  category={productData.category}
                  vendorCategories={vendorCategories}
                  onCategoryChange={(category) => setProductData((prev) => ({ ...prev, category }))}
                />
              </div>

              <div id="section-pricing">
                <PricingCard
                  price={productData.price}
                  onPriceChange={(price) => setProductData((prev) => ({ ...prev, price }))}
                />
              </div>

              <div id="section-inventory">
                <InventoryCard
                  stock={productData.stock}
                  onStockChange={(stock) => setProductData((prev) => ({ ...prev, stock }))}
                  sku={productData.sku}
                  onSkuChange={(sku) => setProductData((prev) => ({ ...prev, sku }))}
                />
              </div>

              <div id="section-specifications">
                <SpecificationsCard
                  specifications={specRows}
                  onChangeSpecifications={setSpecRows}
                  weight={weight}
                  onWeightChange={setWeight}
                  dimensions={dimensions}
                  onDimensionsChange={setDimensions}
                />
              </div>

              <div id="section-variants">
                <VariantManager
                  basePrice={productData.price}
                  baseStock={productData.stock}
                  onVariantsChange={setVariants}
                />
              </div>

              <div id="section-shipping" className="space-y-6">
                <ShippingCard
                  availablePolicies={availablePolicies}
                  selectedPolicyIds={selectedPolicyIds}
                  onChangePolicyIds={setSelectedPolicyIds}
                />
                <PoliciesCard
                  refundPolicies={refundPolicies}
                  returnPolicies={returnPolicies}
                  warrantyPolicies={warrantyPolicies}
                  storePolicies={storePolicies}
                  privacyPolicies={privacyPolicies}
                  refundPolicyId={selectedRefundPolicyId}
                  returnPolicyId={selectedReturnPolicyId}
                  warrantyPolicyId={selectedWarrantyPolicyId}
                  storePolicyId={selectedStorePolicyId}
                  privacyPolicyId={selectedPrivacyPolicyId}
                  onChangeRefundPolicyId={setSelectedRefundPolicyId}
                  onChangeReturnPolicyId={setSelectedReturnPolicyId}
                  onChangeWarrantyPolicyId={setSelectedWarrantyPolicyId}
                  onChangeStorePolicyId={setSelectedStorePolicyId}
                  onChangePrivacyPolicyId={setSelectedPrivacyPolicyId}
                />
              </div>

              <div id="section-marketing-&-labels">
                <MarketingCard
                  availableCampaigns={availableCampaigns}
                  selectedCampaignIds={selectedCampaignIds}
                  onChangeCampaignIds={setSelectedCampaignIds}
                />
              </div>

              <div id="section-seo">
                <SeoCard
                  seoTitle={seoTitle}
                  seoDescription={seoDescription}
                  seoKeywords={seoKeywords}
                  slug={slug}
                  onChangeSeoTitle={setSeoTitle}
                  onChangeSeoDescription={setSeoDescription}
                  onChangeSeoKeywords={setSeoKeywords}
                  onChangeSlug={setSlug}
                />
              </div>
            </div>

            <div className="lg:col-span-1">
              <PublishPanel
                onPublish={handlePublish}
                onSaveDraft={handleSaveDraft}
                productData={productData}
                images={images}
                saving={saving}
                isFeatured={isFeatured}
                onIsFeaturedChange={setIsFeatured}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
