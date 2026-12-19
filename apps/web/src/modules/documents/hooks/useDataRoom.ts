import { useMutation, useQuery } from "@tanstack/react-query";
import { DocumentsUnavailableError } from "../services/document-service";

function unavailable(): never {
  throw new DocumentsUnavailableError();
}

export interface DataRoomFile {
  id: string;
  name: string;
  file_size: number | null;
  created_at: string;
}

export interface DataRoomFolder {
  id: string;
  name: string;
  files: DataRoomFile[];
}

export interface DataRoom {
  id: string;
  name: string;
  folders: DataRoomFolder[];
}

export function useDataRooms(enabled = true) {
  return useQuery({
    queryKey: ["data-rooms"],
    queryFn: async (): Promise<DataRoom[]> => unavailable(),
    enabled,
    retry: false,
  });
}

export function useDataRoomDetails(id: string) {
  return useQuery({
    queryKey: ["data-room", id],
    queryFn: async (): Promise<DataRoom> => unavailable(),
    enabled: !!id,
    retry: false,
  });
}

export function useLogAccess() {
  return useMutation({
    mutationFn: (_payload: { fileId: string; action: "view" | "download"; shareId?: string }) =>
      Promise.resolve(unavailable()),
    retry: false,
  });
}

export function useCreateShare() {
  return useMutation({
    mutationFn: (_payload: {
      fileId?: string;
      folderId?: string;
      expiresAt?: string;
      password?: string;
    }) => Promise.resolve(unavailable()),
    retry: false,
  });
}
