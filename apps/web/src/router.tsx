import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { createQueryClient } from "./services/query-client";

import "./styles.css";

export const getRouter = () => {
  const queryClient = createQueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent", // Preload on hover/focus
    defaultPreloadStaleTime: 1000 * 60 * 2, // 2 minutes stale time for preloads
  });

  return router;
};
