import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, setAuthCookies, formatUserResponse } from "@/lib/auth/authentication";
import { createServerSession } from "@/lib/auth/session";
import { db, withDbRetry } from "@/lib/db";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { ensureRole, getPermissionsForRoles } from "@/lib/auth/authorization/permissions";
import { isValidStoreCategorySlug, mapLegacyCategoryToOfficialSlug } from "@/lib/constants/store-categories";
import { isValidBusinessType, sanitizeBusinessType } from "@/lib/constants/business-types";

/**
 * Generate an SEO-friendly unique slug for a store
 */
async function generateUniqueStoreSlug(name: string): Promise<string> {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  
  let slug = baseSlug || "store";
  let counter = 1;
  
  while (true) {
    const existing = await db.store.findUnique({
      where: { slug }
    });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function POST(req: Request) {
  try {
    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // Rate limit vendor upgrades (5 per minute per IP) to prevent abuse.
    const rateLimit = checkRateLimit(`upgrade-vendor:${ipAddress}`, { limit: 5, windowMs: 60 * 1000 });
    if (!rateLimit.success) {
      return NextResponse.json(
        { message: "Too many requests. Please try again in 1 minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const cookieStore = await cookies();
    const accessToken = cookieStore.get("afriCart_accessToken")?.value;
    const refreshToken = cookieStore.get("afriCart_refreshToken")?.value;

    let userId: string | null = null;
    let sessionId: string | null = null;
    if (accessToken) {
      const decodedAccess = await verifyToken(accessToken);
      if (decodedAccess) {
        userId = decodedAccess.userId;
        sessionId = decodedAccess.sessionId || null;
      }
    }
    if (!userId && refreshToken) {
      const decodedRefresh = await verifyToken(refreshToken);
      if (decodedRefresh) {
        userId = decodedRefresh.userId;
        sessionId = decodedRefresh.sessionId || null;
      }
    }

    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      storeName, storeDescription, shortDescription, fullDescription, storeCategory, storeCategories, storeCategorySlugs,
      businessType, businessName, registrationNumber, taxId,
      country, region, city, streetAddress, postalCode,
      idDocumentUrl, businessCertificateUrl,
      payoutMethod, payoutProvider, payoutAccountNumber, payoutAccountName
    } = body;

    if (!storeName || !streetAddress || !city || !region || !country) {
      return NextResponse.json({ message: "Required store and location fields are missing" }, { status: 400 });
    }
    const normalizedShortDescription = String(shortDescription ?? storeDescription ?? "").trim();
    const normalizedFullDescription = String(fullDescription ?? storeDescription ?? "").trim();
    if (!normalizedShortDescription || normalizedShortDescription.length > 154) {
      return NextResponse.json({ message: "A short store description of 154 characters or fewer is required" }, { status: 400 });
    }

    // Business/legal details are collected later during verification. Keep the
    // database's required business name populated with the store name for new
    // applications, while preserving any explicitly supplied legacy values.
    const normalizedBusinessName = typeof businessName === "string" && businessName.trim()
      ? businessName.trim()
      : String(storeName).trim();

    // Category Slugs Validation
    const rawCategories: string[] = (Array.isArray(storeCategories) && storeCategories.length > 0
      ? storeCategories
      : Array.isArray(storeCategorySlugs) && storeCategorySlugs.length > 0
      ? storeCategorySlugs
      : (typeof storeCategory === "string" && storeCategory.trim() ? storeCategory.split(",").map((s) => s.trim()) : []))
      .map((slug: any) => String(slug ?? "").trim())
      .filter(Boolean);

    const categorySlugs = Array.from(new Set(rawCategories));
    if (categorySlugs.length === 0) {
      return NextResponse.json({ message: "At least one store category is required" }, { status: 400 });
    }
    for (const slug of categorySlugs) {
      if (!isValidStoreCategorySlug(slug)) {
        return NextResponse.json({ message: `Invalid store category slug: ${slug}` }, { status: 400 });
      }
    }

    // Business Type Validation (Strictly Indivual or Paternship)
    const cleanBusinessType = sanitizeBusinessType(businessType);
    if (businessType && !isValidBusinessType(businessType.trim())) {
      return NextResponse.json({ message: "Invalid business type. Must be 'Indivual' or 'Paternship'" }, { status: 400 });
    }

    // Check duplicate store name
    const existingStore = await db.store.findFirst({
      where: { name: storeName, deletedAt: null }
    });
    if (existingStore) {
      return NextResponse.json({ message: "Store name is already taken" }, { status: 400 });
    }

    // Check if vendor profile already exists
    const existingVendorProfile = await db.vendorProfile.findUnique({
      where: { userId }
    });
    if (existingVendorProfile) {
      return NextResponse.json({ message: "You already have a vendor profile" }, { status: 400 });
    }

    // Upgrade customer to vendor in transaction with retry
    const result = await withDbRetry(() =>
      db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        include: {
          userRoles: {
            include: { role: true }
          }
        }
      });
      if (!user) throw new Error("User account not found");
      if (user.status !== "ACTIVE") throw new Error("ACCOUNT_NOT_ACTIVE");

      // Self-healing VENDOR role resolution
      const vendorRole = await ensureRole(tx, "VENDOR");

      // 1. Add VENDOR role to User (keep existing customer role)
      const userHasVendorRole = user.userRoles.some(ur => ur.role.name === "VENDOR");
      if (!userHasVendorRole) {
        await tx.userRole.create({
          data: {
            userId: user.id,
            roleId: vendorRole.id
          }
        });
      }

      // 2. Create VendorProfile
      const vendorProfile = await tx.vendorProfile.create({
        data: {
          userId: user.id,
          businessName: normalizedBusinessName,
          businessCategory: categorySlugs[0],
          businessType: cleanBusinessType,
          country,
          region,
          city,
          businessAddress: streetAddress,
          identityVerificationStatus: "PENDING",
          businessVerificationStatus: "PENDING"
        }
      });

      // 3. Create Vendor Verification Model
      await tx.vendorVerification.create({
        data: {
          vendorProfileId: vendorProfile.id,
          registrationNumber: registrationNumber || null,
          taxId: taxId || null,
          idDocumentUrl: idDocumentUrl || null,
          businessCertificateUrl: businessCertificateUrl || null,
        }
      });

      // 4. Create Vendor Payout Profile Model
      await tx.vendorPayoutProfile.create({
        data: {
          vendorProfileId: vendorProfile.id,
          payoutMethod: payoutMethod || "MOBILE_MONEY",
          provider: payoutProvider || null,
          accountNumber: payoutAccountNumber || null,
          accountName: payoutAccountName || null,
        }
      });

      // 5. Fetch matching StoreCategory records
      const categoryRecords = await tx.storeCategory.findMany({
        where: { slug: { in: categorySlugs } },
      });

      // 6. Generate store slug
      const slug = await generateUniqueStoreSlug(storeName);

      // 7. Create Store with multi-category assignments (Default PENDING_APPROVAL, isPublic false)
      const store = await tx.store.create({
        data: {
          vendorProfileId: vendorProfile.id,
          name: storeName,
          slug,
          description: normalizedFullDescription || null,
          shortDescription: normalizedShortDescription,
          fullDescription: normalizedFullDescription || null,
          category: categoryRecords[0]?.name ?? null,
          businessType: cleanBusinessType,
          country,
          region,
          city,
          address: streetAddress,
          postalCode: postalCode || null,
          status: "PENDING_APPROVAL",
          isPublic: false,
          categories: {
            create: categoryRecords.map((c) => ({
              storeCategoryId: c.id,
            })),
          },
        },
      });

      // 8. Write Audit Log
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "ROLE_UPGRADE",
          targetResource: `Store:${store.id}`,
          metadata: {
            previousRoles: user.userRoles.map(ur => ur.role.name),
            newRoles: [...user.userRoles.map(ur => ur.role.name), "VENDOR"],
            storeName,
            businessName: normalizedBusinessName
          }
        }
      });

      return { user, store };
    })
    );

    // Re-read roles and permissions
    const updatedUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true }
        }
      }
    });

    const roles = updatedUser?.userRoles.map(ur => ur.role.name) || ["CUSTOMER", "VENDOR"];
    const permissions = getPermissionsForRoles(roles);

    // Re-issue auth cookies, carrying the existing server session so the new
    // tokens remain revocable on logout/password-reset. Create a session if the
    // current token predates server sessions.
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const session = await createServerSession(result.user.id, req.headers.get("user-agent"), ipAddress);
      activeSessionId = session.id;
    }

    await setAuthCookies({
      userId: result.user.id,
      sessionId: activeSessionId || undefined,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      roles,
      permissions
    });

    const fullUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        vendorProfile: {
          include: { stores: true }
        }
      }
    });

    return NextResponse.json({
      success: true,
      user: formatUserResponse(fullUser, roles, permissions)
    });

  } catch (error: any) {
    console.error("Upgrade vendor error:", error);
    if (error?.message === "ACCOUNT_NOT_ACTIVE") {
      return NextResponse.json({ message: "Your account is not active. Contact support." }, { status: 403 });
    }
    if (error?.code === "P1001" || error?.message?.includes("Can't reach database server")) {
      return NextResponse.json(
        { message: "Cannot connect to database. Please ensure DATABASE_URL environment setting is set correctly on Render." },
        { status: 503 }
      );
    }
    return NextResponse.json({ message: error.message || "Failed to upgrade account to vendor" }, { status: 500 });
  }
}
