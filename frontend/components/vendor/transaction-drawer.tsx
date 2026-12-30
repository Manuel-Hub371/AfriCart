"use client";

import { X, Calendar, DollarSign, User, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Transaction } from "./transaction-table";

interface TransactionDrawerProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

const statusConfig: Record<string, string> = {
  Completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  Cancelled: "bg-red-100 text-red-700 border-red-200",
  Refunded: "bg-gray-100 text-gray-700 border-gray-200",
};

const currency = (value: number) =>
  `GH₵${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function TransactionDrawer({ transaction, isOpen, onClose }: TransactionDrawerProps) {
  if (!isOpen || !transaction) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40 animate-in fade-in duration-200"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[500px] bg-white shadow-2xl z-50 animate-in slide-in-from-right duration-300 overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-semibold text-gray-900">Transaction Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Badge className="bg-emerald-100 text-emerald-700">{transaction.type}</Badge>
              <Badge
                variant="outline"
                className={`font-medium ${statusConfig[transaction.status] || "bg-gray-100 text-gray-700 border-gray-200"}`}
              >
                {transaction.status}
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{transaction.id}</h3>
            <p className="text-sm text-gray-600">Order Reference</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Transaction Date</p>
                <p className="text-sm text-gray-600">{transaction.date}</p>
              </div>
            </div>
          </div>

          {transaction.customer && (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-700">Customer</span>
              </div>
              <span className="text-sm font-medium text-gray-900">{transaction.customer}</span>
            </div>
          )}

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Financial Breakdown</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-700">Gross Amount</span>
                </div>
                <span className="text-lg font-semibold text-gray-900">{currency(transaction.grossAmount)}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-red-400" />
                  <span className="text-sm text-red-700">Platform Fee</span>
                </div>
                <span className="text-lg font-semibold text-red-700">-{currency(transaction.fee)}</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200">
                <div className="flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-900">Net Earnings</span>
                </div>
                <span className="text-xl font-bold text-emerald-900">{currency(transaction.netAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
