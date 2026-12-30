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

export const MISSING_IMAGE_PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f3f4f6"/><rect x="210" y="200" width="180" height="140" rx="12" fill="none" stroke="#9ca3af" stroke-width="8"/><circle cx="255" cy="245" r="12" fill="#9ca3af"/><path d="M225 320l50-45 35 30 30-25 35 40" fill="none" stroke="#9ca3af" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  );

/**
 * Neutral placeholder for missing/unavailable images. Never substitutes stock or unrelated imagery.
 */
export function getCategoryFallbackImage(_productName?: string, _categoryOrBrand?: string): string {
  return MISSING_IMAGE_PLACEHOLDER;
}
