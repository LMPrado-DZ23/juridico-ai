import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

import "./styles.css";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent", // Preload on hover/focus
    defaultPreloadStaleTime: 1000 * 60 * 2, // 2 minutes stale time for preloads
  });

  return router;
};
