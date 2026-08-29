/**
 * KYC documents every franchise application must produce before activation.
 *
 * Kept in one module so the chase view, the API, and the public form copy cannot drift.
 * Uploaded `documents.type` values are free text, so matching is deliberately fuzzy.
 */

export const REQUIRED_DOCUMENT_TYPES = [
  "PAN Card of Business / Applicant",
  "GST Registration Certificate",
  "Aadhaar Card of Owner",
  "Store Ownership / Rent Agreement",
  "Bank Statement (Last 6 Months)",
  "Shop Front Photograph"
] as const;

export type RequiredDocumentType = (typeof REQUIRED_DOCUMENT_TYPES)[number];

export function coversRequired(uploadedType: string, required: string): boolean {
  const uploaded = uploadedType.trim().toLowerCase();
  const need = required.trim().toLowerCase();
  if (!uploaded) return false;
  if (uploaded === need) return true;
  if (need.includes("pan") && uploaded.includes("pan")) return true;
  if (need.includes("gst") && uploaded.includes("gst")) return true;
  if (
    need.includes("aadhaar") &&
    (uploaded.includes("aadhaar") || uploaded.includes("aadhar"))
  ) {
    return true;
  }
  if (
    need.includes("rent") &&
    (uploaded.includes("rent") ||
      uploaded.includes("lease") ||
      uploaded.includes("ownership") ||
      uploaded.includes("agreement"))
  ) {
    return true;
  }
  if (need.includes("bank") && uploaded.includes("bank")) return true;
  if (
    need.includes("shop front") &&
    (uploaded.includes("front") ||
      uploaded.includes("storefront") ||
      uploaded.includes("exterior") ||
      uploaded.includes("shop front"))
  ) {
    return true;
  }
  return false;
}

export function missingRequired(
  uploaded: Array<{ type?: string | null; verificationStatus?: string | null }>
): string[] {
  return REQUIRED_DOCUMENT_TYPES.filter(
    (required) =>
      !uploaded.some(
        (doc) =>
          doc.verificationStatus === "VERIFIED" &&
          coversRequired(String(doc.type ?? ""), required)
      )
  );
}
