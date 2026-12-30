"use client";

import { DollarSign, Clock, CheckCircle } from "lucide-react";

interface PayoutCardProps {
  completedPayouts: number;
  pendingPayouts: number;
}

const currency = (value: number) =>
  `GH₵${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function PayoutCard({ completedPayouts, pendingPayouts }: PayoutCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Settlement Summary</h3>
        <p className="text-sm text-gray-600">Revenue status based on order completion</p>
      </div>

      <div className="mb-6 p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-emerald-700 mb-1">Completed Order Net Earnings</p>
            <h2 className="text-4xl font-bold text-emerald-900">{currency(completedPayouts)}</h2>
            <p className="text-xs text-emerald-600 mt-1">From delivered orders</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
        </div>
      </div>

      <div className="mb-6 p-5 rounded-lg border border-yellow-200 bg-yellow-50">
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-yellow-900 mb-1">Pending Orders Net Earnings</p>
            <p className="text-2xl font-bold text-yellow-900">{currency(pendingPayouts)}</p>
            <p className="text-xs text-yellow-700 mt-2">
              Pending until the related customer orders are marked delivered.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
        <DollarSign className="h-5 w-5 text-gray-500 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-gray-900">Payouts</p>
          <p className="text-xs text-gray-600">
            Withdrawal requests are not enabled in this dashboard. Configure payout details under Store Settings → Payment Settings.
          </p>
        </div>
      </div>
    </div>
  );
}
