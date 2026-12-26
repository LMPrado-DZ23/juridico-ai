import { getLogger } from "../logger/index";

const logger = getLogger("GlobalError");

export const installGlobalErrorHandlers = () => {
  if (typeof window === "undefined") return;

  window.onerror = () => {
    logger.error("Global window error", { boundary: "window_onerror" });
    return false;
  };

  window.onunhandledrejection = () => {
    logger.error("Unhandled promise rejection", { boundary: "window_onunhandledrejection" });
  };

  logger.info("Global error handlers installed");
};
