"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

export interface Transaction {
  id: string;
  fullId: string;
  customer: string | null;
  type: string;
  grossAmount: number;
  fee: number;
  netAmount: number;
  status: "Completed" | "Pending" | "Cancelled" | "Refunded" | string;
  date: string;
}

interface TransactionTableProps {
  transactions: Transaction[];
  onViewDetails: (id: string) => void;
}

const typeConfig: Record<string, { label: string; className: string }> = {
  Sale: { label: "Sale", className: "bg-emerald-100 text-emerald-700" },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  Completed: { label: "Completed", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  Pending: { label: "Pending", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  Cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700 border-red-200" },
  Refunded: { label: "Refunded", className: "bg-gray-100 text-gray-700 border-gray-200" },
};

const ITEMS_PER_PAGE = 10;

const currency = (value: number) =>
  `GH₵${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function TransactionTable({ transactions, onViewDetails }: TransactionTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentTransactions = transactions.slice(startIndex, endIndex);

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
        <p className="text-sm text-gray-600 mt-1">Store order transactions and calculated platform fees</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Order ID</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Type</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Customer</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Gross Amount</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Fee</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Net Amount</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Status</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Date</th>
              <th className="text-left py-3 px-6 text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {currentTransactions.map((transaction) => {
              const typeInfo = typeConfig[transaction.type] || { label: transaction.type, className: "bg-gray-100 text-gray-700" };
              const statusInfo = statusConfig[transaction.status] || { label: transaction.status, className: "bg-gray-100 text-gray-700 border-gray-200" };
              return (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <span className="text-sm font-medium text-gray-900">{transaction.id}</span>
                  </td>
                  <td className="py-4 px-6">
                    <Badge className={typeInfo.className}>{typeInfo.label}</Badge>
                  </td>
                  <td className="py-4 px-6">
                    {transaction.customer ? (
                      <span className="text-sm text-gray-700">{transaction.customer}</span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-semibold text-gray-900">{currency(transaction.grossAmount)}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-red-600">-{currency(transaction.fee)}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-emerald-600">{currency(transaction.netAmount)}</span>
                  </td>
                  <td className="py-4 px-6">
                    <Badge variant="outline" className={`font-medium ${statusInfo.className}`}>
                      {statusInfo.label}
                    </Badge>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-700">{transaction.date}</span>
                  </td>
                  <td className="py-4 px-6">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(transaction.id)}
                      className="h-8 px-3"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
          <p className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(endIndex, transactions.length)} of {transactions.length} transactions
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="border-gray-200"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <span className="text-sm text-gray-600 px-3">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="border-gray-200"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {transactions.length === 0 && (
        <div className="p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No transactions yet</h3>
          <p className="text-gray-600">Your store order transactions will appear here</p>
        </div>
      )}
    </div>
  );
}
