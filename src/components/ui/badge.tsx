import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "border-border-strong bg-surface text-text-dim hover:bg-surface/80",
        destructive:
          "border-danger/30 bg-danger/15 text-danger hover:bg-danger/20",
        outline: "border-border text-foreground",
        // Eco-Carbón semantic badges
        gradeA:
          "border-[#00E5A0] bg-[#00E5A0]/15 text-[#00E5A0] font-bold shadow-[0_0_10px_rgba(0,229,160,0.15)]",
        gradeB:
          "border-[#4FC3F7] bg-[#4FC3F7]/15 text-[#4FC3F7] font-bold shadow-[0_0_10px_rgba(79,195,247,0.15)]",
        gradeC:
          "border-[#FFB627] bg-[#FFB627]/15 text-[#FFB627] font-bold shadow-[0_0_10px_rgba(255,182,39,0.15)]",
        gradeR:
          "border-[#2E3848] bg-[#1B232F] text-[#A8B3C4] font-medium",
        verified:
          "border-[#00E5A0]/60 bg-[#00E5A0]/15 text-[#00E5A0] font-medium tracking-wide",
        accent:
          "border-[#4FC3F7]/60 bg-[#4FC3F7]/15 text-[#4FC3F7] font-medium",
        escrow:
          "border-[#00E5A0]/40 bg-[#00E5A0]/10 text-[#00E5A0] font-mono text-[11px]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
