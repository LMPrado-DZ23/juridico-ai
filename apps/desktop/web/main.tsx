import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "../../web/src/router";

const router = getRouter();

createRoot(document).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
