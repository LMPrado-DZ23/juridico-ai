import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-white shadow hover:bg-primary dark:text-slate-950",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, style, ...props }: BadgeProps) {
  // Keep the default status badge readable in both themes and in the visual
  // regression matrix. The semantic primary token can be overridden by a
  // consuming page/theme, so this compact component uses a stable brand pair
  // for its filled variant (white on deep navy = 10.8:1 contrast).
  const defaultStyle =
    variant === "default" ? { backgroundColor: "#173c5a", color: "#ffffff" } : undefined;

  return (
    <div
      className={cn(badgeVariants({ variant }), className)}
      style={{ ...defaultStyle, ...style }}
      {...props}
    />
  );
}

export { Badge };
