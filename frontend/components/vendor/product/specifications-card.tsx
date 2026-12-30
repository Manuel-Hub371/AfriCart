"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";

export interface SpecificationRow {
  id: string;
  key: string;
  value: string;
}

interface SpecificationsCardProps {
  specifications?: SpecificationRow[];
  onChangeSpecifications?: (rows: SpecificationRow[]) => void;
  weight?: number;
  onWeightChange?: (val: number) => void;
  dimensions?: { length?: number; width?: number; height?: number };
  onDimensionsChange?: (dims: { length?: number; width?: number; height?: number }) => void;
}

function parseOptionalNumber(raw: string): number | undefined {
  if (raw.trim() === "") return undefined;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export default function SpecificationsCard({
  specifications = [],
  onChangeSpecifications,
  weight = 0,
  onWeightChange,
  dimensions = {},
  onDimensionsChange,
}: SpecificationsCardProps) {
  const updateRow = (id: string, field: "key" | "value", value: string) => {
    onChangeSpecifications?.(specifications.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const addRow = () => {
    onChangeSpecifications?.([
      ...specifications,
      { id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, key: "", value: "" },
    ]);
  };

  const removeRow = (id: string) => {
    onChangeSpecifications?.(specifications.filter((row) => row.id !== id));
  };

  const updateDimension = (field: "length" | "width" | "height", raw: string) => {
    onDimensionsChange?.({ ...dimensions, [field]: parseOptionalNumber(raw) });
  };

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-2">Specifications</h2>
      <p className="text-xs text-gray-500 mb-6">
        Add the attributes buyers should see on the product page, such as material, size, colour, fit, storage, RAM, processor, or screen size.
      </p>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={weight || ""}
              onChange={(e) => onWeightChange?.(parseOptionalNumber(e.target.value) || 0)}
              placeholder="e.g., 0.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dimensions (cm)</label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="number"
                min="0"
                step="0.1"
                value={dimensions.length ?? ""}
                onChange={(e) => updateDimension("length", e.target.value)}
                placeholder="Length"
                aria-label="Length in centimetres"
              />
              <Input
                type="number"
                min="0"
                step="0.1"
                value={dimensions.width ?? ""}
                onChange={(e) => updateDimension("width", e.target.value)}
                placeholder="Width"
                aria-label="Width in centimetres"
              />
              <Input
                type="number"
                min="0"
                step="0.1"
                value={dimensions.height ?? ""}
                onChange={(e) => updateDimension("height", e.target.value)}
                placeholder="Height"
                aria-label="Height in centimetres"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-700">Product Attributes</label>
            <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1.5">
              <Plus className="h-4 w-4" /> Add attribute
            </Button>
          </div>

          {specifications.length === 0 ? (
            <p className="text-xs text-gray-500 rounded-lg border border-dashed border-gray-300 p-4">
              No specifications added yet. Use &ldquo;Add attribute&rdquo; to enter product-specific details.
            </p>
          ) : (
            <div className="space-y-2">
              {specifications.map((row) => (
                <div key={row.id} className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-2">
                  <Input
                    value={row.key}
                    onChange={(e) => updateRow(row.id, "key", e.target.value)}
                    placeholder="Attribute (e.g., Material)"
                    aria-label="Specification name"
                  />
                  <Input
                    value={row.value}
                    onChange={(e) => updateRow(row.id, "value", e.target.value)}
                    placeholder="Value (e.g., 100% Cotton)"
                    aria-label="Specification value"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(row.id)}
                    aria-label="Remove specification"
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
