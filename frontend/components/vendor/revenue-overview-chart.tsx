"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface RevenueOverviewChartProps {
  data?: Array<{ label: string; current: number; previous: number }>;
}

export function RevenueOverviewChart({ data }: RevenueOverviewChartProps) {
  const chartData = data && data.length > 0 ? data : [];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Revenue Overview</h3>
        <p className="text-sm text-gray-600">Daily revenue comparison - Current vs Previous Period</p>
      </div>
      {chartData.length === 0 ? (
        <div className="h-[350px] flex items-center justify-center text-center p-6 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
          <p className="text-sm text-gray-500">
            No revenue recorded in this period yet. A daily breakdown will appear once your store has completed orders.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="label"
              tick={{ fill: "#6b7280", fontSize: 12 }}
              stroke="#e5e7eb"
              interval={4}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 12 }}
              stroke="#e5e7eb"
              tickFormatter={(value) => `GH₵${(value / 1000).toFixed(1)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value: any) => `GH₵${Number(value || 0).toLocaleString()}`}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} iconType="line" />
            <Line
              type="monotone"
              dataKey="current"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Current Period"
            />
            <Line
              type="monotone"
              dataKey="previous"
              stroke="#94a3b8"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
              name="Previous Period"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
