"use client";

import { ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AdminPageShellProps {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export function AdminPageShell({
  title,
  description,
  children,
  actions,
  loading = false,
  error = null,
  onRetry,
  breadcrumbs,
}: AdminPageShellProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-900 border-t-primary-700 dark:border-t-primary-400 rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Error</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{error}</p>
          {onRetry && (
            <Button onClick={onRetry} className="btn-primary mt-4">
              <RefreshCw className="w-4 h-4 mr-2" /> Try Again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-sm text-neutral-600 dark:text-neutral-400">
          {breadcrumbs.map((crumb, idx) => (
            <span key={idx} className="flex items-center">
              {idx > 0 && <span className="mx-2 text-neutral-400 dark:text-neutral-600">/</span>}
              {crumb.href ? (
                <a href={crumb.href} className="hover:text-primary-700 dark:hover:text-primary-400 transition-colors">
                  {crumb.label}
                </a>
              ) : (
                <span className="text-neutral-900 dark:text-white font-medium">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">{title}</h1>
          {description && <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{description}</p>}
        </div>
        {actions && <div className="self-start sm:self-auto">{actions}</div>}
      </div>

      {children}
    </div>
  );
}
