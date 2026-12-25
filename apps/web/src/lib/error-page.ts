export function renderErrorPage() {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="robots" content="noindex, nofollow">
  <title>Algo deu errado</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f9fafb; color: #111827; }
    .card { background: white; padding: 2rem; border-radius: 0.75rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); max-width: 28rem; text-align: center; }
    h1 { margin: 0; font-size: 1.25rem; font-weight: 600; }
    p { margin: 0.5rem 0 1.5rem; font-size: 0.875rem; color: #4b5563; }
    button { background: #4f46e5; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 500; cursor: pointer; }
    button:hover { background: #4338ca; }
  </style>
</head>
<body>
  <div class="card">
    <h1>A página não pôde ser carregada</h1>
    <p>Ocorreu um erro interno no servidor. Tente recarregar ou volte mais tarde.</p>
    <button onclick="location.reload()">Tentar novamente</button>
  </div>
</body>
</html>
`;
}
