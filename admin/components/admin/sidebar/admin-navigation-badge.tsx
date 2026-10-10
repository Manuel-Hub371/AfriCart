"use client";

/**
 * Small count badge used in the admin sidebar.
 *
 * - loading  -> neutral skeleton pulse (never a hardcoded number)
 * - error / unavailable / zero -> renders nothing (avoids noisy "0" badges)
 * - positive -> shows the real count (99+ caps the display)
 */
export function AdminNavigationBadge({
  value,
  loading = false,
  collapsed = false,
}: {
  value?: number;
  loading?: boolean;
  collapsed?: boolean;
}) {
  if (loading) {
    return (
      <span
        aria-hidden="true"
        className="ml-auto inline-block h-4 w-6 animate-pulse rounded-full bg-slate-700/70"
      />
    );
  }

  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return null;
  }

  const label = value > 99 ? "99+" : String(value);

  return (
    <span
      className={`ml-auto inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300 ring-1 ring-inset ring-emerald-500/40 ${
        collapsed ? "absolute right-1 top-1 ml-0" : ""
      }`}
      aria-label={`${value} pending`}
    >
      {label}
    </span>
  );
}
