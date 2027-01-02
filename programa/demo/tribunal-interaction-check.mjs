import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = [path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(dir=>fs.existsSync(path.join(dir,"playwright-core/index.mjs")) && fs.existsSync(path.join(dir,"electron")));
assert.ok(modules,"Electron e Playwright precisam estar instalados no desktop.");
const { _electron: electron } = await import(pathToFileURL(path.join(modules,"playwright-core/index.mjs")).href);
const app = await electron.launch({
  executablePath:path.join(modules,"electron/dist",process.platform==="win32"?"electron.exe":"electron"),
  args:[here],cwd:here
});
try {
  const p=await app.firstWindow();
  p.setDefaultTimeout(6000);
  const errors=[], external=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
  p.on("request",r=>{if(/^https?:/i.test(r.url())) external.push(r.url());});
  const go=r=>p.locator('[data-route="'+r+'"]').first().click();
  const tv=a=>p.locator('[data-dz-tv="'+a+'"]').first().click();
  await p.locator('[data-action="continue"]').click();
  await p.locator('.sidebar [data-route="tribunal"]').click();
  await p.locator('.sidebar [data-route="tribunal"]').click();
  assert.equal(new Set(await p.locator('main [data-route^="sessao/"]').evaluateAll(nodes=>nodes.map(n=>n.dataset.route))).size,17);
  for(let i=1;i<=17;i++) {
    const id="tv"+String(i).padStart(2,"0");
    await go("sessao/"+id);
    await tv("iniciar");
    assert.match(await p.locator("main").innerText(),/Confira os tr/);
    for(const check of await p.locator("[data-dz-tv-check]").all()) await check.check();
    await tv("iniciar");
    const n=await p.locator('main ol li').count();
    assert.ok(n>=4);
    if(i===1) {
      await p.locator("#dz-tv-fala").fill("Fala de teste preservada");
      await tv("pausar");
      assert.equal(await p.evaluate(()=>document.activeElement?.dataset.dzTv),"pausar");
      await tv("pausar");
      assert.equal(await p.locator("#dz-tv-fala").inputValue(),"Fala de teste preservada");
      await p.locator("#dz-tv-fala").focus();
      assert.equal(await p.evaluate(()=>document.activeElement?.id),"dz-tv-fala");
    }
    if(i===17) await p.locator('[data-dz-tv="achado"][data-value^="Quesito 4"]').click();
    await tv("pausar"); await tv("pausar");
    for(let j=0;j<n;j++) {
      if(i===5 && j===0) await tv("juri-documentos");
      if(i===5 && j===5) await tv("juri-quesitos");
      await tv("avancar");
    }
    await tv("auditar"); await tv("confirmar");
    await go("ata/"+id);
    assert.match(await p.locator("main").innerText(),/ATA SIMULADA/);
    if(i===17) assert.match(await p.locator("main").innerText(),/tv17-quesito-4[\s\S]*fls\. 8/);
    await tv("aceitar");
    await p.locator('.sidebar [data-route="tribunal"]').click();
  }
  await go("sessao/tv16");
  await p.locator('[data-dz-tv="exemplo"][data-value="3"]').click();
  assert.match(await p.locator("main").innerText(),/Induz a resposta/);
  await p.locator('[data-dz-tv="exemplo"][data-value="4"]').click();
  assert.match(await p.locator("main").innerText(),/Recusado/);
  await p.locator('.sidebar [data-route="tribunal"]').click();
  await go("jurados"); await tv("jurado");
  await p.locator('.sidebar [data-route="areas"]').click();
  assert.equal(await p.locator('main [data-route^="area/"]').count(),50);
  for(let i=1;i<=50;i++) {
    await go("area/"+i);
    assert.match(await p.locator("main").innerText(),/Provas e cuidados/);
    if(i===28) {
      await tv("area-caso");
      assert.equal(await p.locator('select[name="area"]').inputValue(),"Penal");
      await p.locator('.sidebar [data-route="areas"]').click();
    } else await go("areas");
  }
  await p.locator('.sidebar [data-route="casos"]').click();
  await p.locator('[data-case="carlos"]').click();
  await p.locator('main [data-route="caso/tribunal"]').click();
  assert.match(await p.locator("main").innerText(),/Antes de começar/);
  assert.match(await p.locator("main").innerText(),/Carlos Mota/);
  for(const check of await p.locator("[data-dz-tv-check]").all()) await check.check();
  await tv("iniciar");
  await p.locator('.sidebar [data-route="casos"]').click();
  await p.locator('[data-case="helena"]').click();
  await p.locator('.sidebar [data-route="tribunal"]').click();
  await go("sessao/tv01");
  assert.match(await p.locator("main").innerText(),/Antes de começar/);
  await p.locator('.sidebar [data-route="casos"]').click();
  await p.locator('[data-case="carlos"]').click();
  await p.locator('main [data-route="caso/tribunal"]').click();
  assert.match(await p.locator("main").innerText(),/Fase atual/);
  // A sessão geral concluída não deve ser herdada por Helena.
  await p.locator('.sidebar [data-route="tribunal"]').click();
  await go("sessao/tv01");
  await p.locator('.sidebar [data-route="caso/documentos"]').click();
  await p.locator('.tab-groups [data-route="caso/quadro"]').click();
  await p.locator('nav.tabbar [data-route="caso/tribunal"]').click();
  assert.match(await p.locator("main").innerText(),/Antes de começar/);
  for(const check of await p.locator("[data-dz-tv-check]").all()) await check.check();
  await tv("iniciar");
  await p.locator('.sidebar [data-route="tribunal"]').click();
  await go("sessao/tv01");
  assert.match(await p.locator("main").innerText(),/Concluída|ATA SIMULADA|Fase atual/);
  await p.locator('.sidebar [data-route="caso/documentos"]').click();
  await p.locator('.tab-groups [data-route="caso/quadro"]').click();
  await p.locator('nav.tabbar [data-route="caso/tribunal"]').click();
  assert.match(await p.locator("main").innerText(),/Fase atual/);
  assert.deepEqual(errors,[],"Erros no console ou na página");
  assert.deepEqual(external,[],"Conexões externas");
  console.log("AP19c Electron PASS: 17 sessões e atas, júri, perguntas, 50 áreas e abertura de caso.");
} finally { await app.close(); }
