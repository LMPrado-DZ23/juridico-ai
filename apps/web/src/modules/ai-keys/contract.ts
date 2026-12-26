// A visibilidade é auxiliar. A API valida papel, identidade e empresa em cada operação.
export function podeExibirAdminChaveIa(sessao: {
  isAuthenticated: boolean;
  loading: boolean;
  hasProfileError: boolean;
  roleName?: string | null;
  userId?: string | null;
  companyId?: string | null;
}) {
  return (
    sessao.isAuthenticated &&
    !sessao.loading &&
    !sessao.hasProfileError &&
    Boolean(sessao.userId && sessao.companyId) &&
    sessao.roleName === "admin_empresa"
  );
}

export function extrairPapelEmpresa(perfil: unknown): string | undefined {
  if (!perfil || typeof perfil !== "object" || !("role" in perfil)) return undefined;
  const role = perfil.role;
  if (!role || typeof role !== "object" || !("name" in role)) return undefined;
  return typeof role.name === "string" ? role.name : undefined;
}
