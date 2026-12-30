"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  Award,
  FileText,
  Info,
  LockKeyhole,
  RotateCcw,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { MarkdownDocument } from "@/components/vendor/markdown-policy-editor";
import "./product-policies.css";

type PolicySectionId = "delivery" | "returns" | "warranty" | "other";

interface PolicySectionItem {
  id: PolicySectionId;
  label: string;
  description: string;
  icon: LucideIcon;
}

const POLICY_SECTIONS: PolicySectionItem[] = [
  {
    id: "delivery",
    label: "Delivery information",
    description: "Shipping methods, coverage, charges and checkout options",
    icon: Truck,
  },
  {
    id: "returns",
    label: "Returns & refunds",
    description: "Eligibility, return windows, conditions and refunds",
    icon: RotateCcw,
  },
  {
    id: "warranty",
    label: "Warranty information",
    description: "Duration, coverage, exclusions and claims",
    icon: Award,
  },
  {
    id: "other",
    label: "Other policies",
    description: "Additional store terms and privacy policies",
    icon: FileText,
  },
];

interface ProductPoliciesProps {
  shippingPolicies?: any[];
  returnPolicy?: any | null;
  refundPolicy?: any | null;
  warrantyPolicy?: any | null;
  otherPolicies?: any[];
  paymentMethods?: any[];
  paymentSecurityMessage?: string;
  paymentLoading?: boolean;
  paymentError?: string;
}

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function listText(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map((item) => text(item)).filter(Boolean).join(", ");
  }
  return text(value);
}

