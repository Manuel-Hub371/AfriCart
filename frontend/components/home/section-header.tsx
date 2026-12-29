import Link from "next/link";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  action?: { label: string; href: string };
  right?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  right,
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-end justify-between gap-5 mb-6",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div className={cn(align === "center" && "text-center")}>
        {eyebrow && <span className="ac-eyebrow">{eyebrow}</span>}
        <h2 className="ac-section-title text-africart-ink mt-2 mb-1">
          {title}
        </h2>
        {subtitle && (
          <p className="ac-section-subtitle text-africart-muted m-0">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <Link href={action.href} className="ac-more shrink-0">
          {action.label}
        </Link>
      )}
      {right}
    </div>
  );
}
