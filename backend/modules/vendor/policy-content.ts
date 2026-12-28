export type PolicyKind = "store" | "privacy" | "refund" | "return" | "warranty";

const value = (record: Record<string, unknown>, key: string) => {
  const result = record[key];
  return typeof result === "string" ? result.trim() : "";
};

const section = (heading: string, body: string) => (body ? `## ${heading}\n\n${body}` : "");

/** Compose legacy section columns into the unified Markdown document format. */
export function policyContent(record: Record<string, unknown>, kind: PolicyKind): string {
  const stored = value(record, "content");
  if (stored) return stored;

  const title = value(record, "name") || "Policy";
  const sections: string[] = [`# ${title}`];

  if (kind === "store") {
    sections.push(section("Overview", value(record, "description")), section("Terms and Conditions", value(record, "termsConditions")), section("Customer Responsibilities", value(record, "customerResponsibilities")), section("Seller Responsibilities", value(record, "sellerResponsibilities")), section("Order Acceptance and Cancellation", [value(record, "orderAcceptanceRules"), value(record, "cancellationRules")].filter(Boolean).join("\n\n")), section("Product Restrictions", value(record, "productRestrictions")), section("Dispute Resolution", value(record, "disputeResolution")));
  } else if (kind === "privacy") {
    sections.push(section("Introduction", value(record, "introduction")), section("Information We Collect", value(record, "infoCollected")), section("How Information Is Used", value(record, "howInfoUsed")), section("Cookies", value(record, "cookiesPolicy")), section("Third-Party Services and Data Sharing", [value(record, "thirdPartyServices"), value(record, "dataSharing")].filter(Boolean).join("\n\n")), section("Data Retention and Security", [value(record, "dataRetention"), value(record, "securityMeasures")].filter(Boolean).join("\n\n")), section("Customer Privacy Rights", value(record, "customerRights")), section("Contact Information", value(record, "contactInfo")));
  } else if (kind === "refund") {
    sections.push(section("Overview", value(record, "description")), section("Eligibility and Conditions", [value(record, "eligibilityPeriod"), value(record, "conditions")].filter(Boolean).join("\n\n")), section("Excluded Products", value(record, "excludedProducts")), section("Processing Time", value(record, "processingTime")));
  } else if (kind === "return") {
    sections.push(section("Overview", value(record, "description")), section("Return Window and Conditions", [value(record, "returnWindow"), value(record, "returnConditions")].filter(Boolean).join("\n\n")), section("Accepted Reasons", value(record, "acceptedReasons")), section("Shipping and Inspection", [value(record, "shippingResponsibility"), value(record, "inspectionReqs")].filter(Boolean).join("\n\n")));
  } else {
    sections.push(section("Overview", [value(record, "warrantyType"), value(record, "warrantyDuration")].filter(Boolean).join("\n\n")), section("Coverage", value(record, "coverage")), section("Exclusions", value(record, "exclusions")), section("Claims", value(record, "claimProcess")));
  }

  return sections.filter(Boolean).join("\n\n").trim();
}

export function withPolicyContent<T extends Record<string, unknown>>(record: T, kind: PolicyKind): T & { content: string } {
  return { ...record, content: policyContent(record, kind) };
}
