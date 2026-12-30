// DTOs and Validation Parsers for Vendor Management Module (Store & Vendor Products)

// Store DTOs
export interface UpdateStoreInput {
  name?: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  fullDescription?: string;
  category?: string;
  categories?: string[];
  categorySlugs?: string[];
  businessType?: string;
  logo?: string;
  banner?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
  shippingPolicy?: string;
  returnPolicy?: string;
  refundPolicy?: string;
  privacyPolicy?: string;
  termsConditions?: string;
  supportEmail?: string;
  supportPhone?: string;
  businessHours?: string;
  socialLinks?: Record<string, string>;
  taxId?: string;
  paymentModules?: Array<{
    id?: string;
    name?: string;
    provider?: string;
    accountName?: string;
    accountNumber?: string;
    isDefault?: boolean;
  }>;
  seoTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImage?: string;
  isPublic?: boolean;
  acceptingOrders?: boolean;
  vacationMode?: boolean;
  vacationMessage?: string;
  status?: string;
}

export interface VendorStoreDTO {
  id: string;
  vendorProfileId: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  fullDescription: string | null;
  logo: string | null;
  banner: string | null;
  category: string;
  categories?: { id: string; name: string; slug: string }[];
  categorySlugs?: string[];
  businessType: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  postalCode: string | null;
  shippingPolicy: string | null;
  returnPolicy: string | null;
  refundPolicy: string | null;
  privacyPolicy: string | null;
  termsConditions: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  businessHours: string | null;
  socialLinks: Record<string, string> | null;
  taxId: string | null;
  paymentModules: UpdateStoreInput["paymentModules"] | null;
  seoTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  ogImage: string | null;
  isPublic: boolean;
  acceptingOrders: boolean;
  vacationMode: boolean;
  vacationMessage: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export function normalizeSlug(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeVendorDimensions(value: any): { length?: number; width?: number; height?: number } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const result: { length?: number; width?: number; height?: number } = {};
  for (const key of ["length", "width", "height"] as const) {
    const parsed = Number(value[key]);
    if (Number.isFinite(parsed) && parsed > 0) result[key] = parsed;
  }
  return Object.keys(result).length > 0 ? result : null;
}

export function normalizeVendorSpecifications(value: any): Record<string, any> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const result: Record<string, any> = {};
  for (const [rawKey, rawValue] of Object.entries(value)) {
    const key = String(rawKey ?? "").trim();
    if (!key || key === "shortDescription") continue;
    if (Array.isArray(rawValue)) {
      const values = rawValue.map((item) => String(item ?? "").trim()).filter(Boolean);
      if (values.length > 0) result[key] = values;
    } else if (typeof rawValue === "string" || typeof rawValue === "number" || typeof rawValue === "boolean") {
      const text = String(rawValue).trim();
      if (text) result[key] = text;
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

// Vendor Product DTOs
export interface VendorProductInput {
  name: string;
  brand?: string;
  description?: string;
  shortDescription?: string;
  sku?: string;
  slug?: string;
  price: number;
  categoryName?: string;
  images?: string[];
  stock: number;
  weight?: number | null;
  dimensions?: any;
  specifications?: Record<string, any> | null;
  variants?: any[];
  shippingPolicyIds?: string[];
  refundPolicyId?: string | null;
  returnPolicyId?: string | null;
  warrantyPolicyId?: string | null;
  storePolicyId?: string | null;
  privacyPolicyId?: string | null;
  campaignIds?: string[];
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  isFeatured?: boolean;
  status?: "ACTIVE" | "DRAFT" | "OUT_OF_STOCK";
}

export interface UpdateStockInput {
  productId: string;
  stock: number;
}

export interface VendorProductDTO {
  id: string;
  storeId: string;
  name: string;
  brand: string | null;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  sku: string | null;
  price: number;
  categoryName: string | null;
  images: string[];
  stock: number;
  weight: number | null;
  dimensions?: Record<string, any> | null;
  specifications?: Record<string, any> | null;
  variants?: any[];
  shippingPolicyIds?: string[];
  refundPolicyId?: string | null;
  returnPolicyId?: string | null;
  warrantyPolicyId?: string | null;
  storePolicyId?: string | null;
  privacyPolicyId?: string | null;
  campaignIds?: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  views: number;
  rating: number;
  numReviews: number;
  soldCount: number;
  unitsSold: number;
  isBestSeller: boolean;
  bestSellerScore: number;
  isFeatured: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Parsers
export const UpdateStoreSchema = {
  safeParse: (data: any) => {
    if (!data || typeof data !== "object") {
      return { success: false as const, error: "Invalid payload" };
    }
    if (data.shortDescription !== undefined || data.fullDescription !== undefined) {
      const shortDescription = String(data.shortDescription ?? "").trim();
      const fullDescription = String(data.fullDescription ?? "").trim();
      if (!shortDescription || !fullDescription) {
        return { success: false as const, error: "Short and full store descriptions are required together" };
      }
      if (shortDescription.length > 154) {
        return { success: false as const, error: "Short store description must be 154 characters or fewer" };
      }
    }
    return {
      success: true as const,
      data: {
        ...(data.name !== undefined && { name: String(data.name).trim() }),
        ...(data.slug !== undefined && { slug: String(data.slug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") }),
        ...(data.description !== undefined && { description: String(data.description).trim() }),
        ...(data.shortDescription !== undefined && { shortDescription: String(data.shortDescription).trim() }),
        ...(data.fullDescription !== undefined && { fullDescription: String(data.fullDescription).trim() }),
        ...(data.category !== undefined && { category: String(data.category).trim() }),
        ...(Array.isArray(data.categorySlugs) && { categorySlugs: data.categorySlugs.map((s: any) => String(s).trim()) }),
        ...(Array.isArray(data.categories) && { categories: data.categories.map((s: any) => String(s).trim()) }),
        ...(data.logo !== undefined && { logo: String(data.logo).trim() }),
        ...(data.banner !== undefined && { banner: String(data.banner).trim() }),
        ...(data.email !== undefined && { email: String(data.email).trim() }),
        ...(data.phone !== undefined && { phone: String(data.phone).trim() }),
        ...(data.website !== undefined && { website: String(data.website).trim() }),
        ...(data.address !== undefined && { address: String(data.address).trim() }),
        ...(data.city !== undefined && { city: String(data.city).trim() }),
        ...(data.region !== undefined && { region: String(data.region).trim() }),
        ...(data.country !== undefined && { country: String(data.country).trim() }),
        ...(data.postalCode !== undefined && { postalCode: String(data.postalCode).trim() }),
        ...(data.shippingPolicy !== undefined && { shippingPolicy: String(data.shippingPolicy).trim() }),
        ...(data.returnPolicy !== undefined && { returnPolicy: String(data.returnPolicy).trim() }),
        ...(data.refundPolicy !== undefined && { refundPolicy: String(data.refundPolicy).trim() }),
        ...(data.privacyPolicy !== undefined && { privacyPolicy: String(data.privacyPolicy).trim() }),
        ...(data.termsConditions !== undefined && { termsConditions: String(data.termsConditions).trim() }),
        ...(data.supportEmail !== undefined && { supportEmail: String(data.supportEmail).trim() }),
        ...(data.supportPhone !== undefined && { supportPhone: String(data.supportPhone).trim() }),
        ...(data.businessHours !== undefined && { businessHours: String(data.businessHours).trim() }),
        ...(data.socialLinks !== undefined && { socialLinks: data.socialLinks }),
        ...(data.taxId !== undefined && { taxId: String(data.taxId).trim() }),
        ...(data.paymentModules !== undefined && {
          paymentModules: Array.isArray(data.paymentModules)
            ? data.paymentModules
                .filter((m: any) => m && typeof m === "object")
                .map((m: any) => ({
                  id: m.id ? String(m.id) : undefined,
                  name: String(m.name ?? "").trim(),
                  provider: String(m.provider ?? "").trim(),
                  accountName: String(m.accountName ?? "").trim(),
                  accountNumber: String(m.accountNumber ?? "").trim(),
                  isDefault: Boolean(m.isDefault),
                }))
                .filter((m: any) => m.name && m.accountNumber)
            : [],
        }),
        ...(data.seoTitle !== undefined && { seoTitle: String(data.seoTitle).trim() }),
        ...(data.metaDescription !== undefined && { metaDescription: String(data.metaDescription).trim() }),
        ...(data.metaKeywords !== undefined && { metaKeywords: String(data.metaKeywords).trim() }),
        ...(data.ogImage !== undefined && { ogImage: String(data.ogImage).trim() }),
        ...(data.isPublic !== undefined && { isPublic: Boolean(data.isPublic) }),
        ...(data.acceptingOrders !== undefined && { acceptingOrders: Boolean(data.acceptingOrders) }),
        ...(data.vacationMode !== undefined && { vacationMode: Boolean(data.vacationMode) }),
        ...(data.vacationMessage !== undefined && { vacationMessage: String(data.vacationMessage).trim() }),
        ...(data.status !== undefined && { status: String(data.status).trim() }),
      } as UpdateStoreInput,
    };
  },
};

export const VendorProductSchema = {
  safeParse: (data: any) => {
    if (!data || !data.name || typeof data.name !== "string" || !data.name.trim()) {
      return { success: false as const, error: "Product name is required" };
    }
    const price = parseFloat(data.price);
    if (isNaN(price) || price < 0) {
      return { success: false as const, error: "Valid non-negative price is required" };
    }
    const stock = data.stock !== undefined ? parseInt(data.stock, 10) : 0;

    let weight: number | null | undefined;
    if (data.weight === null || data.weight === "") {
      weight = null;
    } else if (data.weight !== undefined) {
      const parsedWeight = parseFloat(data.weight);
      weight = isNaN(parsedWeight) ? undefined : parsedWeight;
    }

    const shortDescription = data.shortDescription !== undefined
      ? String(data.shortDescription ?? "").trim()
      : undefined;
    if (shortDescription && shortDescription.length > 300) {
      return { success: false as const, error: "Short description must be 300 characters or fewer" };
    }

    return {
      success: true as const,
      data: {
        name: data.name.trim(),
        brand: data.brand !== undefined ? String(data.brand ?? "").trim() : undefined,
        description: data.description !== undefined ? String(data.description ?? "").trim() : undefined,
        shortDescription,
        sku: data.sku !== undefined ? String(data.sku ?? "").trim() : undefined,
        slug: data.slug !== undefined ? normalizeSlug(data.slug) || undefined : undefined,
        price,
        categoryName: data.categoryName !== undefined ? String(data.categoryName ?? "").trim() : undefined,
        images: Array.isArray(data.images) ? data.images : (data.images ? [data.images] : []),
        stock: isNaN(stock) || stock < 0 ? 0 : stock,
        weight,
        dimensions: data.dimensions === undefined ? undefined : normalizeVendorDimensions(data.dimensions),
        specifications: data.specifications === undefined ? undefined : normalizeVendorSpecifications(data.specifications),
        variants: Array.isArray(data.variants) ? data.variants : undefined,
        shippingPolicyIds: Array.isArray(data.shippingPolicyIds) ? data.shippingPolicyIds : [],
        refundPolicyId: data.refundPolicyId ? String(data.refundPolicyId) : null,
        returnPolicyId: data.returnPolicyId ? String(data.returnPolicyId) : null,
        warrantyPolicyId: data.warrantyPolicyId ? String(data.warrantyPolicyId) : null,
        storePolicyId: data.storePolicyId ? String(data.storePolicyId) : null,
        privacyPolicyId: data.privacyPolicyId ? String(data.privacyPolicyId) : null,
        campaignIds: Array.isArray(data.campaignIds) ? data.campaignIds : [],
        seoTitle: data.seoTitle !== undefined ? String(data.seoTitle ?? "").trim() : undefined,
        seoDescription: data.seoDescription !== undefined ? String(data.seoDescription ?? "").trim() : undefined,
        seoKeywords: data.seoKeywords !== undefined ? String(data.seoKeywords ?? "").trim() : undefined,
        isFeatured: Boolean(data.isFeatured),
        status: ["ACTIVE", "DRAFT", "OUT_OF_STOCK"].includes(data.status) ? data.status : "ACTIVE",
      } as VendorProductInput,
    };
  },
};

export const UpdateStockSchema = {
  safeParse: (data: any) => {
    if (!data || !data.productId) {
      return { success: false as const, error: "productId is required" };
    }
    const stock = parseInt(data.stock, 10);
    if (isNaN(stock) || stock < 0) {
      return { success: false as const, error: "Valid stock quantity is required" };
    }
    return {
      success: true as const,
      data: {
        productId: String(data.productId),
        stock,
      } as UpdateStockInput,
    };
  },
};

export const RegisterVendorPayloadSchema = {
  safeParse: (data: any) => {
    if (!data || typeof data !== "object") {
      return { success: false as const, error: "Invalid registration payload" };
    }

    const {
      firstName, lastName, email, phone, password,
      storeName, storeDescription, shortDescription, fullDescription, storeCategory, storeCategories, storeCategorySlugs,
      businessName, businessType, registrationNumber, taxId,
      country, region, city, streetAddress, postalCode,
      idDocumentUrl, businessCertificateUrl,
      payoutMethod, payoutProvider, payoutAccountNumber, payoutAccountName
    } = data;

    if (!firstName || typeof firstName !== "string" || !firstName.trim()) {
      return { success: false as const, error: "First name is required" };
    }
    if (!lastName || typeof lastName !== "string" || !lastName.trim()) {
      return { success: false as const, error: "Last name is required" };
    }
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return { success: false as const, error: "Valid email address is required" };
    }
    if (!password || typeof password !== "string" || password.length < 8) {
      return { success: false as const, error: "Password must be at least 8 characters" };
    }
    if (!storeName || typeof storeName !== "string" || !storeName.trim()) {
      return { success: false as const, error: "Store name is required" };
    }
    const normalizedShortDescription = String(shortDescription ?? storeDescription ?? "").trim();
    const normalizedFullDescription = String(fullDescription ?? storeDescription ?? "").trim();
    if (!normalizedShortDescription) {
      return { success: false as const, error: "Short store description is required" };
    }
    if (normalizedShortDescription.length > 154) {
      return { success: false as const, error: "Short store description must be 154 characters or fewer" };
    }
    if (!streetAddress || typeof streetAddress !== "string" || !streetAddress.trim()) {
      return { success: false as const, error: "Street address is required" };
    }
    if (!city || typeof city !== "string" || !city.trim()) {
      return { success: false as const, error: "City is required" };
    }
    if (!region || typeof region !== "string" || !region.trim()) {
      return { success: false as const, error: "Region is required" };
    }
    if (!country || typeof country !== "string" || !country.trim()) {
      return { success: false as const, error: "Country is required" };
    }

    // Category Slugs Validation
    const rawCategories: string[] = (Array.isArray(storeCategories) && storeCategories.length > 0
      ? storeCategories
      : Array.isArray(storeCategorySlugs) && storeCategorySlugs.length > 0
      ? storeCategorySlugs
      : (typeof storeCategory === "string" && storeCategory.trim() ? storeCategory.split(",").map((s) => s.trim()) : []))
      .map((slug: any) => String(slug ?? "").trim())
      .filter(Boolean);

    if (rawCategories.length === 0) {
      return { success: false as const, error: "At least one store category is required" };
    }

    // Business Type Validation (Strictly Indivual or Paternship)
    const validBusinessTypes = ["Indivual", "Paternship"];
    const cleanBusinessType = businessType ? String(businessType).trim() : "Indivual";
    if (!validBusinessTypes.includes(cleanBusinessType)) {
      return { success: false as const, error: "Invalid business type. Must be 'Indivual' or 'Paternship'" };
    }

    return {
      success: true as const,
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? String(phone).trim() : null,
        password: String(password),
        storeName: storeName.trim(),
        storeDescription: normalizedFullDescription || null,
        shortDescription: normalizedShortDescription,
        fullDescription: normalizedFullDescription || null,
        categorySlugs: Array.from(new Set(rawCategories)),
        // Legal entity details are optional during onboarding. Use the store
        // name as a backward-compatible placeholder until verification.
        businessName: businessName ? String(businessName).trim() : storeName.trim(),
        businessType: cleanBusinessType,
        registrationNumber: registrationNumber ? String(registrationNumber).trim() : null,
        taxId: taxId ? String(taxId).trim() : null,
        country: country.trim(),
        region: region.trim(),
        city: city.trim(),
        streetAddress: streetAddress.trim(),
        postalCode: postalCode ? String(postalCode).trim() : null,
        idDocumentUrl: idDocumentUrl ? String(idDocumentUrl).trim() : null,
        businessCertificateUrl: businessCertificateUrl ? String(businessCertificateUrl).trim() : null,
        payoutMethod: payoutMethod ? String(payoutMethod).trim() : "MOBILE_MONEY",
        payoutProvider: payoutProvider ? String(payoutProvider).trim() : null,
        payoutAccountNumber: payoutAccountNumber ? String(payoutAccountNumber).trim() : null,
        payoutAccountName: payoutAccountName ? String(payoutAccountName).trim() : null,
      },
    };
  },
};
