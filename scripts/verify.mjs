import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile, readdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const read = path => readFile(path,'utf8');
const hosting = JSON.parse(await read('.openai/hosting.json'));
assert.equal(hosting.project_id,'appgprj_6b1d5a863e948191af305d4d1b81b5dd');
assert.equal(hosting.d1,'DB');
for (const dir of ['.', 'worker', 'scripts']) {
  for (const file of await readdir(dir)) {
    if (/\.m?js$/.test(file)) execFileSync(process.execPath, ['--check', dir+'/'+file], {stdio:'inherit'});
  }
}

const catalog = await read('exercicios.js') + '\n' + await read('musculos.js');
assert.ok(runInNewContext(catalog + `
  exercises.length >= 81 &&
  new Set(exercises.map(e=>e.id)).size===exercises.length &&
  exercises.every(e=>anatomy.groups(e)[0].length && !anatomy.keywords(e).includes("undefined"))
`, {}, {timeout:2000}), 'Revise os exercícios e o mapa muscular.');

const plans = runInNewContext(catalog + '\n' + await read('planos.js') + `
  const ids = new Set(exercises.map(e=>e.id));
  const items = Object.values(fitness.days).flatMap(d=>d.items);
  const kcal = id => Math.round(fitness.weekKcal(fitness.plans.find(p=>p.id===id),70));
  ({
    exercises: items.every(i=>ids.has(i.exercise)),
    weeks: fitness.plans.every(p=>p.week.length===7 && fitness.schedule(p).some(s=>s.day)),
    supino: Math.round(fitness.itemKcal({exercise:'supino',sets:4,rest:90},70)),
    pairs: fitness.planFor(['forca','hipertrofia']).id + ',' + fitness.planFor(['emagrecimento','hipertrofia']).id,
    week: kcal('forca'),
    abdominal: fitness.planFor(['abdominal']).id + ',' + fitness.planFor(['abdominal','hipertrofia']).id,
    goal: JSON.stringify(fitness.calorieGoal({tdee:2500,weight:80,target:75,weeks:10,equation:'m'})),
    fixed: fitness.dayGoal(fitness.calorieGoal({tdee:2500,weight:80,target:75,weeks:10,equation:'m'}),'fixa',1935,400).kcal,
    flex: fitness.dayGoal(fitness.calorieGoal({tdee:2500,weight:80,target:75,weeks:10,equation:'m'}),'flex',1935,400).kcal,
    rest: fitness.dayGoal(fitness.calorieGoal({tdee:2500,weight:80,target:75,weeks:10,equation:'m'}),'flex',1935,0).kcal,
    walk: Math.round(fitness.activityKcal('caminhada-rapida',30,70)),
    fast: JSON.stringify(fitness.calorieGoal({tdee:2500,weight:80,target:75,weeks:2,equation:'m'}))
  })
`, {}, {timeout:2000});
assert.ok(plans.exercises && plans.weeks, 'Revise os planos por objetivo.');
assert.equal(plans.supino, 61);
assert.equal(plans.pairs, 'powerbuilding,recomposicao');
assert.equal(plans.abdominal, 'abdominal,recomposicao');
assert.deepEqual(JSON.parse(plans.goal), {tdee:2500,kcal:1950,deficit:550,loss:5,weeks:10,weekly:0.5,limited:false,floor:1500});
assert.deepEqual(JSON.parse(plans.fast), {tdee:2500,kcal:1875,deficit:625,loss:5,weeks:9,weekly:625*7/7700,limited:true,floor:1500});
assert.equal(plans.walk, 151);
assert.deepEqual([plans.fixed, plans.flex, plans.rest], [1950, 1585, 1500]);
assert.ok(plans.week > 1000 && plans.week < 1040, 'Revise o gasto semanal do plano de força.');

const fit = runInNewContext(catalog+'\n'+await read('planos.js')+'\nfitness');
const ids = new Set(runInNewContext(catalog+'\nexercises.map(e=>e.id)'));
const goals = fit.goals.map(goal=>goal.id);
const combinations = goals.flatMap(a=>[[a], ...goals.filter(b=>b!==a).map(b=>[a,b])]);
for(const selected of combinations){
  const base=fit.planFor(selected);
  assert.deepEqual(fit.planFor(selected,'').week,base.week);
  for(let n=0;n<=7;n++){
    const plan=fit.planFor(selected,String(n));
    const slots=fit.schedule(plan), routines=fit.routinesFrom(plan);
    const context=selected.join('+')+' / '+n;
    assert.equal(slots.length,7,context);
    assert.equal(slots.filter(slot=>slot.day||slot.cardio).length,n,context);
    assert.equal(routines.length,n,context);
    assert.equal(new Set(routines.map(r=>r.planKey)).size,n,context);
    for(const r of routines){
      assert.ok(r.items.length||r.cardio,context);
      assert.ok(r.items.every(item=>ids.has(item.exercise)&&item.sets>0),context);
      assert.ok(fit.routineMinutes(r)>0,context);
    }
    assert.equal(fit.weekKcal(plan,70),routines.reduce((sum,r)=>sum+fit.routineKcal(r,70),0),context);
  }
}
const six=fit.routinesFrom(fit.planFor(['abdominal','hipertrofia'],6));
assert.ok(six.every(r=>r.items.length>=5));
assert.equal(six.filter(r=>r.cardio).length,2);
assert.ok(six[0].items.some(item=>item.exercise==='inseto'));
assert.ok(six[3].items.some(item=>item.exercise==='perdigueiro'));
assert.equal(six.filter(r=>r.items.some(item=>item.exercise==='inseto'||item.exercise==='perdigueiro')).length,2);
console.log('Disponibilidade semanal validada em',combinations.length*8,'cenários.');

