"use client";

import { Button } from "@/components/ui/button";
import { Package, Download, X } from "lucide-react";

interface BulkInventoryActionsProps {
  selectedCount: number;
  onClearSelection: () => void;
  onAction: (action: string) => void;
}

export function BulkInventoryActions({
  selectedCount,
  onClearSelection,
  onAction,
}: BulkInventoryActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-gray-900 text-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
            <Package className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">
              {selectedCount} {selectedCount === 1 ? "item" : "items"}
            </p>
            <p className="text-xs text-gray-400">selected</p>
          </div>
        </div>
        <div className="h-10 w-px bg-gray-700"></div>
        <Button
          size="sm"
          variant="ghost"
          className="h-9 text-white hover:bg-white/10 hover:text-white"
          onClick={() => onAction("export")}
        >
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-9 text-gray-300 hover:bg-white/10 hover:text-white"
          onClick={onClearSelection}
          aria-label="Clear selection"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
