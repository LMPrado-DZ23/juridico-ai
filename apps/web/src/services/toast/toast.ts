import { toast } from "sonner";
import { getLogger } from "../logger";

const logger = getLogger("Toast");

/**
 * Type-safe toast system that also logs events
 */
export const notify = {
  success: (message: string, description?: string) => {
    logger.info(`Success toast: ${message}`);
    toast.success(message, { description });
  },
  error: (message: string, error?: unknown) => {
    const logMsg = error instanceof Error ? error.message : "Unknown error";
    logger.error(`Error toast: ${message}`, { error: logMsg });
    toast.error(message, { 
      description: error instanceof Error ? error.message : undefined 
    });
  },
  info: (message: string, description?: string) => {
    logger.info(`Info toast: ${message}`);
    toast(message, { description });
  },
  warning: (message: string, description?: string) => {
    logger.warn(`Warning toast: ${message}`);
    toast.warning(message, { description });
  },
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: (data: T) => string;
      error: (err: unknown) => string;
    }
  ) => {
    return toast.promise(promise, messages);
  }
};
