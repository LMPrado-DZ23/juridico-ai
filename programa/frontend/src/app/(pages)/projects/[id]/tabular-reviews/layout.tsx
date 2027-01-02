import type { ReactNode } from "react";
import { MissionRouteGate } from "@/app/components/shared/MissionRouteGate";

/** Blocks project-scoped tabular reviews, including review detail routes. */
export default function ProjectTabularReviewsLayout({
    children,
}: {
    children: ReactNode;
}) {
    return <MissionRouteGate>{children}</MissionRouteGate>;
}
