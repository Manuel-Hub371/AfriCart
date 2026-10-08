// Env-gated Cloudinary media upload.
//
// Active when either the canonical CLOUDINARY_URL is set
// (cloudinary://API_KEY:API_SECRET@CLOUD_NAME) OR all three of
// CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are set.
// Otherwise isCloudinaryConfigured() returns false and callers fall back to the
// existing base64/PostgreSQL storage.
//
// Uses Cloudinary's REST upload API over fetch to avoid a heavyweight SDK dependency.
// The request is signed with plain SHA-1 over the sorted "key=value" parameter string
// with the API secret appended, matching Cloudinary's api_sign_request. No secrets are
// exposed to the browser — this module is server-side only.

import { createHash } from "crypto";

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function resolveCloudinaryConfig(): CloudinaryConfig | null {
  const url = (process.env.CLOUDINARY_URL || "").trim();
  const urlMatch = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  // CLOUDINARY_URL (cloudinary://KEY:SECRET@CLOUD_NAME) is the canonical source
  // of truth and wins over the legacy per-field vars so a stale CLOUDINARY_CLOUD_NAME
  // can never shadow the correct account.
  if (urlMatch) {
    return {
      cloudName: urlMatch[3],
      apiKey: decodeURIComponent(urlMatch[1]),
      apiSecret: decodeURIComponent(urlMatch[2]),
    };
  }

  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return resolveCloudinaryConfig() !== null;
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

function signRequest(params: Record<string, string>, apiSecret: string): string {
  const canonical = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(canonical + apiSecret).digest("hex");
}

/**
 * Upload a raw buffer to Cloudinary. Returns the secure URL.
 * @throws if Cloudinary is not configured or the upload fails.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  folder = "africart",
): Promise<CloudinaryUploadResult> {
  const config = resolveCloudinaryConfig();
  if (!config) {
    throw new Error("Cloudinary is not configured");
  }
  const { cloudName, apiKey, apiSecret } = config;

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const paramsToSign: Record<string, string> = { timestamp };
  if (folder) paramsToSign.folder = folder;

  const signature = signRequest(paramsToSign, apiSecret);

  const dataUrl = `data:${mimeType || "application/octet-stream"};base64,${buffer.toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUrl);
  form.append("timestamp", timestamp);
  form.append("api_key", apiKey);
  form.append("signature", signature);
  if (folder) form.append("folder", folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed");
  }

  return {
    secureUrl: data?.secure_url,
    publicId: data?.public_id,
  };
}
