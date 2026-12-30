/**
 * Safely extracts the primary cover image URL from any product image field format
 * (Array of URLs, Array of image objects, single URL string, JSON string, or object).
 */
export function extractCoverImage(
  image: any,
  productName?: string,
  categoryOrBrand?: string
): string {
  if (!image) return "";

  const parseItem = (item: any): string => {
    if (!item) return "";
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (!trimmed) return "";

      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parseItem(parsed[0]);
          }
        } catch {
          return trimmed;
        }
      } else if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
        try {
          const parsed = JSON.parse(trimmed);
          return parseItem(parsed);
        } catch {
          return trimmed;
        }
      }
      return trimmed;
    }

    if (typeof item === "object") {
      return (
        item.url ||
        item.src ||
        item.path ||
        item.link ||
        item.secure_url ||
        item.image ||
        ""
      );
    }

    return "";
  };

  let url = "";

  if (Array.isArray(image)) {
    for (const item of image) {
      const candidate = parseItem(item);
      if (candidate) {
        url = candidate;
        break;
      }
    }
  } else {
    url = parseItem(image);
  }

  if (!url) return "";

  // Strip wrapping quotes
  url = url.replace(/^['"]+|['"]+$/g, "").trim();

  // If comma separated and NOT a base64 data URI, extract first item
  if (url.includes(",") && !url.startsWith("data:")) {
    url = url.split(",")[0].trim();
  }

  // Normalize relative image paths missing a leading slash
  if (
    !url.startsWith("http://") &&
    !url.startsWith("https://") &&
    !url.startsWith("/") &&
    !url.startsWith("data:") &&
    !url.startsWith("blob:")
  ) {
    url = `/${url}`;
  }

  // Reject dummy placeholder domain strings
  if (url.includes("example.com") || url.includes("placeholder.com")) {
    return "";
  }

  return url;
}

/**
 * Normalizes any image input (Array of URLs, Array of image objects, single URL string, JSON string, or object)
 * into a clean array of valid image URL strings.
 */
export function normalizeImages(imageInput: any): string[] {
  if (!imageInput) return [];

  const parseItem = (item: any): string => {
    if (!item) return "";
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parseItem(parsed[0]);
          }
        } catch {
          return trimmed;
        }
      } else if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
        try {
          const parsed = JSON.parse(trimmed);
          return parseItem(parsed);
        } catch {
          return trimmed;
        }
      }
      return trimmed;
    }

    if (typeof item === "object") {
      return (
        item.url ||
        item.src ||
        item.path ||
        item.link ||
        item.secure_url ||
        item.image ||
        ""
      );
    }

    return "";
  };

  let list: string[] = [];

  if (Array.isArray(imageInput)) {
    for (const item of imageInput) {
      const candidate = parseItem(item);
      if (candidate) list.push(candidate);
    }
  } else if (typeof imageInput === "string" && imageInput.trim()) {
    const str = imageInput.trim();
    if (str.startsWith("[") && str.endsWith("]")) {
      try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const candidate = parseItem(item);
            if (candidate) list.push(candidate);
          }
        }
      } catch {
        list.push(str);
      }
    } else if (str.includes(",") && !str.startsWith("data:")) {
      list = str.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      list.push(str);
    }
  } else if (typeof imageInput === "object") {
    const candidate = parseItem(imageInput);
    if (candidate) list.push(candidate);
  }

  return list
    .map((url) => {
      url = url.replace(/^['"]+|['"]+$/g, "").trim();
      if (
        !url.startsWith("http://") &&
        !url.startsWith("https://") &&
        !url.startsWith("/") &&
        !url.startsWith("data:") &&
        !url.startsWith("blob:")
      ) {
        url = `/${url}`;
      }
      if (url.includes("example.com") || url.includes("placeholder.com")) {
        return "";
      }
      return url;
    })
    .filter(Boolean);
}

/**
 * Neutral missing-image placeholder (no stock photography or wrong-product imagery).
 * Kept for callers that need a guaranteed renderable src after an image fails.
 */
export const MISSING_IMAGE_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23eef0ec'/%3E%3Cpath d='M180 380l80-95 62 72 42-50 56 73H180z' fill='%23c6cdc4'/%3E%3Ccircle cx='230' cy='225' r='28' fill='%23c6cdc4'/%3E%3C/svg%3E";

export function getCategoryFallbackImage(_productName?: string, _categoryOrBrand?: string): string {
  return MISSING_IMAGE_PLACEHOLDER;
}
