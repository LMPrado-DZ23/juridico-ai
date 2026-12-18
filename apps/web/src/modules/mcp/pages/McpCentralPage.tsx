import { useCallback, useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plug, ShieldAlert, RefreshCw, Lock } from 'lucide-react';

type McpConnection = {
  id: string;
  client: string;
  scopes: string[];
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
};

type McpHistoryItem = { id: string; at: string; event: string; detail: string };

type McpOverview = {
  configured: boolean;
  baseUrl: string | null;
  tested: boolean;
  lastTestAt: string | null;
  connections: McpConnection[];
  history: McpHistoryItem[];
};

const ENDPOINT = '/api/mcp/overview';

const READ_TOOLS = [
  { name: 'buscar_processos', desc: 'Lista processos da empresa autenticada.' },
  { name: 'consultar_processo', desc: 'Dados de um processo da empresa autenticada.' },
  { name: 'listar_documentos', desc: 'Documentos do processo.' },
  { name: 'ler_pagina', desc: 'Leitura de página, com limite de páginas por chamada.' },
  { name: 'buscar_evidencias', desc: 'Evidências classificadas por peça.' },
  { name: 'consultar_matriz_provas', desc: 'Matriz alegação × prova com estados do validador.' },
  { name: 'buscar_legislacao', desc: 'Legislação com vigência e fonte.' },
  { name: 'buscar_precedentes', desc: 'Precedentes com tribunal, data e modulação.' },
  { name: 'validar_citacao', desc: 'Verificação determinística de existência, vigência, página e trecho.' },
  { name: 'consultar_debate', desc: 'Rodadas, argumentos, objeções e consumo do debate.' },
];

const WRITE_TOOLS = [
  { name: 'iniciar_debate', desc: 'Inicia debate permitido; o site acompanha pelo ID.' },
  { name: 'cancelar_debate', desc: 'Cancela debate em andamento.' },
  { name: 'criar_rascunho', desc: 'Cria minuta identificada como rascunho.' },
  { name: 'solicitar_aprovacao', desc: 'Pede revisão humana. Não aprova em nome de humano.' },
];

function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('pt-BR');
}

function stdioSnippet(baseUrl: string) {
  return JSON.stringify(
    {
      mcpServers: {
        dz23: {
          command: 'python',
          args: ['-m', 'dz23_mcp'],
          env: { DZ23_API_URL: baseUrl },
        },
      },
    },
    null,
    2,
  );
}

function httpSnippet(baseUrl: string) {
  return JSON.stringify({ mcpServers: { dz23: { type: 'http', url: baseUrl } } }, null, 2);
}

