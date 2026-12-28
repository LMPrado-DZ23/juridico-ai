import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { lerProvaCi, verificarCi, verificarPassManual, clienteGitHub, verificarAncestralidadeGit } from "./evidencia-ci.mjs";

const sha = "a".repeat(40);
const prova = {run:"https://github.com/LMPrado-DZ23/juridico-ai/actions/runs/123",job:"456",teste:"Testes",resultado:"success",branch:"fase/web"};
const linha = (alteracoes = {}) => ({sha,teste:"Testes",data:"2026-12-28",evidencia:JSON.stringify(prova),...alteracoes});
const respostas = () => ({
  run:{id:123,repository:{full_name:"LMPrado-DZ23/juridico-ai"},head_sha:sha,head_branch:"fase/web",status:"completed",conclusion:"success"},
  job:{id:456,run_id:123,head_sha:sha,status:"completed",conclusion:"success",steps:[{name:"Testes",status:"completed",conclusion:"success"}]}
});
const verificar = (dados, l = linha(), branch = "fase/web") =>
  verificarCi(l,{branchEsperada:branch,verificarAncestralidade:async()=>true,consultar:async caminho => caminho.includes("/runs/") ? dados.run : dados.job});

test("confirma run, job e step", async () => assert.equal(await verificar(respostas()),true));
for (const [nome, l] of [
  ["sem data",linha({data:""})],["data inválida",linha({data:"2026-02-30"})],
  ["SHA curto",linha({sha:"abc"})],["texto histórico",linha({evidencia:"CI passou"})],
  ["outro repo",linha({evidencia:JSON.stringify({...prova,run:prova.run.replace("juridico-ai","outro")})})],
  ["sem job",linha({evidencia:JSON.stringify({...prova,job:""})})],
  ["teste divergente",linha({teste:"Outro"})],
  ["sem teste",linha({evidencia:JSON.stringify({...prova,teste:""})})],
  ["resultado falho",linha({evidencia:JSON.stringify({...prova,resultado:"failure"})})]
]) test(nome, () => assert.throws(() => lerProvaCi(l)));
for (const [nome, alterar] of [
  ["repo", d => d.run.repository.full_name="outro/repo"],
  ["branch", d => d.run.head_branch="outra"],
  ["SHA run", d => d.run.head_sha="b".repeat(40)],
  ["run pendente", d => d.run.status="in_progress"],
  ["run falho", d => d.run.conclusion="failure"],
  ["job de outro run", d => d.job.run_id=999],
  ["SHA job", d => d.job.head_sha="b".repeat(40)],
  ["job pendente", d => d.job.status="queued"],
  ["step ausente", d => d.job.steps=[]],
  ["step falho", d => d.job.steps[0].conclusion="failure"],
  ["step pendente", d => d.job.steps[0].status="in_progress"]
]) test(nome, async () => {const d=respostas(); alterar(d); await assert.rejects(verificar(d));});
test("branch obrigatória e consulta indisponível", async () => {
  await assert.rejects(verificarCi(linha(),{}));
  await assert.rejects(verificarCi(linha(),{branchEsperada:"fase/web",consultar:async()=>{throw Error("offline");}}));
});
test("cliente exige token e falha em HTTP", async () => {
  assert.throws(()=>clienteGitHub(""));
  await assert.rejects(clienteGitHub("teste",async()=>({ok:false,status:403}))("/teste"));
});
test("PASS exige revisão identificável", () => {
  assert.equal(verificarPassManual(linha()),false);
  assert.equal(verificarPassManual(linha({evidencia:JSON.stringify({revisor:"revisor identificado",referencia:"ata local 1",resultado:"aprovado"})})),true);
  assert.equal(verificarPassManual(linha({data:"",evidencia:JSON.stringify({revisor:"x",referencia:"y",resultado:"aprovado"})})),false);
});

test("recusa branch fora da lista autorizada mesmo com prova consistente", async () => {
  const d=respostas(); d.run.head_branch="outra";
  await assert.rejects(verificar(d,linha({evidencia:JSON.stringify({...prova,branch:"outra"})}),"outra"));
});

test("exige ancestralidade confirmada antes de consultar CI", async () => {
  let consultou = false;
  for (const verificarAncestralidade of [async()=>false, async()=>undefined, async()=>{throw Error("git indispon�vel");}]) {
    await assert.rejects(verificarCi(linha(), {
      branchEsperada:"fase/web", verificarAncestralidade,
      consultar:async()=>{consultou=true;}
    }));
  }
  assert.equal(consultou,false);
});

test("callback recebe SHA e branch autorizada", async () => {
  let argumentos;
  const d = respostas();
  assert.equal(await verificarCi(linha(), {
    branchEsperada:"fase/web",
    verificarAncestralidade:async (...args)=>{argumentos=args; return true;},
    consultar:async caminho=>caminho.includes("/runs/") ? d.run : d.job
  }),true);
  assert.deepEqual(argumentos,[sha,"fase/web"]);
});

test("Git local comprova ancestralidade e branch em reposit�rio tempor�rio", () => {
  const pasta = mkdtempSync(join(tmpdir(),"dz23-evidencia-"));
  const git = (...args) => execFileSync("git",args,{cwd:pasta,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  try {
    git("init","-b","fase/web");
    const commit = mensagem => git("-c","user.name=Teste","-c","user.email=teste@example.invalid",
      "commit","--allow-empty","-m",mensagem);
    commit("primeiro");
    const primeiro = git("rev-parse","HEAD");
    commit("segundo");
    const segundo = git("rev-parse","HEAD");
    assert.equal(verificarAncestralidadeGit(primeiro,"fase/web",{cwd:pasta}),true);
    assert.equal(verificarAncestralidadeGit(segundo,"fase/web",{cwd:pasta}),true);
    assert.equal(verificarAncestralidadeGit("f".repeat(40),"fase/web",{cwd:pasta}),false);
    git("checkout","--detach",segundo);
    commit("divergente");
    const divergente = git("rev-parse","HEAD");
    assert.equal(verificarAncestralidadeGit(primeiro,"fase/web",{cwd:pasta}),false);
    git("update-ref","refs/remotes/origin/fase/web",divergente);
    assert.equal(verificarAncestralidadeGit(segundo,"fase/web",{cwd:pasta}),true);
    assert.equal(verificarAncestralidadeGit(divergente,"outra",{cwd:pasta}),false);
    git("checkout","-b","outra");
    assert.equal(verificarAncestralidadeGit(segundo,"fase/web",{cwd:pasta}),false);
  } finally {
    const alvo = realpathSync(pasta);
    if (dirname(alvo) !== realpathSync(tmpdir()) || !alvo.split(/[\\/]/).at(-1).startsWith("dz23-evidencia-"))
      throw Error("Diret�rio tempor�rio inesperado");
    rmSync(alvo,{recursive:true,force:true});
  }
});
