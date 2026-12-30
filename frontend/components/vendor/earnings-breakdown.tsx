"use client";

import { DollarSign, Minus, Plus } from "lucide-react";

interface EarningsBreakdownProps {
  grossRevenue: number;
  platformFees: number;
  netEarnings: number;
  feeRate: number;
}

const currency = (value: number) =>
  `GH₵${Math.abs(Number(value || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function EarningsBreakdown({
  grossRevenue,
  platformFees,
  netEarnings,
  feeRate,
}: EarningsBreakdownProps) {
  const feePercent = `${(Number(feeRate || 0) * 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}%`;
  const items = [
    {
      label: "Order Revenue",
      amount: grossRevenue,
      type: "neutral" as const,
      description: "Sum of completed order line items",
    },
    {
      label: "Platform Commission",
      amount: -platformFees,
      type: "subtract" as const,
      description: `${feePercent} marketplace fee on completed orders`,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Earnings Breakdown</h3>
        <p className="text-sm text-gray-600">How your completed-order earnings are calculated</p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
            <div className="flex items-start gap-3 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${
                  item.type === "subtract"
                    ? "bg-red-100 text-red-600"
                    : "bg-blue-100 text-blue-600"
                }`}
              >
                {item.type === "subtract" ? (
                  <Minus className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
              </div>
            </div>
            <div className="text-right ml-4">
              <p
                className={`text-lg font-semibold ${
                  item.type === "subtract" ? "text-red-600" : "text-gray-900"
                }`}
              >
                {item.amount < 0 ? "-" : ""}
                {currency(item.amount)}
              </p>
            </div>
          </div>
        ))}

        <div className="pt-4 mt-2 border-t-2 border-gray-200">
          <div className="flex items-center justify-between p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-900">Net Earnings</p>
                <p className="text-xs text-emerald-700">Completed orders minus platform commission</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-emerald-900">{currency(netEarnings)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
