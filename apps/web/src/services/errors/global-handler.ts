import { getLogger } from "../logger/index";
import { reportLovableError } from "../../lib/lovable-error-reporting";

const logger = getLogger("GlobalError");

export const installGlobalErrorHandlers = () => {
  if (typeof window === "undefined") return;

  window.onerror = (message, source, lineno, colno, error) => {
    logger.error("Global window error", { message, source, lineno, colno, error });
    if (error instanceof Error) {
      reportLovableError(error, { boundary: "window_onerror" });
    }
    return false;
  };

  window.onunhandledrejection = (event) => {
    logger.error("Unhandled promise rejection", { reason: event.reason });
    if (event.reason instanceof Error) {
      reportLovableError(event.reason, { boundary: "window_onunhandledrejection" });
    }
  };

  logger.info("Global error handlers installed");
};
