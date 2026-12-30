import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { OrderStatus } from "./order-status-badge";

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt?: string;
  updatedAt?: string;
}

function formatDateTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderTimeline({ status, createdAt, updatedAt }: OrderTimelineProps) {
  const statusOrder: OrderStatus[] = [
    "pending",
    "confirmed",
    "processing",
    "packed",
    "ready-to-ship",
    "shipped",
    "delivered",
  ];

  const terminal = status === "cancelled" || status === "returned" || status === "refunded";
  const currentIndex = terminal ? -1 : statusOrder.indexOf(status);

  const events: Array<{ label: string; timestamp: string; completed: boolean; current: boolean }> = [
    {
      label: "Order Placed",
      timestamp: formatDateTime(createdAt),
      completed: true,
      current: status === "pending",
    },
    ...statusOrder.slice(1).map((step, idx) => {
      const index = idx + 1;
      const completed = currentIndex >= index;
      const current = status === step;
      return {
        label: step
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" "),
        timestamp: current ? formatDateTime(updatedAt || createdAt) : "",
        completed,
        current,
      };
    }),
    ...(terminal
      ? [
          {
            label: status.charAt(0).toUpperCase() + status.slice(1),
            timestamp: formatDateTime(updatedAt || createdAt),
            completed: true,
            current: true,
          },
        ]
      : []),
  ];

  return (
    <div className="relative">
      <div className="space-y-4">
        {events.map((event, index) => (
          <div key={index} className="relative flex gap-4">
            {index < events.length - 1 && (
              <div
                className={`absolute left-[15px] top-8 w-0.5 h-full ${
                  event.completed ? "bg-emerald-500" : "bg-gray-300"
                }`}
              />
            )}

            <div className="relative z-10 flex-shrink-0">
              {event.completed ? (
                <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-white" />
                </div>
              ) : event.current ? (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                  <Clock className="h-5 w-5 text-white" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <Circle className="h-5 w-5 text-gray-400" />
                </div>
              )}
            </div>

            <div className="flex-1 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4
                    className={`font-medium ${
                      event.completed || event.current ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {event.label}
                  </h4>
                  {event.timestamp && (
                    <p className="text-sm text-gray-600 mt-0.5">{event.timestamp}</p>
                  )}
                </div>
                {event.current && (
                  <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                    Current
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
