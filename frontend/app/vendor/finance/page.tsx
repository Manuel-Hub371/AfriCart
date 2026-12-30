"use client";

import { useState, useEffect, useCallback } from "react";
import VendorSidebar from "@/components/vendor/vendor-sidebar";
import VendorTopbar from "@/components/vendor/vendor-topbar";
import { Button } from "@/components/ui/button";
import { FinanceSummaryCard } from "@/components/vendor/finance-summary-card";
import { RevenueOverviewChart } from "@/components/vendor/revenue-overview-chart";
import { EarningsBreakdown } from "@/components/vendor/earnings-breakdown";
import { PayoutCard } from "@/components/vendor/payout-card";
import { TransactionTable } from "@/components/vendor/transaction-table";
import { TransactionDrawer } from "@/components/vendor/transaction-drawer";
import {
  Download,
  DollarSign,
  CreditCard,
  Wallet,
  ArrowUpRight,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export default function VendorFinancePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [transactionDrawerOpen, setTransactionDrawerOpen] = useState(false);

  const [financeData, setFinanceData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFinance = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/api/vendor/finance");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load vendor finance data");
      }
      setFinanceData(data);
    } catch (err: any) {
      setError(err.message || "Failed to load vendor finance data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const summary = financeData?.summary || {};
  const changes = financeData?.changes || {};
  const feeRate = typeof financeData?.feeRate === "number" ? financeData.feeRate : 0;
  const transactions = financeData?.transactions || [];

  const handleExportReport = () => {
    if (transactions.length === 0) return;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Transaction ID,Customer,Gross Amount,Fee,Net Amount,Status,Date"]
        .concat(
          transactions.map(
            (t: any) =>
              `"${t.id}","${t.customer || ""}",${t.grossAmount},${t.fee},${t.netAmount},"${t.status}","${t.date}"`
          )
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vendor_finance_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewTransaction = (id: string) => {
    const transaction = transactions.find((t: any) => t.id === id || t.fullId === id);
    if (transaction) {
      setSelectedTransaction(transaction);
      setTransactionDrawerOpen(true);
    }
  };

  const feePercentLabel = `${(feeRate * 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}%`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <VendorSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <VendorTopbar
          onMenuClick={() => setSidebarOpen(true)}
          breadcrumbs={[
            { label: "Dashboard", href: "/vendor" },
            { label: "Finance" },
          ]}
        />

        <main className="flex-1 overflow-auto">
          <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
                  Financial Dashboard
                </h1>
                <p className="text-gray-600 text-sm">
                  Track real store gross earnings, platform commissions, and order transaction history.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleExportReport}
                  disabled={transactions.length === 0}
                  className="h-10 px-4 border-gray-200 hover:bg-gray-50 rounded-xl"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-gray-200 shadow-sm">
                <Loader2 className="h-10 w-10 text-emerald-600 animate-spin mx-auto mb-3" />
                <p className="text-gray-500 font-medium text-sm">Loading financial data...</p>
              </div>
            ) : error ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-red-200 shadow-sm">
                <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
                <p className="text-red-700 text-sm mb-4">{error}</p>
                <Button onClick={loadFinance} variant="outline" className="rounded-xl">
                  Try Again
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  <FinanceSummaryCard
                    title="Gross Sales"
                    value={summary.grossRevenue || 0}
                    change={changes.grossRevenue ?? undefined}
                    trend={typeof changes.grossRevenue === "number" && changes.grossRevenue < 0 ? "down" : "up"}
                    icon={DollarSign}
                    description="Completed customer purchases before fees"
                  />
                  <FinanceSummaryCard
                    title="Platform Commission"
                    value={summary.platformFees || 0}
                    change={changes.platformFees ?? undefined}
                    trend={typeof changes.platformFees === "number" && changes.platformFees < 0 ? "down" : "up"}
                    icon={CreditCard}
                    description={`Marketplace commission (${feePercentLabel})`}
                  />
                  <FinanceSummaryCard
                    title="Net Earnings"
                    value={summary.netEarnings || 0}
                    change={changes.netEarnings ?? undefined}
                    trend={typeof changes.netEarnings === "number" && changes.netEarnings < 0 ? "down" : "up"}
                    icon={Wallet}
                    description="Your net store earnings"
                    highlight={true}
                  />
                  <FinanceSummaryCard
                    title="Pending Orders"
                    value={summary.pendingPayouts || 0}
                    icon={Clock}
                    description="Net earnings from orders not yet delivered"
                  />
                  <FinanceSummaryCard
                    title="Completed Orders"
                    value={summary.completedPayouts || 0}
                    change={changes.completedPayouts ?? undefined}
                    trend={typeof changes.completedPayouts === "number" && changes.completedPayouts < 0 ? "down" : "up"}
                    icon={ArrowUpRight}
                    description="Net earnings from delivered orders"
                  />
                </div>

                <div className="mb-8">
                  <RevenueOverviewChart data={financeData?.revenueSeries} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  <EarningsBreakdown
                    grossRevenue={summary.grossRevenue || 0}
                    platformFees={summary.platformFees || 0}
                    netEarnings={summary.netEarnings || 0}
                    feeRate={feeRate}
                  />
                  <PayoutCard
                    completedPayouts={summary.completedPayouts || 0}
                    pendingPayouts={summary.pendingPayouts || 0}
                  />
                </div>

                <TransactionTable
                  transactions={transactions}
                  onViewDetails={handleViewTransaction}
                />
              </>
            )}
          </div>
        </main>
      </div>

      <TransactionDrawer
        transaction={selectedTransaction}
        isOpen={transactionDrawerOpen}
        onClose={() => setTransactionDrawerOpen(false)}
      />
    </div>
  );
}
