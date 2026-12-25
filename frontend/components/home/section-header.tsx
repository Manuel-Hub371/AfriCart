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
        "flex items-end justify-between gap-5 mb-[26px]",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div className={cn(align === "center" && "text-center")}>
        {eyebrow && <span className="ac-eyebrow">{eyebrow}</span>}
        <h2 className="font-heading font-extrabold text-[30px] leading-[1.2] tracking-[-1px] text-africart-ink mt-[7px] mb-1 max-[760px]:text-[24px]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[11px] text-africart-muted m-0 max-[760px]:text-[9px]">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <Link href={action.href} className="ac-more shrink-0 max-[760px]:text-[8px]">
          {action.label}
        </Link>
      )}
      {right}
    </div>
  );
}
