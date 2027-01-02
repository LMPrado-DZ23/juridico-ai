import fs from "node:fs/promises";
import {existsSync} from "node:fs";
import path from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import assert from "node:assert/strict";

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,"../..");
const candidate=path.resolve(process.env.DZ_AUDIT_CANDIDATE || here);
const reference=path.join(root,"docs/plano/telas/PREVIA_APP.html");
const csv=await fs.readFile(path.join(root,"docs/plano/telas/LISTA_DE_TELAS.csv"),"utf8");
const routes=csv.replace(/^\uFEFF/,"").split(/\r?\n/).slice(1).filter(Boolean).map(l=>l.match(/^"([^"]+)"/)?.[1]);
assert.ok(routes.every(Boolean));
const modules=[path.join(candidate,"../desktop/node_modules"),path.join(here,"../../../../programa/desktop/node_modules")]
  .find(p=>existsSync(path.join(p,"playwright-core/index.mjs"))&&existsSync(path.join(p,"electron/dist")));
assert.ok(modules && existsSync(path.join(candidate,"index.html")),"Dependências ou candidata ausentes.");
const limit=process.argv.includes("--limit")?Number(process.argv[process.argv.indexOf("--limit")+1]):Infinity;
assert.ok(limit>0);
const {_electron}=await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")));
const app=await _electron.launch({executablePath:path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron"),args:[candidate],cwd:candidate});
const results=[];
const scenarios=[
  {route:"nuvem/portal",button:"Enviar documento",expected:/Documento enviado/,referenceExpected:/Enviado|Documento enviado/i,kind:"click"},
  {route:"empresa/contratos",button:"Aprovar",expected:/Aprovado/,kind:"click"},
  {route:"nuvem/mcp",button:"Ler lista de casos",kind:"switch"},
  {route:"treino/exercicio",button:"Enviar para avaliação",kind:"form"}
];
try {
  const program=await app.firstWindow();
  program.setDefaultTimeout(5000);
  await program.context().route(/^(https?|wss?):/i,r=>r.abort());
  const opened=app.waitForEvent("window");
  await app.evaluate(({BrowserWindow},url)=>{
    const win=new BrowserWindow({show:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
    void win.loadURL(url);
  },pathToFileURL(reference).href);
  const preview=await opened;
  await preview.context().route(/^(https?|wss?):/i,r=>r.abort());
  await preview.locator("#tela").waitFor();
  const start=program.locator('[data-action="continue"]');
  if(await start.count()) await start.click();
  async function navigate(r){
    await program.keyboard.press("Control+k");
    await program.locator('.modal [data-route='+JSON.stringify(r)+']').click();
    await preview.evaluate(route=>{location.hash=route;},r);
    await preview.waitForFunction(route=>typeof rota!=="undefined"&&rota===route,r,{timeout:5000});
  }
  for(const scenario of scenarios.slice(0,limit)){
    const result={route:scenario.route,action:scenario.button,status:"NOT_TESTED"};
    results.push(result);
    try{
      if(!routes.includes(scenario.route)) {result.reason="Rota fora da lista oficial";continue;}
      await navigate(scenario.route);
      const a=program.locator("main").getByRole(scenario.kind==="switch"?"switch":"button",{name:scenario.button,exact:true});
      const b=preview.locator("#tela").getByRole(scenario.kind==="switch"?"switch":"button",{name:scenario.button,exact:true});
      if(await a.count()!==1||await b.count()!==1){result.reason="Controle ausente ou ambíguo em uma das interfaces";continue;}
      if(await a.isDisabled()||await b.isDisabled()){result.reason="Controle desabilitado";continue;}
      if(scenario.kind==="form"){
        const inputA=program.locator('[data-dz-edition-field="answer"]');
        const inputB=preview.locator('form[data-form="treino"] textarea');
        if(await inputA.count()!==1||await inputB.count()!==1){result.reason="Formulário sem par identificável";continue;}
        const answer="A nota fiscal na página 23 demonstra a compra do produto de exemplo.";
        await inputA.fill(answer); await inputB.fill(answer);
        await a.click(); await b.click();
        await preview.waitForFunction(()=>rota==="treino/avaliacao");
        await program.keyboard.press("Control+k");
        await program.locator('.modal [data-route="treino/avaliacao"]').click();
        assert.match(await program.locator("main").innerText(),/Atende/);
        assert.match(await preview.locator("#tela").innerText(),/Atende/);
        result.observed="Avaliação aberta nas duas interfaces com critério atendido";
      } else if(scenario.kind==="switch"){
        const before=await Promise.all([a,b].map(x=>x.getAttribute("aria-checked")));
        await a.click(); await b.click();
        const after=await Promise.all([a,b].map(x=>x.getAttribute("aria-checked")));
        if(before.some(x=>x===null)||after.some(x=>x===null)){result.reason="Estado acessível não exposto nas duas interfaces";continue;}
        assert.equal(after[0],after[1]); assert.notEqual(before[0],after[0]);
        result.observed="Estado do interruptor mudou nas duas interfaces";
      } else {
        await a.click(); await b.click();
        assert.match(await program.locator("main").innerText(),scenario.expected);
        assert.match(await preview.locator("#tela").innerText(),scenario.referenceExpected||scenario.expected);
        result.observed="Mensagem esperada nas duas interfaces";
      }
      result.status="PASS_COMPARABLE_ACTION";
    }catch(e){result.status="FAIL";result.reason=String(e.message).slice(0,220);}
  }
}finally{await app.close();}
const covered=new Set(results.map(r=>r.route));
const untested=routes.filter(r=>!covered.has(r)).map(route=>({route,status:"NOT_TESTED",reason:"Sem cenário executado"}));
console.log(JSON.stringify({results,untested},null,2));
if(results.some(r=>r.status==="FAIL")) process.exitCode=1;
