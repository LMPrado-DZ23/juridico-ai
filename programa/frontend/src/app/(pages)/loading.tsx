import { SiteLogo } from "@/app/components/site-logo";

/** Route-level skeleton for authenticated pages.
 *
 * It intentionally mirrors the durable app chrome without inventing a case,
 * document, count, or assistant answer. Next renders it while a route is
 * being streamed, so navigation gives feedback immediately.
 */
export default function PagesLoading() {
    return (
        <div
            className="flex h-full min-h-0 w-full flex-col bg-app-background p-4 sm:p-6"
        >
            <p role="status" aria-live="polite" className="mb-2 text-xs text-muted-foreground">
                Carregando página…
            </p>
            <div aria-busy="true" className="flex min-h-0 flex-1 flex-col">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div aria-hidden="true" className="shrink-0">
                        <SiteLogo size="sm" />
                    </div>
                    <div aria-hidden="true" className="h-9 w-24 motion-safe:animate-pulse rounded-lg bg-muted" />
                </div>
                <div className="mb-5 space-y-2" aria-hidden="true">
                    <div className="h-8 w-56 max-w-full motion-safe:animate-pulse rounded-md bg-muted" />
                    <div className="h-4 w-80 max-w-full motion-safe:animate-pulse rounded-md bg-muted/70" />
                </div>
                <div aria-hidden="true" className="grid flex-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="min-h-[12rem] motion-safe:animate-pulse rounded-2xl border border-border/70 bg-card" />
                    <div className="min-h-[12rem] motion-safe:animate-pulse rounded-2xl border border-border/70 bg-card" />
                </div>
            </div>
        </div>
    );
}
