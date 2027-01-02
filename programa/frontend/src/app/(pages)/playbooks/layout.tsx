"use client";

import type { ReactNode } from "react";
import { MissionRouteGate } from "@/app/components/shared/MissionRouteGate";

/** Blocks the out-of-mission playbooks tree, including its dynamic children. */
export default function PlaybooksLayout({ children }: { children: ReactNode }) {
  return <MissionRouteGate>{children}</MissionRouteGate>;
}
