import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pixelDifference } from "./visual-metrics.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const modules=[path.resolve(here,"../desktop/node_modules"),path.resolve(here,"../../../../programa/desktop/node_modules")]
  .find(d=>existsSync(path.join(d,"playwright-core/lib/utilsBundle.js")));
if(!modules) throw new Error("Playwright fixado precisa estar instalado.");
const {PNG}=createRequire(import.meta.url)(path.join(modules,"playwright-core/lib/utilsBundle.js"));

test("Exclusões só cobrem a origem e preservam controles sobrepostos",()=>{
  const a=new PNG({width:4,height:3}),b=new PNG({width:4,height:3});
  a.data.fill(255);b.data.fill(255);
  b.data[0]=0;b.data[4]=0;
  const result=pixelDifference(PNG.sync.write(a),PNG.sync.write(b),{
    reference:[{x:0,y:0,width:2,height:2},{x:1,y:1,width:2,height:1}],
    protectedRects:[{x:1,y:0,width:1,height:1}]
  },PNG);
  assert.equal(result.raw.different,2);
  assert.equal(result.adjusted.excluded,4);
  assert.equal(result.adjusted.compared,8);
  assert.equal(result.adjusted.different,1);
  assert.deepEqual(result.exclusions.map(r=>r.excludedPixels),[3,1]);
});
