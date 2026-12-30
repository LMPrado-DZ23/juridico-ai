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
            aria-busy="true"
            aria-live="polite"
            aria-label="Carregando página"
        >
            <div className="mb-6 flex items-center justify-between gap-4">
                <SiteLogo size="sm" />
                <div className="h-9 w-24 motion-safe:animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="mb-5 space-y-2">
                <div className="h-8 w-56 motion-safe:animate-pulse rounded-md bg-muted" />
                <div className="h-4 w-80 max-w-full motion-safe:animate-pulse rounded-md bg-muted/70" />
            </div>
            <div className="grid flex-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="motion-safe:animate-pulse rounded-2xl border border-border/70 bg-card" />
                <div className="motion-safe:animate-pulse rounded-2xl border border-border/70 bg-card" />
            </div>
        </div>
    );
}
