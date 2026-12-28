"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, CreditCard, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

function formatCurrency(value: unknown, fallback = "—") {
  if (value === null || value === undefined || value === "") return fallback;
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `GH₵${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : fallback;
}

export default function FinancePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFinanceData() {
      try {
        setLoading(true);
        const res = await apiFetch("/api/admin/finance");
        if (res.ok) {
          const financeData = await res.json();
          setData(financeData);
        }
      } catch (err) {
        console.error("Failed to fetch finance data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadFinanceData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-600">Loading financial data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-primary-700" /> Financial Overview
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Revenue, commissions, and payout management
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Total Revenue</span>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-700">
            {formatCurrency(data?.totalRevenue)}
          </p>
          <p className="text-xs text-neutral-600 mt-2">All completed transactions</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Platform Commission</span>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-700">
            {formatCurrency(data?.platformCommission)}
          </p>
          <p className="text-xs text-neutral-600 mt-2">Total commissions earned</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Pending Payouts</span>
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-amber-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-amber-700">
            {formatCurrency(data?.pendingPayouts)}
          </p>
          <p className="text-xs text-neutral-600 mt-2">{data?.pendingPayoutCount || 0} requests</p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">Recent Transactions</h3>
        {Array.isArray(data?.recentTransactions) && data.recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 font-semibold text-xs uppercase">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {data.recentTransactions.map((txn: any) => (
                  <tr key={txn.id} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-mono text-neutral-900">{txn.id}</td>
                    <td className="py-3 px-4 text-neutral-700">{txn.type}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-neutral-900">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        txn.status === "COMPLETED"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {txn.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-600">
                      {new Date(txn.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm text-neutral-500">No transaction data available</p>
          </div>
        )}
      </div>
    </div>
  );
}
