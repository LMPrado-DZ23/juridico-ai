import { SiteLogo } from "@/app/components/site-logo";

/**
 * The single full-screen loading state. Every gate in the provider/layout
 * chain (Suspense fallback, MFA gate, auth-loading layout) must render this
 * exact markup: the server and client can resolve those gates differently on
 * first paint, and identical DOM is what keeps that from being a hydration
 * mismatch.
 *
 * This is deliberately a skeleton instead of an unexplained spinner: it
 * gives the person an immediate spatial preview of the workspace while the
 * authenticated session is being checked. It contains no fabricated data.
 */
export function FullScreenLoader() {
    return (
        <div
            className="flex min-h-dvh items-center justify-center bg-app-background px-4 py-8"
        >
            <div className="w-full max-w-3xl space-y-5">
                <span
                    role="status"
                    aria-live="polite"
                    className="text-xs text-muted-foreground"
                >
                    Abrindo seu espaço de trabalho…
                </span>
                <div aria-busy="true" className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div aria-hidden="true" className="shrink-0">
                            <SiteLogo size="sm" />
                        </div>
                    </div>
                    <div
                        aria-hidden="true"
                        className="grid min-h-[22rem] grid-cols-1 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm md:grid-cols-[13rem_1fr]"
                    >
                        <div className="space-y-4 border-b border-border/70 p-4 md:border-b-0 md:border-r">
                            <div className="h-8 w-28 motion-safe:animate-pulse rounded-lg bg-muted" />
                            <div className="space-y-2 pt-4">
                                {["w-full", "w-4/5", "w-11/12", "w-3/4"].map(
                                    (width) => (
                                        <div
                                            key={width}
                                            className={`${width} h-9 motion-safe:animate-pulse rounded-lg bg-muted/70`}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                        <div className="space-y-5 p-6">
                            <div className="space-y-2">
                                <div className="h-7 w-2/5 motion-safe:animate-pulse rounded-md bg-muted" />
                                <div className="h-4 w-3/5 motion-safe:animate-pulse rounded-md bg-muted/70" />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {["w-full", "w-full", "w-full"].map((width, index) => (
                                    <div
                                        key={`${width}-${index}`}
                                        className="h-24 motion-safe:animate-pulse rounded-xl border border-border/60 bg-muted/40"
                                    />
                                ))}
                            </div>
                            <div className="h-32 motion-safe:animate-pulse rounded-xl border border-border/60 bg-muted/40" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
