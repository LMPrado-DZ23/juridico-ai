import { useRef } from "react";
import { useBlocker } from "@tanstack/react-router";
import { DraftWorkspace } from "./DraftWorkspace";

type Props = { userId: string; companyId: string; canCreate: boolean; canEdit: boolean };

// A rota protege também a navegação interna do aplicativo.
export function DraftWorkspaceRoute(props: Props) {
  const dirty = useRef(false);
  useBlocker({
    shouldBlockFn: ({ current, next }) =>
      dirty.current &&
      current.pathname !== next.pathname &&
      !window.confirm("Há alterações locais nesta minuta. Sair sem salvar?"),
    enableBeforeUnload: false,
  });
  return (
    <DraftWorkspace
      {...props}
      onDirtyChange={(value) => {
        dirty.current = value;
      }}
    />
  );
}
