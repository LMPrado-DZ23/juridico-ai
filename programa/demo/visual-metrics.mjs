// Somente controles de origem e rodapé exclusivos da prévia, ADENDO §5.5.
// Controles reais do cabeçalho do programa são protegidos mesmo quando se sobrepõem.
export async function exclusionGeometry(ref, appPage) {
  const reference = await ref.evaluate(() => {
    const specs = [
      ["#rod", "Rodapé exclusivo da prévia (§5.5)"],
      ['#cab .d > .e', "Selo de origem da prévia (§5.5)"],
      ['#cab [data-act="origem"]', "Controle Ocultar/Mostrar origem da prévia (§5.5)"],
    ];
    return specs.flatMap(([selector, reason]) => [...document.querySelectorAll(selector)].map(el => {
      const r = el.getBoundingClientRect();
      return { selector, reason, x: r.x, y: r.y - 36, width: r.width, height: r.height };
    })).filter(r => r.width > 0 && r.height > 0);
  });
  const protectedRects = await appPage.evaluate(() =>
    [...document.querySelectorAll(".topbar button, .topbar .crumb")].map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }));
  return { reference, protectedRects };
}
export function pixelDifference(referencePng, appPng, geometry, PNG) {
  const a = PNG.sync.read(referencePng), b = PNG.sync.read(appPng);
  assertDimensions(a, b);
  let different = 0, over16 = 0, excluded = 0, remainingDifferent = 0, remainingOver16 = 0;
  const exclusions = geometry.reference.map(r => ({ ...r, excludedPixels: 0 }));
  const mask = new Int16Array(a.width * a.height);
  function paint(rect, value, onlyEmpty=false) {
    const left=Math.max(0,Math.floor(rect.x)), right=Math.min(a.width,Math.ceil(rect.x+rect.width));
    const top=Math.max(0,Math.floor(rect.y)), bottom=Math.min(a.height,Math.ceil(rect.y+rect.height));
    for(let y=top;y<bottom;y++) for(let x=left;x<right;x++) {
      const i=y*a.width+x;
      if(!onlyEmpty || !mask[i]) mask[i]=value;
    }
  }
  exclusions.forEach((r,i)=>paint(r,i+1,true));
  geometry.protectedRects.forEach(r=>paint(r,0));
  for (let i=0,p=0;i<a.data.length;i+=4,p++) {
    const delta=Math.max(Math.abs(a.data[i]-b.data[i]),Math.abs(a.data[i+1]-b.data[i+1]),
      Math.abs(a.data[i+2]-b.data[i+2]),Math.abs(a.data[i+3]-b.data[i+3]));
    if(delta) different++;
    if(delta>16) over16++;
    const region=mask[p];
    if(region) {excluded++;exclusions[region-1].excludedPixels++;}
    else {if(delta) remainingDifferent++;if(delta>16) remainingOver16++;}
  }
  const pixels = a.width * a.height;
  const compared = pixels - excluded;
  if (compared <= 0) throw new Error("Nenhum pixel disponível para comparação.");
  return {
    raw: { pixels, different, over16, exactPercent: 100 * different / pixels, over16Percent: 100 * over16 / pixels },
    adjusted: { compared, excluded, different: remainingDifferent, over16: remainingOver16,
      exactPercent: 100 * remainingDifferent / compared, over16Percent: 100 * remainingOver16 / compared },
    exclusions, protectedRects: geometry.protectedRects,
  };
}
function assertDimensions(a, b) {
  if (a.width !== b.width || a.height !== b.height) throw new Error("Capturas com dimensões diferentes.");
}
