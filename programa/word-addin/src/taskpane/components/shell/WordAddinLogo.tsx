import React from "react";
import { cn } from "../../../shared/lib/utils";

interface WordAddinLogoProps {
  size?: "md" | "lg";
  className?: string;
}

function Dz23Shield({ size }: { size: number }): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="shrink-0 text-[#4b28f0]"
      fill="none"
      height={size}
      viewBox="0 0 32 36"
      width={size}
    >
      <path
        d="M16 2 28 6v10c0 8.3-4.8 14.1-12 18-7.2-3.9-12-9.7-12-18V6l12-4Z"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="m10 17 4 4 8-9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
    </svg>
  );
}

/** DZ23 logo lockup shared by branded Word add-in surfaces. */
export function WordAddinLogo({
  size = "md",
  className,
}: WordAddinLogoProps): React.ReactElement {
  const large = size === "lg";
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Dz23Shield size={large ? 30 : 22} />
      <span
        className={cn(
          "font-serif font-light text-foreground",
          large ? "text-4xl" : "text-2xl"
        )}
      >
        DZ23 Jurídico.IA
      </span>
    </div>
  );
}
