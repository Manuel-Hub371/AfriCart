export interface SupportedPaymentProvider {
  value: string;
  label: string;
  shortLabel: string;
}

export interface SupportedPaymentMethod {
  id: "mobile_money";
  label: string;
  providers: SupportedPaymentProvider[];
}

export const SUPPORTED_PAYMENT_METHODS: SupportedPaymentMethod[] = [
  {
    id: "mobile_money",
    label: "Mobile Money",
    providers: [
      { value: "MTN", label: "MTN Mobile Money", shortLabel: "MTN MoMo" },
      { value: "Telecel", label: "Telecel Cash (Vodafone)", shortLabel: "Telecel Cash" },
      { value: "AT", label: "AT Money (AirtelTigo)", shortLabel: "AT Money" },
    ],
  },
];

export const PAYMENT_CHECKOUT_SECURITY = {
  message: "Your payment information is protected with SSL encryption.",
};
