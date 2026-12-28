const features = [
  {
    name: "Autos",
    heading: "Autos organizados",
    subtitle: "Processo ilustrativo · 024",
    rows: [
      ["Petição inicial", "Documento recebido"],
      ["Contestação", "Versão 2"],
      ["Despacho", "Referência registrada"],
    ],
    left: ["Documentos reunidos", "Versões identificadas"],
    right: ["Referências rastreáveis", "Revisão humana"],
  },
  {
    name: "Evidências",
    heading: "Matriz de evidências",
    subtitle: "Análise ilustrativa · 018",
    rows: [
      ["Documento A", "Fonte vinculada"],
      ["Documento B", "Em revisão"],
      ["Trecho C", "Página identificada"],
    ],
    left: ["Fontes vinculadas", "Trechos organizados"],
    right: ["Validação registrada", "Divergências visíveis"],
  },
  {
    name: "Debate",
    heading: "Sala de debate",
    subtitle: "Sessão ilustrativa · 003",
    rows: [
      ["Defesa", "Argumento registrado"],
      ["Crítico", "Objeção registrada"],
      ["Avaliador", "Análise pendente"],
    ],
    left: ["Papéis definidos", "Argumentos organizados"],
    right: ["Objeções disponíveis", " Decisão humana"],
  },
  {
    name: "Minutas",
    heading: "Revisão de minutas",
    subtitle: "Minuta ilustrativa · 012",
    rows: [
      ["Estrutura", "Versão 1"],
      ["Fundamentação", "Em revisão"],
      ["Aprovação", "Pendente"],
    ],
    left: ["Versões preservadas", "Estrutura organizada"],
    right: ["Fontes conferidas", "Aprovação humana"],
  },
  {
    name: "Governança",
    heading: "Registro de governança",
    subtitle: "Ambiente ilustrativo",
    rows: [
      ["Acesso", "Permissão registrada"],
      ["Auditoria", "Evento registrado"],
      ["Revisão", "Responsável definido"],
    ],
    left: ["Acessos controlados", "Eventos organizados"],
    right: ["Trilha de auditoria", "Responsáveis visíveis"],
  },
];

export function PlatformShowcase() {
  return (
    <section aria-label="Funcionalidades da plataforma" className="space-y-5">
      <h3 className="font-serif text-2xl font-semibold text-[#10263a]">Da organização à revisão</h3>
      <p className="text-base text-slate-600">
        Exemplos estáticos do fluxo previsto para o piloto.
      </p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => (
          <article key={feature.name} className="rounded-lg border border-slate-300 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#173b59]">
              Exemplo · {feature.name}
            </p>
            <h4 className="mt-2 text-xl font-semibold text-[#10263a]">{feature.heading}</h4>
            <dl className="mt-4 divide-y divide-slate-200">
              {feature.rows.map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                  <dt className="font-medium">{label}</dt>
                  <dd className="text-slate-600">{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
