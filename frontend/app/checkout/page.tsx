"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import CheckoutSteps from "@/components/checkout/checkout-steps";
import AddressForm from "@/components/checkout/address-form";
import AddressCard from "@/components/checkout/address-card";
import ShippingOptions from "@/components/checkout/shipping-options";
import VendorOrderReview from "@/components/checkout/vendor-order-review";
import PaymentMethods from "@/components/checkout/payment-methods";
import OrderSummary from "@/components/checkout/order-summary";
import CouponBox, { type AppliedCoupon } from "@/components/checkout/coupon-box";
import PlaceOrderButton from "@/components/checkout/place-order-button";
import { Shield, Lock, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { extractCoverImage } from "@/lib/image-utils";

// The checkout page combines delivery + payment review; the Confirmation step
// is only reached after an order is placed.
const CHECKOUT_STEP = 3;

export default function CheckoutPage() {
  const router = useRouter();
  const [currentStep] = useState(CHECKOUT_STEP);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<any | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [savedPaymentMethods, setSavedPaymentMethods] = useState<any[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<any | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);
  const policiesIdRef = useRef(0);

  // Fetch real addresses, cart items, and saved dashboard payment methods on mount
  const fetchData = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const [addrRes, cartRes, payRes] = await Promise.all([
        apiFetch("/api/addresses"),
        apiFetch("/api/cart"),
        apiFetch("/api/payments"),
      ]);

      if (fetchId !== fetchIdRef.current) return;
      if (!addrRes.ok || !cartRes.ok || !payRes.ok) {
        const authFailed = [addrRes, cartRes, payRes].some((res) => res.status === 401);
        throw new Error(
          authFailed
            ? "Please sign in to continue to checkout."
            : "Unable to load your checkout details. Please try again."
        );
      }

      const [addrData, cartData, payData] = await Promise.all([
        addrRes.json(),
        cartRes.json(),
        payRes.json(),
      ]);
      if (fetchId !== fetchIdRef.current) return;

      const addrs = (Array.isArray(addrData) ? addrData : addrData.addresses || []).filter((a: any) => a && a.id);
      setAddresses(addrs);
      setSelectedAddress(addrs.find((a: any) => a.isDefault) || addrs[0] || null);

      setCartItems(Array.isArray(cartData.items) ? cartData.items : []);

      const pms = Array.isArray(payData) ? payData : payData.paymentMethods || [];
      setSavedPaymentMethods(pms.filter(Boolean));
      setSelectedPaymentMethod(pms.find((p: any) => p.isDefault) || pms[0] || null);
    } catch (e: any) {
      if (fetchId !== fetchIdRef.current) return;
      setError(e?.message || "Unable to load checkout details. Please try again.");
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddNewPaymentMethod = async (data: { provider: string; phone: string; accountName: string; isDefault?: boolean }) => {
    const res = await apiFetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "mobile_money",
        provider: data.provider,
        accountName: data.accountName,
        accountNumber: data.phone,
        isDefault: data.isDefault ?? true,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Failed to save payment method");
    }

    const updated = await res.json();
    const pms = Array.isArray(updated) ? updated : updated.paymentMethods || [];
    setSavedPaymentMethods(pms);
    const newest = pms.length > 0 ? pms[pms.length - 1] : null;
    setSelectedPaymentMethod(newest);
  };

  // Selected shipping options per vendor state
  const [selectedShippingPerVendor, setSelectedShippingPerVendor] = useState<Record<string, string>>({});
  const [storePoliciesMap, setStorePoliciesMap] = useState<Record<string, any[] | null>>({});
  const [storePoliciesError, setStorePoliciesError] = useState<Record<string, string>>({});
  const [storePoliciesLoading, setStorePoliciesLoading] = useState<Record<string, boolean>>({});

  const cartStoreIds = useMemo(() => {
    const ids = new Set<string>();
    cartItems.forEach((item: any) => {
      const storeId = item.storeId || item.product?.storeId;
      if (storeId) ids.add(storeId);
    });
    return Array.from(ids).sort();
  }, [cartItems]);

  useEffect(() => {
    const policiesRequestId = ++policiesIdRef.current;
    if (cartStoreIds.length === 0) {
      setStorePoliciesMap({});
      setStorePoliciesError({});
      setStorePoliciesLoading({});
      return;
    }

    setStorePoliciesLoading(Object.fromEntries(cartStoreIds.map((sid) => [sid, true])));
    setStorePoliciesError({});

    (async () => {
      const results = await Promise.all(
        cartStoreIds.map(async (sid) => {
          try {
            const res = await apiFetch(`/api/stores/${sid}/shipping-policies`);
            if (!res.ok) {
              return { sid, policies: null as any[] | null, error: "Unable to load shipping methods for this store." };
            }
            const data = await res.json();
            return { sid, policies: Array.isArray(data.policies) ? data.policies : [], error: "" };
          } catch (err) {
            console.error(`Failed to fetch policies for store ${sid}:`, err);
            return { sid, policies: null as any[] | null, error: "Unable to load shipping methods for this store." };
          }
        })
      );

      if (policiesRequestId !== policiesIdRef.current) return;

      const nextMap: Record<string, any[] | null> = {};
      const nextErrors: Record<string, string> = {};
      const nextLoading: Record<string, boolean> = {};
      results.forEach(({ sid, policies, error: policyError }) => {
        nextMap[sid] = policies;
        if (policyError) nextErrors[sid] = policyError;
        nextLoading[sid] = false;
      });
      setStorePoliciesMap(nextMap);
      setStorePoliciesError(nextErrors);
      setStorePoliciesLoading(nextLoading);
    })();
  }, [cartStoreIds]);

  // Group cart items by vendor/store using real store identity
  const vendorGroups = useMemo(() => {
    const groups = new Map<string, any>();
    cartItems.forEach((item: any) => {
      const storeId = item.storeId || item.product?.storeId || item.product?.store?.id || "";
      const storeName = item.storeName || item.product?.storeName || item.product?.store?.name || "Store name unavailable";
      const groupKey = storeId || "__unknown_store__";

      let existing = groups.get(groupKey);
      if (!existing) {
        existing = {
          vendorId: storeId,
          vendorName: storeName,
          products: [],
          subtotal: 0,
        };
        groups.set(groupKey, existing);
      }

      const price = Number(item.product?.price ?? item.price ?? 0);
      const quantity = Number(item.quantity || 0);
      existing.products.push({
        id: item.id,
        name: item.product?.name || item.productName || "Product name unavailable",
        image: extractCoverImage(item.product?.image || item.productImage, item.product?.name),
        variant: "",
        quantity,
        price,
      });
      existing.subtotal += price * quantity;
    });

    return Array.from(groups.values()).map((group) => {
      const policies = group.vendorId ? storePoliciesMap[group.vendorId] || [] : [];
      const shippingOptions = (policies || []).map((p: any) => {
        const threshold = Number(p.freeShippingThreshold) || 0;
        const baseCost = Number(p.shippingCost);
        const price = threshold > 0 && group.subtotal >= threshold ? 0 : (Number.isFinite(baseCost) ? baseCost : 0);
        return {
          id: p.id,
          name: p.name || "Shipping method",
          duration: p.deliveryTime || "Delivery time not specified",
          price,
        };
      });
      const selectedOption =
        shippingOptions.find((opt: any) => opt.id === selectedShippingPerVendor[group.vendorId]) ||
        shippingOptions[0] ||
        null;
      return {
        ...group,
        shippingOptions,
        selectedShipping: selectedOption?.id || "",
        policiesLoading: group.vendorId ? Boolean(storePoliciesLoading[group.vendorId]) : false,
        policiesError: group.vendorId ? storePoliciesError[group.vendorId] || null : null,
      };
    });
  }, [cartItems, storePoliciesMap, storePoliciesError, storePoliciesLoading, selectedShippingPerVendor]);

  const handleShippingChange = (vendorId: string, shippingId: string) => {
    setSelectedShippingPerVendor((prev) => ({
      ...prev,
      [vendorId]: shippingId,
    }));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + Number(item.product?.price ?? item.price ?? 0) * Number(item.quantity || 0), 0);
  };

  const calculateShipping = () => {
    let totalShipping = 0;
    vendorGroups.forEach((vg: any) => {
      const selectedOption = vg.shippingOptions.find((opt: any) => opt.id === vg.selectedShipping) || vg.shippingOptions[0];
      if (selectedOption) {
        totalShipping += selectedOption.price;
      }
    });
    return totalShipping;
  };

  const calculateDiscount = () => appliedCoupon?.discount ?? 0;
  const calculateTotal = () => Math.max(0, calculateSubtotal() + calculateShipping() - calculateDiscount());
  const shippingTotalsReady = !vendorGroups.some(
    (g: any) => g.policiesLoading || g.policiesError || g.shippingOptions.length === 0
  );

  const handlePlaceOrder = async () => {
    setFormError(null);

    if (!agreeToTerms) {
      setFormError("Please agree to the terms and conditions");
      return;
    }
    if (!selectedAddress) {
      setFormError("Please select or add a shipping address");
      return;
    }
    if (cartItems.length === 0) {
      setFormError("Your cart is empty");
      return;
    }
    if (!selectedPaymentMethod?.id || !selectedPaymentMethod?.provider) {
      setFormError("Please select or add a payment method");
      return;
    }

    const shippingSelections: Array<{ storeId: string; policyId: string }> = [];
    for (const group of vendorGroups) {
      if (group.policiesLoading) {
        setFormError("Shipping methods are still loading. Please wait and try again.");
        return;
      }
      if (!group.vendorId) {
        setFormError("Store information is unavailable for one or more cart items. Please refresh your cart.");
        return;
      }
      if (group.policiesError) {
        setFormError(group.policiesError);
        return;
      }
      const selectedId = group.shippingOptions.find((opt: any) => opt.id === group.selectedShipping)?.id;
      if (!selectedId) {
        setFormError(`No shipping method is available for ${group.vendorName}. Please update your cart.`);
        return;
      }
      shippingSelections.push({ storeId: group.vendorId, policyId: selectedId });
    }

    setIsProcessing(true);
    try {
      const res = await apiFetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            firstName: selectedAddress.firstName,
            lastName: selectedAddress.lastName,
            phone: selectedAddress.phone,
            streetAddress: selectedAddress.streetAddress || selectedAddress.address,
            city: selectedAddress.city,
            region: selectedAddress.region,
            country: selectedAddress.country,
            postalCode: selectedAddress.postalCode,
          },
          paymentMethod: selectedPaymentMethod.provider,
          paymentMethodId: selectedPaymentMethod.id,
          paymentPhone: selectedPaymentMethod.accountNumber || selectedPaymentMethod.phone,
          shippingSelections,
          couponCode: appliedCoupon?.code,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Failed to place order");
      }

      const data = await res.json();
      router.push(`/checkout/success?orderId=${data.order.id}`);
    } catch (e: any) {
      setFormError(e?.message || "Something went wrong while placing your order");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Checkout Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-emerald-600">
              AfriCart
            </Link>
            <div className="flex items-center gap-2 text-gray-600">
              <Lock className="h-5 w-5" />
              <span className="hidden sm:inline font-medium">
                Secure Checkout
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Security Badge */}
      <div className="bg-emerald-50 border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-center gap-2 text-emerald-700 text-sm">
            <Shield className="h-4 w-4" />
            <span>Your payment information is protected with SSL encryption</span>
          </div>
        </div>
      </div>

      {/* Checkout Steps */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <CheckoutSteps currentStep={currentStep} />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mr-3" />
          <span className="text-gray-600">Loading checkout details...</span>
        </div>
      )}

      {!loading && error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-900">Unable to load checkout</h2>
            <p className="text-sm text-gray-600 mt-2">{error}</p>
            <button
              type="button"
              onClick={() => fetchData()}
              className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading && !error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {formError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 mb-6" role="alert">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm font-medium text-red-700">{formError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Forms */}
            <div className="lg:col-span-2 space-y-6">
              {/* Delivery Information */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold">Delivery Information</h2>
                  {!showAddressForm && (
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                    >
                      + Add New Address
                    </button>
                  )}
                </div>

                {showAddressForm ? (
                  <AddressForm
                    onSave={async (newAddr) => {
                      setFormError(null);
                      const nameParts = String(newAddr.name || "").trim().split(/\s+/).filter(Boolean);
                      if (nameParts.length < 2) {
                        throw new Error("Please enter both first and last name.");
                      }
                      if (!String(newAddr.phone || "").trim() || !String(newAddr.address || "").trim() || !String(newAddr.city || "").trim() || !String(newAddr.region || "").trim() || !String(newAddr.country || "").trim()) {
                        throw new Error("Please complete all required address fields.");
                      }
                      const res = await apiFetch("/api/addresses", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          firstName: nameParts[0],
                          lastName: nameParts.slice(1).join(" "),
                          phone: String(newAddr.phone).trim(),
                          streetAddress: String(newAddr.address).trim(),
                          city: String(newAddr.city).trim(),
                          region: String(newAddr.region).trim(),
                          country: String(newAddr.country).trim(),
                          postalCode: String(newAddr.postalCode || "").trim() || undefined,
                          type: "shipping",
                          isDefault: addresses.length === 0,
                        }),
                      });
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        throw new Error(err.message || err.error || "Failed to save address");
                      }
                      const data = await res.json();
                      let updatedList: any[] = [];
                      if (Array.isArray(data)) {
                        updatedList = data.filter((a: any) => a && a.id);
                      } else if (data.addresses && Array.isArray(data.addresses)) {
                        updatedList = data.addresses.filter((a: any) => a && a.id);
                      } else if (data.address && data.address.id) {
                        updatedList = [...addresses.filter(Boolean), data.address];
                      } else if (data.id) {
                        updatedList = [...addresses.filter(Boolean), data];
                      } else {
                        const reload = await apiFetch("/api/addresses");
                        if (reload.ok) {
                          const reData = await reload.json();
                          updatedList = (Array.isArray(reData) ? reData : reData.addresses || []).filter((a: any) => a && a.id);
                        }
                      }
                      setAddresses(updatedList);
                      const saved = updatedList.find((a: any) => a.isDefault) || updatedList[updatedList.length - 1] || null;
                      setSelectedAddress(saved);
                      setShowAddressForm(false);
                    }}
                    onCancel={() => setShowAddressForm(false)}
                  />
                ) : (
                  <div className="space-y-4">
                    {addresses.filter((a) => a && a.id).length === 0 ? (
                      <p className="text-sm text-gray-500">No saved addresses found. Please add a new address above.</p>
                    ) : (
                      addresses.filter((a) => a && a.id).map((address) => (
                        <AddressCard
                          key={address.id}
                          address={{
                            id: address.id,
                            name: `${address.firstName || ""} ${address.lastName || ""}`.trim() || "Name not provided",
                            phone: address.phone || "",
                            email: "",
                            country: address.country || "",
                            region: address.region || "",
                            city: address.city || "",
                            address: address.streetAddress || address.address || "",
                            postalCode: address.postalCode || "",
                            isDefault: address.isDefault || false,
                          }}
                          isSelected={selectedAddress?.id === address.id}
                          onSelect={() => setSelectedAddress(address)}
                          onEdit={() => setShowAddressForm(true)}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Multi-Vendor Notice */}
              {vendorGroups.length > 1 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800">
                    <span className="font-semibold">Note:</span> Your order contains
                    items from {vendorGroups.length} different stores. Products may arrive
                    separately with different delivery dates.
                  </p>
                </div>
              )}

              {/* Shipping Method & Order Review */}
              {vendorGroups.map((vendor, index) => (
                <div key={vendor.vendorId}>
                  <VendorOrderReview vendor={vendor} index={index} />
                  <div className="mt-4">
                    <ShippingOptions
                      vendor={vendor}
                      onShippingChange={handleShippingChange}
                    />
                  </div>
                </div>
              ))}

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold mb-6">Payment Method</h2>
                <PaymentMethods
                  savedPaymentMethods={savedPaymentMethods}
                  selectedPaymentMethod={selectedPaymentMethod}
                  onSelectPaymentMethod={setSelectedPaymentMethod}
                  onAddNewPaymentMethod={handleAddNewPaymentMethod}
                />
              </div>

              {/* Terms and Conditions */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="text-emerald-600 hover:underline"
                    >
                      Terms and Conditions
                    </Link>
                    ,{" "}
                    <Link
                      href="/privacy"
                      className="text-emerald-600 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    , and{" "}
                    <Link
                      href="/return-policy"
                      className="text-emerald-600 hover:underline"
                    >
                      Return Policy
                    </Link>
                  </span>
                </label>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <CouponBox
                  appliedCoupon={appliedCoupon}
                  onApplyCoupon={setAppliedCoupon}
                  subtotal={calculateSubtotal()}
                />
                <OrderSummary
                  subtotal={calculateSubtotal()}
                  shipping={calculateShipping()}
                  discount={calculateDiscount()}
                  total={calculateTotal()}
                  shippingPending={vendorGroups.some((g: any) => g.policiesLoading)}
                  shippingUnavailable={vendorGroups.some((g: any) => Boolean(g.policiesError) || g.shippingOptions.length === 0)}
                />
                <PlaceOrderButton
                  isProcessing={isProcessing}
                  isDisabled={!agreeToTerms || cartItems.length === 0 || !shippingTotalsReady}
                  onPlaceOrder={handlePlaceOrder}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Checkout Button */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-4 z-40">
        <PlaceOrderButton
          isProcessing={isProcessing}
          isDisabled={!agreeToTerms || cartItems.length === 0 || !shippingTotalsReady}
          onPlaceOrder={handlePlaceOrder}
          total={shippingTotalsReady ? calculateTotal() : undefined}
        />
      </div>
    </div>
  );
}
