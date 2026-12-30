"use client";

import { usePathname } from "next/navigation";

/**
 * Keeps route changes legible without turning the application into a demo.
 * The key remounts only the route surface; data loading and business actions
 * remain owned by the page below it.
 */
export function RouteMotion({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="dz23-route-transition" data-route={pathname} key={pathname}>
            {children}
        </div>
    );
}
