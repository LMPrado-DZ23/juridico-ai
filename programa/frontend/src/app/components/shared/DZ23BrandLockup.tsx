import { cn } from "@/app/lib/utils";

/** The DZ23 product identity used by the desktop shell and workspace chrome. */
export function DZ23BrandLockup({ compact = false }: { compact?: boolean }) {
    return (
        <div
            data-slot="dz23-brand-lockup"
            className={cn(
                "flex min-w-0 items-center",
                compact ? "gap-2" : "gap-2.5",
            )}
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- local brand asset is part of the desktop bundle */}
            <img
                src="/dz23-escudo.png"
                alt=""
                aria-hidden="true"
                className={cn(
                    "shrink-0 object-contain",
                    compact ? "h-7 w-7" : "h-8 w-8",
                )}
            />
            <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold tracking-[-0.01em] text-slate-950 dark:text-white">
                    DZ23 Jurídico.IA
                </span>
                {!compact && (
                    <span className="block truncate text-[10px] font-medium uppercase tracking-[0.16em] text-violet-600 dark:text-violet-300">
                        área de trabalho
                    </span>
                )}
            </span>
        </div>
    );
}
