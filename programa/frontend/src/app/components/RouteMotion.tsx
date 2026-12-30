"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Keeps route changes legible without turning the application into a demo.
 * The key remounts only the route surface; data loading and business actions
 * remain owned by the page below it.
 */
export function RouteMotion({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const surfaceRef = useRef<HTMLDivElement>(null);
    const initialPathRef = useRef(pathname);

    useEffect(() => {
        // CSS owns the first paint. WAAPI is reserved for real route changes,
        // avoiding a duplicated animation during hydration/Strict Mode.
        if (pathname === initialPathRef.current) {
            return;
        }

        const surface = surfaceRef.current;
        if (!surface || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        if (typeof surface.animate !== "function") {
            return;
        }

        const animation = surface.animate(
            [
                { opacity: 0.72, transform: "translateY(4px)" },
                { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 180, easing: "ease-out", fill: "both" },
        );

        return () => animation.cancel();
    }, [pathname]);

    return (
        <div className="dz23-route-transition" ref={surfaceRef}>
            {children}
        </div>
    );
}