function formatLabel(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  return raw
    .split(/[_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function formatPrice(value: unknown): string {
  const amount = Number(value);
  return `GH₵ ${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
}

function contentWithoutDuplicateTitle(content: string, title: string): string {
  const trimmed = content.trim();
  const match = trimmed.match(/^#\s+(.+)\n+/);
  if (match && title && match[1].trim().toLowerCase() === title.trim().toLowerCase()) {
    return trimmed.slice(match[0].length).trim();
  }
  return trimmed;
}

function PolicyFacts({ facts }: { facts: Array<{ label: string; value?: string | null }> }) {
  const visibleFacts = facts.filter((fact) => text(fact.value));
  if (visibleFacts.length === 0) return null;

  return (
    <dl className="ac-policy-facts">
      {visibleFacts.map((fact) => (
        <div className="ac-policy-fact" key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function PolicyBlocks({ blocks }: { blocks: Array<{ title: string; value?: unknown }> }) {
  const visibleBlocks = blocks.filter((block) => text(block.value));
  if (visibleBlocks.length === 0) return null;
  return (
    <div className="ac-policy-blocks">
      {visibleBlocks.map((block) => (
        <div className="ac-policy-block" key={block.title}>
          <h5>{block.title}</h5>
          <p>{text(block.value)}</p>
        </div>
      ))}
    </div>
  );
}

function PolicyMarkdown({ content, title }: { content: string; title?: string }) {
  const cleaned = contentWithoutDuplicateTitle(content, title || "");
  if (!cleaned) {
    return <p className="ac-policy-muted">Detailed policy content has not been provided.</p>;
  }
  return (
    <div className="ac-policy-markdown">
      <MarkdownDocument content={cleaned} />
    </div>
  );
}

function PolicyCard({
  kicker,
  title,
  badge,
  children,
}: {
  kicker: string;
  title: string;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <article className="ac-policy-card">
      <header className="ac-policy-card-head">
        <div>
          <span className="ac-policy-kicker">{kicker}</span>
          <h4>{title}</h4>
        </div>
        {badge ? <span className="ac-policy-badge">{badge}</span> : null}
      </header>
      {children}
    </article>
  );
}

function PolicyEmptyState({
  icon: Icon,
  title,
  message,
}: {
  icon: LucideIcon;
  title: string;
  message: string;
}) {
  return (
    <div className="ac-policy-empty">
      <span className="ac-policy-empty-icon">
        <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

export function PolicySectionNav({
  items,
  activeId,
  onSelect,
  idBase,
  ariaLabel = "Product policy sections",
}: {
  items: PolicySectionItem[];
  activeId: PolicySectionId;
  onSelect: (id: PolicySectionId) => void;
  idBase: string;
  ariaLabel?: string;
}) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const selectSection = (id: PolicySectionId) => {
    onSelect(id);
    requestAnimationFrame(() => {
      itemRefs.current[id]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextItem = items[nextIndex];
    selectSection(nextItem.id);
    itemRefs.current[nextItem.id]?.focus();
  };

  return (
    <nav className="ac-policy-nav" aria-label={ariaLabel}>
      <div className="ac-policy-nav-list" role="tablist" aria-orientation="vertical" aria-label={ariaLabel}>
        {items.map((item, index) => {
          const active = item.id === activeId;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              ref={(node) => {
                itemRefs.current[item.id] = node;
              }}
              type="button"
              role="tab"
              id={`${idBase}-tab-${item.id}`}
              aria-selected={active}
              aria-controls={`${idBase}-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              className={`ac-policy-nav-item${active ? " is-active" : ""}`}
              onClick={() => selectSection(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="ac-policy-nav-icon">
                <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="ac-policy-nav-copy">
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function DeliveryPolicyCard({ policy }: { policy: any }) {
  const methodLabel = formatLabel(policy?.shippingMethod);
  const shippingCost =
    policy?.shippingCost !== undefined && policy?.shippingCost !== null
      ? Number(policy.shippingCost)
      : null;
  const shippingCostLabel =
    shippingCost === null
      ? ""
      : Number.isFinite(shippingCost) && shippingCost === 0
      ? "Free delivery"
      : formatPrice(shippingCost);
  const freeShippingThreshold = Number(policy?.freeShippingThreshold);

  return (
    <PolicyCard
      kicker="Delivery option"
      title={text(policy?.name) || methodLabel || "Delivery policy"}
      badge={methodLabel || undefined}
    >
      <PolicyFacts
        facts={[
          { label: "Estimated delivery", value: text(policy?.deliveryTime) },
          { label: "Shipping charge", value: shippingCostLabel },
          {
            label: "Free delivery from",
            value: Number.isFinite(freeShippingThreshold) && freeShippingThreshold > 0
              ? formatPrice(freeShippingThreshold)
              : "",
          },
          { label: "Processing time", value: text(policy?.processingTime) },
          { label: "Delivery coverage", value: listText(policy?.deliveryRegions) },
          { label: "Countries served", value: listText(policy?.supportedCountries) },
        ]}
      />
      <div className="ac-policy-tags">
        {policy?.localPickup && <span className="ac-policy-tag">Local pickup available</span>}
        {policy?.cashOnDelivery && <span className="ac-policy-tag">Cash on delivery</span>}
        {policy?.trackingSupported ? (
          <span className="ac-policy-tag">Order tracking supported</span>
        ) : policy?.trackingSupported === false ? (
          <span className="ac-policy-tag is-muted">Order tracking not available</span>
        ) : null}
      </div>
      <PolicyBlocks blocks={[{ title: "Additional delivery instructions", value: policy?.description }]} />
    </PolicyCard>
  );
}

function ReturnPolicyCard({ policy }: { policy: any }) {
  const title = text(policy?.name) || "Return policy";
  const hasCustomContent = Boolean(policy?.hasCustomContent && text(policy?.content));
  return (
    <PolicyCard kicker="Return policy" title={title} badge={text(policy?.returnWindow) || undefined}>
      {hasCustomContent ? (
        <PolicyMarkdown content={String(policy.content)} title={title} />
      ) : (
        <>
          <PolicyFacts
            facts={[
              { label: "Return window", value: text(policy?.returnWindow) },
              { label: "Shipping responsibility", value: formatLabel(policy?.shippingResponsibility) },
            ]}
          />
          <PolicyBlocks
            blocks={[
              { title: "Return conditions", value: policy?.returnConditions },
              { title: "Accepted reasons", value: policy?.acceptedReasons },
              { title: "Inspection requirements", value: policy?.inspectionReqs },
              { title: "Overview", value: policy?.description },
            ]}
          />
        </>
      )}
    </PolicyCard>
  );
}

function RefundPolicyCard({ policy }: { policy: any }) {
  const title = text(policy?.name) || "Refund policy";
  const hasCustomContent = Boolean(policy?.hasCustomContent && text(policy?.content));
  return (
    <PolicyCard kicker="Refund policy" title={title} badge={formatLabel(policy?.refundType) || undefined}>
      {hasCustomContent ? (
        <PolicyMarkdown content={String(policy.content)} title={title} />
      ) : (
        <>
          <PolicyFacts
            facts={[
              { label: "Eligibility period", value: text(policy?.eligibilityPeriod) },
              { label: "Refund arrangement", value: formatLabel(policy?.refundType) },
              { label: "Processing time", value: text(policy?.processingTime) },
            ]}
          />
          <PolicyBlocks
            blocks={[
              { title: "Conditions", value: policy?.conditions },
              { title: "Excluded or restricted products", value: policy?.excludedProducts },
              { title: "Overview", value: policy?.description },
            ]}
          />
        </>
      )}
    </PolicyCard>
  );
}

function WarrantyPolicyCard({ policy }: { policy: any }) {
  const title = text(policy?.name) || "Warranty policy";
  const hasCustomContent = Boolean(policy?.hasCustomContent && text(policy?.content));
  return (
    <PolicyCard kicker="Warranty policy" title={title} badge={text(policy?.warrantyDuration) || undefined}>
      {hasCustomContent ? (
        <PolicyMarkdown content={String(policy.content)} title={title} />
      ) : (
        <>
          <PolicyFacts
            facts={[
              { label: "Warranty type", value: formatLabel(policy?.warrantyType) },
              { label: "Warranty duration", value: text(policy?.warrantyDuration) },
            ]}
          />
          <PolicyBlocks
            blocks={[
              { title: "Coverage", value: policy?.coverage },
              { title: "Exclusions", value: policy?.exclusions },
              { title: "Claim process", value: policy?.claimProcess },
            ]}
          />
        </>
      )}
    </PolicyCard>
  );
}

function OtherPolicyCard({ policy }: { policy: any }) {
  const title =
    text(policy?.name) ||
    (policy?.policyType === "PRIVACY" ? "Privacy policy" : "Store terms & conditions");
  const kicker =
    policy?.policyType === "PRIVACY"
      ? "Privacy"
      : policy?.policyType === "STORE"
      ? "Store terms & policies"
      : "Additional policy";
  return (
    <article className="ac-policy-card">
      <header className="ac-policy-card-head">
        <div>
          <span className="ac-policy-kicker">{kicker}</span>
          <h4>{title}</h4>
        </div>
        <div className="ac-policy-card-meta">
          {policy?.source === "PRODUCT" ? <span className="ac-policy-badge">Product specific</span> : null}
          {text(policy?.effectiveDate) ? (
            <span className="ac-policy-effective">Effective {text(policy.effectiveDate)}</span>
          ) : null}
        </div>
      </header>
      {text(policy?.content) ? (
        <PolicyMarkdown content={String(policy.content)} title={title} />
      ) : (
        <p className="ac-policy-muted">This policy document does not contain any details yet.</p>
      )}
    </article>
  );
}

export function ProductPolicies({
  shippingPolicies = [],
  returnPolicy = null,
  refundPolicy = null,
  warrantyPolicy = null,
  otherPolicies = [],
  paymentMethods = [],
  paymentSecurityMessage = "",
  paymentLoading = false,
  paymentError = "",
}: ProductPoliciesProps) {
  const [activeSectionId, setActiveSectionId] = useState<PolicySectionId>("delivery");
  const baseId = useId().replace(/:/g, "");

  const hasReturnOrRefund = Boolean(returnPolicy || refundPolicy);
  const hasOtherPolicies = Array.isArray(otherPolicies) && otherPolicies.length > 0;

  const sectionContent: Record<PolicySectionId, ReactNode> = {
    delivery: (
      <>
        {shippingPolicies.length > 0 ? (
          <div className="ac-policy-stack">
            {shippingPolicies.map((policy: any, index: number) => (
              <DeliveryPolicyCard key={policy?.id || index} policy={policy} />
            ))}
          </div>
        ) : (
          <PolicyEmptyState
            icon={Truck}
            title="No delivery information provided"
            message="This seller has not published delivery methods, estimated times, or shipping charges for this product yet."
          />
        )}

        <section className="ac-policy-payment" aria-labelledby={`${baseId}-payment-heading`}>
          <div className="ac-policy-subhead">
            <span className="ac-policy-subhead-icon">
              <LockKeyhole size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <span className="ac-policy-kicker">Secure checkout</span>
              <h4 id={`${baseId}-payment-heading`}>Checkout &amp; payment</h4>
            </div>
          </div>
          {paymentLoading ? (
            <p className="ac-policy-state" role="status">Loading payment options…</p>
          ) : paymentError ? (
            <p className="ac-policy-state is-error">{paymentError}</p>
          ) : paymentMethods.length > 0 ? (
            <div className="ac-policy-payment-list">
              {paymentMethods.map((method: any, index: number) => {
                const providers = Array.isArray(method?.providers)
                  ? method.providers
                      .map((provider: any) =>
                        text(provider?.shortLabel || provider?.label || provider?.value)
                      )
                      .filter(Boolean)
                  : [];
                return (
                  <div className="ac-policy-payment-card" key={method?.id || index}>
                    <strong>{text(method?.label) || "Payment method"}</strong>
                    {providers.length > 0 ? (
                      <p>
                        <span>Supported providers</span> {providers.join(", ")}
                      </p>
                    ) : null}
                  </div>
                );
              })}
              {paymentSecurityMessage ? (
                <p className="ac-policy-payment-note">{paymentSecurityMessage}</p>
              ) : null}
            </div>
          ) : (
            <p className="ac-policy-state">No payment options are currently available.</p>
          )}
        </section>
      </>
    ),
    returns: hasReturnOrRefund ? (
      <div className="ac-policy-stack">
        {returnPolicy ? (
          <ReturnPolicyCard policy={returnPolicy} />
        ) : (
          <div className="ac-policy-inline-empty">
            <Info size={15} aria-hidden="true" />
            <span>No return policy has been provided by the seller.</span>
          </div>
        )}
        {refundPolicy ? (
          <RefundPolicyCard policy={refundPolicy} />
        ) : (
          <div className="ac-policy-inline-empty">
            <Info size={15} aria-hidden="true" />
            <span>No refund policy has been provided by the seller.</span>
          </div>
        )}
      </div>
    ) : (
      <PolicyEmptyState
        icon={RotateCcw}
        title="No return or refund information provided"
        message="This seller has not published return or refund eligibility, periods, conditions, or restrictions for this product yet."
      />
    ),
    warranty: warrantyPolicy ? (
      <div className="ac-policy-stack">
        <WarrantyPolicyCard policy={warrantyPolicy} />
      </div>
    ) : (
      <PolicyEmptyState
        icon={Award}
        title="No warranty information provided"
        message="This seller has not published warranty duration, coverage, conditions, or exclusions for this product yet."
      />
    ),
    other: hasOtherPolicies ? (
      <div className="ac-policy-stack">
        {otherPolicies.map((policy: any, index: number) => (
          <OtherPolicyCard key={policy?.id || `other-${index}`} policy={policy} />
        ))}
      </div>
    ) : (
      <PolicyEmptyState
        icon={FileText}
        title="No additional policies provided"
        message="This seller has not published any additional store terms or privacy policies for this product yet."
      />
    ),
  };

  return (
    <div className="ac-policy-explorer">
      <PolicySectionNav
        items={POLICY_SECTIONS}
        activeId={activeSectionId}
        onSelect={setActiveSectionId}
        idBase={`${baseId}-policy`}
        ariaLabel="Delivery and policy information sections"
      />
      <div className="ac-policy-panels">
        {POLICY_SECTIONS.map((section) => {
          const SectionIcon = section.icon;
          const active = section.id === activeSectionId;
          return (
            <section
              key={section.id}
              id={`${baseId}-policy-panel-${section.id}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-policy-tab-${section.id}`}
              hidden={!active}
              tabIndex={0}
              className="ac-policy-panel"
            >
              <header className="ac-policy-panel-head">
                <span className="ac-policy-panel-icon">
                  <SectionIcon size={20} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <span className="ac-policy-kicker">Policy details</span>
                  <h3>{section.label}</h3>
                  <p>{section.description}</p>
                </div>
              </header>
              <div className="ac-policy-panel-body">{sectionContent[section.id]}</div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
