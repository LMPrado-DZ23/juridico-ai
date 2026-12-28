import { Link } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const panels = [
  {
    id: "conexoes",
    title: "Conexões",
    heading: "Provedores de IA",
    description:
      "As conexões serão exibidas quando a configuração autorizada estiver disponível. Nenhum provedor foi conectado nesta tela.",
  },
  {
    id: "limites",
    title: "Limites e gastos",
    heading: "Consumo por caso e pessoa",
    description:
      "Os limites e o consumo serão exibidos após a confirmação das informações pelo programa. Nenhum valor está disponível agora.",
  },
  {
    id: "privacidade",
    title: "Privacidade",
    heading: "Dados enviados à IA",
    description:
      "Antes de usar uma conexão, confira quais dados podem sair do computador e quais exigem revisão. A aprovação de atos jurídicos continua com o advogado.",
  },
] as const;

export function ProgramAiOverview() {
  return (
    <section className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6" aria-labelledby="program-ai-title">
      <header className="space-y-2 border-b border-border pb-5">
        <h1 id="program-ai-title" className="font-serif text-3xl font-semibold">
          Inteligência artificial
        </h1>
        <p className="text-sm text-muted-foreground">
          Consulte a disponibilidade das conexões, os limites e os cuidados com seus dados.
        </p>
      </header>
      <Tabs defaultValue="conexoes">
        <TabsList
          className="h-auto w-full flex-wrap justify-start"
          aria-label="Áreas de inteligência artificial"
        >
          {panels.map((panel) => (
            <TabsTrigger key={panel.id} value={panel.id} className="min-h-11">
              {panel.title}
            </TabsTrigger>
          ))}
        </TabsList>
        {panels.map((panel) => (
          <TabsContent
            key={panel.id}
            value={panel.id}
            className="space-y-3 border-b border-border py-5"
          >
            <h2 className="font-serif text-xl font-semibold">{panel.heading}</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{panel.description}</p>
          </TabsContent>
        ))}
      </Tabs>
      <Link
        to="/ajuda"
        className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4"
      >
        Consultar ajuda do programa
      </Link>
    </section>
  );
}
