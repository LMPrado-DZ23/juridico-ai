import type { ReactNode } from "react";
import { MissionRouteGate } from "@/app/components/shared/MissionRouteGate";

export default function TabularReviewsLayout({ children }: { children: ReactNode }) {
    return <MissionRouteGate>{children}</MissionRouteGate>;
}
