"use client";

import { AdminPageShell } from "./admin-page-shell";
import { AlertCircle } from "lucide-react";

export interface AdminPlaceholderPageProps {
  title: string;
  description?: string;
  message?: string;
}

export function AdminPlaceholderPage({
  title,
  description,
  message = "This feature is ready for backend integration. The UI is complete and will display live data once the API endpoints are implemented.",
}: AdminPlaceholderPageProps) {
  return (
    <AdminPageShell title={title} description={description}>
      <div className="bg-white border border-neutral-200 rounded-lg p-8">
        <div className="flex flex-col items-center justify-center space-y-4 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-primary-700" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900">Frontend Ready</h3>
          <p className="text-sm text-neutral-600">{message}</p>
          <div className="bg-neutral-50 border border-neutral-200 rounded-md p-4 text-left w-full">
            <p className="text-xs font-medium text-neutral-700 mb-2">Expected Features:</p>
            <ul className="text-xs text-neutral-600 space-y-1">
              <li>• Data tables with search, filter, and sort capabilities</li>
              <li>• Detail views and action modals</li>
              <li>• Export and bulk operations</li>
              <li>• Real-time updates and status tracking</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminPageShell>
  );
}
