import { Result } from "@/types/result";
import { Page, PageParams } from "@/types/pagination";

/**
 * Generic Repository Contract
 */
export interface Repository<T, ID = string> {
  findById(id: ID): Promise<Result<T>>;
  list(params: PageParams): Promise<Result<Page<T>>>;
  create(data: Partial<T>): Promise<Result<T>>;
  update(id: ID, data: Partial<T>): Promise<Result<T>>;
  delete(id: ID): Promise<Result<void>>;
}
