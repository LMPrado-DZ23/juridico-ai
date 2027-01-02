"use client";

import type { ReactNode } from "react";
import { MissionRouteGate } from "@/app/components/shared/MissionRouteGate";

export default function LibraryLayout({ children }: { children: ReactNode }) {
    return <MissionRouteGate>{children}</MissionRouteGate>;
}