// Testa a interpretação e a energia com o mesmo catálogo usado pelo diário.
const app = await read('app.js');
const menu = await Promise.all(['data.js','alimentos.js','catalogo.js'].map(read));
const diet = runInNewContext([
  ...menu,app.split('\n').find(line=>line.startsWith('const norm =')),
  'const db=()=>({products:[],recipes:[]});',
  app.slice(app.indexOf('const catalog ='),app.indexOf('let foodDraft;')),
  '({drinkCatalog, energyFor, parseFoods, unitLabels, foods})'
].join('\n'),{},{timeout:3000});
assert.equal(new Set(diet.foods.map(f=>f.id)).size,diet.foods.length);
for(const f of diet.drinkCatalog){
  assert.ok(f.basis==='ml' && f.units.ml===1 && f.units[f.serving]>0, f.name);
  assert.ok(Object.keys(f.units).every(id=>diet.unitLabels[id]),f.name);
}
const beverageCases=[
  ['2 latas de cerveja pilsen',287],['1 taça de vinho tinto',130.5],
  ['1 copo de suco de uva integral',146],['1 lata de coca zero',0],
  ['2 garrafas de 600 ml de cerveja pilsen',492],['1,5 L de água',0],
  ['1 long neck de heineken zero',69.3],['1 copo de suco de melancia com açúcar',99],
  ['1 copo de suco de melancia sem açúcar',52],['200 ml de coca original',85]
];
const parsed=diet.parseFoods(beverageCases.map(([label])=>label).join(' e '));
assert.equal(parsed.length,beverageCases.length);
for(const [i,{food,unit,amount}] of parsed.entries()){
  const [label,expected]=beverageCases[i];
  assert.ok(food && Math.abs(diet.energyFor(food,amount,unit)-expected)<0.001,label);
}
for(const item of diet.parseFoods('1 copo de suco de laranja e 1 taça de vinho e uma lata de cerveja')){
  assert.ok(!item.food && item.options.length>=2,item.label);
}
console.log('Bebidas validadas',diet.drinkCatalog.length);

await import('./build.mjs');
const {default: worker} = await import('../dist/server/index.js');
const get = path => worker.fetch(new Request(new URL(path,'https://pulso.test')), {});
const home = await get('/');
assert.equal(home.status,200);
const html = await home.text();
assert.match(html, /id="main"/);
for (const [,path] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) {
  const file = await get(path);
  assert.equal(file.status,200,path);
  if(path==='/apple-touch-icon-180x180.png')continue;
  assert.deepEqual(Buffer.from(await file.arrayBuffer()),await readFile(path.replace(/^\//,'')),path);
}
assert.match(html, /rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon-180x180\.png"/);
const appleIcon=await readFile('assets/apple-touch-icon.png');
assert.equal(appleIcon.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(appleIcon.readUInt32BE(16),180);
assert.equal(appleIcon.readUInt32BE(20),180);
assert.equal(appleIcon[25],2,'O ícone deve ser um PNG RGB opaco.');
for(const suffix of ['','-180x180','-precomposed','-180x180-precomposed']){
  const path='/apple-touch-icon'+suffix+'.png';
  const image=await get(path);
  assert.equal(image.status,200,path);
  assert.equal(image.headers.get('Content-Type'),'image/png');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()),appleIcon,path);
  const head=await worker.fetch(new Request('https://pulso.test'+path,{method:'HEAD'}),{});
  assert.equal(head.status,200);
  assert.equal(Number(head.headers.get('content-length')),appleIcon.length);
  assert.equal(head.body,null);
}
const favicon=await get('/favicon.ico');
assert.equal(favicon.headers.get('content-type'),'image/x-icon');
const ico=Buffer.from(await favicon.arrayBuffer());
assert.equal(ico.subarray(0,6).toString('hex'),'000001000100');
assert.deepEqual(ico.subarray(ico.readUInt32LE(18)),await readFile('assets/icon-192.png'));
for (const path of ['/api/state','/api/account']) assert.equal((await get(path)).status,401);
assert.equal((await get('/.openai/hosting.json')).status,404);
assert.equal((await get('/assets/treino.webp')).status,200);
const sw = await read('sw.js');
for (const [,path] of sw.matchAll(/'(\/[^']*)'/g)) {
  if (path.startsWith('/api/')) continue;
  assert.equal((await get(path)).status,200,'sw.js guarda um arquivo inexistente: '+path);
}
assert.equal((await get('/sw.js')).status,200);
const manifest = JSON.parse(await read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');
for (const icon of manifest.icons) assert.equal((await get(icon.src)).status,200,icon.src);
assert.deepEqual(JSON.parse(await read('dist/.openai/hosting.json')),hosting);
assert.equal(await read('dist/drizzle/0000_records.sql'),await read('drizzle/0000_records.sql'));
console.log('Validação do Pulso concluída.');
