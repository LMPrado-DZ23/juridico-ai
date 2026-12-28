# Sessão do navegador W1

A sessão de autenticação permanece apenas na memória do cliente. O navegador não deve gravar tokens de sessão em localStorage, sessionStorage, IndexedDB ou caches do service worker. O cliente deve descartar a sessão e os dados privados em logout ou invalidação.

Uma recarga completa reinicializa a memória. Se não houver sessão confirmável, o usuário precisa entrar novamente. Uma sessão ainda presente em memória durante navegação SPA é revalidada antes de liberar uma rota protegida, com confirmação da identidade e do perfil no servidor. Falha de rede bloqueia o conteúdo e permite nova tentativa. Sessão inválida exige novo login.

Rotas públicas não dependem de sessão. A separação de cache por identidade e empresa no cliente complementa a autorização e o isolamento no servidor.
