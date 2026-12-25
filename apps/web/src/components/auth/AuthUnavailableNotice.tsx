export function AuthUnavailableNotice() {
  return (
    <p role="alert" className="rounded-md border border-border p-3 text-sm text-muted-foreground">
      Autenticação indisponível neste ambiente. Tente novamente quando o serviço estiver
      configurado.
    </p>
  );
}