export function McpCentralPage() {
  const [data, setData] = useState<McpOverview | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    try {
      const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = (await res.json()) as McpOverview;
      setData(json);
      setState('ready');
    } catch (err) {
      setData(null);
      setState('unavailable');
      setMessage(err instanceof Error ? err.message : 'falha desconhecida');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const serverReady =
    state === 'ready' && data?.configured === true && !!data?.baseUrl && data.tested === true;

  return (
    <div className='mx-auto max-w-6xl space-y-6 p-6'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Central MCP</h1>
          <p className='text-sm text-muted-foreground'>
            Conexões de agentes compatíveis com MCP, escopos autorizados e histórico.
          </p>
        </div>
        <Button variant='outline' onClick={() => void load()} disabled={state === 'loading'}>
          <RefreshCw className='mr-2 h-4 w-4' />
          Recarregar
        </Button>
      </div>

      {state === 'unavailable' && (
        <Alert variant='destructive'>
          <ShieldAlert className='h-4 w-4' />
          <AlertTitle>Servidor MCP indisponível</AlertTitle>
          <AlertDescription>
            Não foi possível consultar o serviço de conexões ({message}). Nenhuma conexão, URL ou status é
            exibido sem resposta real do backend.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Plug className='h-4 w-4' /> Estado do servidor
          </CardTitle>
          <CardDescription>URL e conexão só aparecem quando configuradas e testadas.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-3 text-sm'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-muted-foreground'>Configurado:</span>
            <Badge variant={data?.configured ? 'default' : 'secondary'}>{data?.configured ? 'sim' : 'não'}</Badge>
            <span className='text-muted-foreground'>Testado:</span>
            <Badge variant={serverReady ? 'default' : 'secondary'}>{serverReady ? 'sim' : 'não'}</Badge>
            <span className='text-muted-foreground'>Último teste:</span>
            <span>{data?.lastTestAt ? formatDate(data.lastTestAt) : '—'}</span>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-muted-foreground'>URL:</span>
            <span>{serverReady ? data?.baseUrl : 'não exibida — servidor não configurado ou não testado'}</span>
          </div>
          <p className='text-xs text-muted-foreground'>
            A autorização é compartilhada com a API. O OAuth valida emissor, audiência, validade e escopos. A
            empresa vem da identidade autenticada em cada chamada; tentativas de escolher tenant por payload são
            ignoradas ou rejeitadas.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conexões</CardTitle>
          <CardDescription>
            Cliente, escopos, expiração e revogação. Tokens nunca são exibidos nem armazenados em texto aberto
            nesta tela.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state === 'loading' && <p className='text-sm text-muted-foreground'>Carregando…</p>}
          {state === 'unavailable' && <p className='text-sm text-muted-foreground'>Indisponível.</p>}
          {state === 'ready' && data && data.connections.length === 0 && (
            <p className='text-sm text-muted-foreground'>Nenhuma conexão registrada.</p>
          )}
          {state === 'ready' && data && data.connections.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Escopos</TableHead>
                  <TableHead>Expiração</TableHead>
                  <TableHead>Revogada em</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.connections.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className='font-medium'>{c.client}</TableCell>
                    <TableCell className='space-x-1'>
                      {c.scopes.map((s) => (
                        <Badge key={s} variant='outline'>
                          {s}
                        </Badge>
                      ))}
                    </TableCell>
                    <TableCell>{c.expiresAt ? formatDate(c.expiresAt) : 'sem expiração'}</TableCell>
                    <TableCell>{c.revokedAt ? formatDate(c.revokedAt) : 'ativa'}</TableCell>
                    <TableCell>{formatDate(c.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className='mt-3 text-xs text-muted-foreground'>
            Criação e revogação de conexão são feitas pelo serviço autorizado; esta tela apenas exibe o estado
            retornado.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ferramentas do contrato</CardTitle>
          <CardDescription>
            Schemas, limites, idempotência e logs com hashes de entrada e saída são definidos pelo servidor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue='leitura'>
            <TabsList>
              <TabsTrigger value='leitura'>Leitura</TabsTrigger>
              <TabsTrigger value='escrita'>Escrita controlada</TabsTrigger>
            </TabsList>
            <TabsContent value='leitura' className='space-y-2 pt-3'>
              {READ_TOOLS.map((t) => (
                <div key={t.name} className='flex items-start justify-between gap-3 rounded-md border p-3'>
                  <div>
                    <p className='font-mono text-sm'>{t.name}</p>
                    <p className='text-xs text-muted-foreground'>{t.desc}</p>
                  </div>
                  <Badge variant='secondary'>não verificada</Badge>
                </div>
              ))}
            </TabsContent>
            <TabsContent value='escrita' className='space-y-2 pt-3'>
              {WRITE_TOOLS.map((t) => (
                <div key={t.name} className='flex items-start justify-between gap-3 rounded-md border p-3'>
                  <div>
                    <p className='font-mono text-sm'>{t.name}</p>
                    <p className='text-xs text-muted-foreground'>{t.desc}</p>
                  </div>
                  <Badge variant='secondary'>não verificada</Badge>
                </div>
              ))}
              <Alert>
                <Lock className='h-4 w-4' />
                <AlertTitle>Sem aprovação por agente</AlertTitle>
                <AlertDescription>
                  Não existe ferramenta de aprovação. Um agente só pode solicitar revisão; a decisão é sempre
                  humana.
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Instruções de conexão</CardTitle>
          <CardDescription>stdio local e Streamable HTTP remoto.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          {!serverReady && (
            <Alert>
              <ShieldAlert className='h-4 w-4' />
              <AlertTitle>Instruções indisponíveis</AlertTitle>
              <AlertDescription>
                A URL só é exibida quando o servidor MCP está configurado e o teste real passou. Enquanto isso,
                nenhum comando de conexão é mostrado.
              </AlertDescription>
            </Alert>
          )}
          {serverReady && data?.baseUrl && (
            <>
              <div>
                <p className='mb-2 text-sm font-medium'>Claude Code / Claude Desktop (stdio local)</p>
                <pre className='overflow-x-auto rounded-md bg-muted p-3 text-xs'>{stdioSnippet(data.baseUrl)}</pre>
              </div>
              <Separator />
              <div>
                <p className='mb-2 text-sm font-medium'>Codex e outros clientes (Streamable HTTP remoto)</p>
                <pre className='overflow-x-auto rounded-md bg-muted p-3 text-xs'>{httpSnippet(data.baseUrl)}</pre>
              </div>
              <p className='text-xs text-muted-foreground'>
                A autorização é a mesma da API; o cliente obtém o token pelo fluxo OAuth oficial. Esta tela não
                guarda nem exibe tokens.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
          <CardDescription>Eventos de conexão, uso e revogação retornados pelo serviço.</CardDescription>
        </CardHeader>
        <CardContent>
          {state !== 'ready' || !data || data.history.length === 0 ? (
            <p className='text-sm text-muted-foreground'>Nenhum evento disponível.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quando</TableHead>
                  <TableHead>Evento</TableHead>
                  <TableHead>Detalhe</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>{formatDate(h.at)}</TableCell>
                    <TableCell className='font-medium'>{h.event}</TableCell>
                    <TableCell className='text-muted-foreground'>{h.detail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
