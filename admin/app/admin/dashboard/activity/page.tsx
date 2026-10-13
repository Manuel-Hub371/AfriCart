"use client";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Activity } from "lucide-react";

export default function RecentActivityPage() {
  return (
    <AdminPageShell
      title="Recent Activity"
      description="Real-time platform activity and events"
    >
      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-5 h-5 text-primary-700" />
          <h3 className="text-base font-semibold text-neutral-900">Platform Activity</h3>
        </div>
        <p className="text-sm text-neutral-600">
          Real-time activity feed will be displayed here once the backend API is integrated.
        </p>
      </div>
    </AdminPageShell>
  );
}
