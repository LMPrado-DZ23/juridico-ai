import type { ReactNode } from "react";
import { PlanningPage } from "@/app/components/shared/PlanningPage";

interface MissionRouteGateProps {
    children?: ReactNode;
}

/** Blocks an out-of-mission route without rendering its unfinished feature. */
export function MissionRouteGate({ children }: MissionRouteGateProps) {
    void children;
    return <PlanningPage />;
}
