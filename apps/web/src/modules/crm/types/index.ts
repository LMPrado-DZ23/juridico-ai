export interface Client {
  id: string;
  name: string;
}

export interface ClientFilters {
  search?: string;
  status?: string;
  category?: string;
  type?: "individual" | "company";
  tag?: string;
}
