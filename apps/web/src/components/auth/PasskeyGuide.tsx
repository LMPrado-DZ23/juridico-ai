export function PasskeyGuide() {
  return (
    <details className="space-y-2 rounded-md border border-border p-3 text-sm">
      <summary className="min-h-11 cursor-pointer content-center font-medium">
        Como cadastrar no computador ou celular
      </summary>
      <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
        <li>Escolha criar uma chave de acesso e siga a janela de segurança do navegador.</li>
        <li>Para usar este aparelho, confirme com o PIN ou o método de desbloqueio disponível.</li>
        <li>
          Para usar o celular, procure a opção de outro dispositivo na janela do navegador. Se um QR
          Code aparecer, escaneie com o celular e confirme nele.
        </li>
        <li>
          Cadastre uma segunda chave em um aparelho pessoal para ter uma reserva. A disponibilidade
          das opções depende do navegador e do dispositivo.
        </li>
      </ol>
    </details>
  );
}
