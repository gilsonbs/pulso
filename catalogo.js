const IBGE = 'https://www.ibge.gov.br/estatisticas/sociais/trabalho/9050-pesquisa-de-orcamentos-familiares.html';
const initialGroups = [
  0,0,0,0,13,13,8,8,8,8,8,15,15,2,2,2,5,5,5,1,1,1,0,6,6,6,3,0,9,7
];
foods.forEach((food,index) => { food.group = initialGroups[index]; });
Object.assign(foods.find(f=>f.id==='leite').units,{copo:247});
Object.assign(foods.find(f=>f.id==='frango').units,{file:100});
const extras = [
  ['grao-coz','Grão-de-bico cozido e drenado sem óleo',115,13,{colher:22,servir:45,concha:120},'TBCA'],
  ['tapioca-simples','Tapioca sem manteiga e sem recheio',288,0,{},'TBCA'],
  ['cottage','Queijo cottage integral',116,6,{colher:25},'TBCA'],
  ['chia','Semente de chia seca',443,14,{colher:25},'TBCA','Colher de sopa cheia de 25 g.'],
  ['grego','Iogurte grego natural integral',97,6,{un:100,pote:100},'TBCA'],
  ['tilapia','Filé de tilápia grelhado sem óleo',89,4,{},'TBCA'],
  ['tilapia-oleo','Filé de tilápia grelhado com óleo de soja',113,4,{},'TBCA'],
  ['whey-growth','Whey protein concentrado Growth',124*100/30,16,{dosador:15,'porção':30},'Rótulo Growth','2 dosadores de 15 g por porção. Confira o sabor e o rótulo do seu produto.'],
  ['whey-pure','Whey protein concentrado Integralmedica Pure baunilha',116*100/30,16,{un:30,'porção':30},'Rótulo Integralmedica','1 sachê de 30 g.'],
  ['agua','Água mineral sem gás',0,7,{ml:1,copo:240,xicara:200},'Água sem adições']
];
for (const [id,name,kcal,group,measures,source,note] of [...foodRows,...extras]) {
  foods.push({id,name,kcal,group,basis:'g',units:{g:1,...measures},source:source || (id.startsWith('p')?IBGE:TACO),note});
}

const unitLabels = {
  g:'g',ml:'ml',un:'unidade',colher:'colher de sopa',xicara:'xícara de chá',concha:'concha',
  fatia:'fatia','porção':'porção',servir:'colher de servir',cha:'colher de chá',copo:'copo médio',
  americano:'copo americano',grande:'copo grande',bife:'bife',pedaco:'pedaço',rodela:'rodela',
  file:'filé',pote:'pote',caneca:'caneca',tigela:'tigela',prato:'prato raso',punhado:'punhado',
  posta:'posta',lata350:'lata de 350 ml',folha:'folha',barra:'barra',gomo:'gomo',pegador:'pegador',
  pequena:'unidade pequena',dosador:'dosador'
};
const foodSynonyms = {
  'grao-coz':['grão de bico cozido'], 'tapioca-simples':['tapioca simples','tapioca sem recheio'],
  'cottage':['cottage','queijo cottage'],
  'pao-frances':['pão de sal','pão francês','cacetinho','pãozinho'],
  'ovo':['ovo de galinha cozido'], 'frango-coz':['frango desfiado cozido','frango desfiado'],
  't463':['mussarela','mozzarella','mozarela'], 't533':['cuscuz de milho','cuscuz nordestino'],
  't140':['pão de queijo assado'], 't93':['batata frita'],
  'p6503401-2':['macarrão de trigo cozido','espaguete cozido'],
  'p6901203-99':['manteiga de amendoim'], 'p7903601-99':['leite desnatado'],
  'grego':['iogurte grego'], 'chia':['chia','semente de chia'], 'agua':['água','água mineral']
};
Object.assign(preparations,{
  'feijao preto':['t567','t568'], 'feijao':['feijao-coz','feijao-cru','t567','t568','t563','t564'],
  'batata doce':['t88','t89','p6400401-4','p6400401-5','p6400401-7','p6400401-13'], 'brocolis':['t100','t101'],
  'pao de queijo':['t140','t141'], 'macarrao':['macarrao','p6503401-2','t542','p6503401-10'],
  'mandioca':['t129','t130','t132'], 'lentilha':['t577','t578'],
  'tilapia':['tilapia','tilapia-oleo'], 'whey':['whey-growth','whey-pure'],
  'tapioca':['tapioca-simples','p6501516-99','t551'],
  'grao de bico':['grao-coz','t575'],
  'acai':['t167','t168','p6601706-99','p8507801-99']
});
function foodKey(value) {
  return norm(value).replace(/[^a-z0-9]+/g,' ')
    .replace(/\b(?:aipim|macaxeira)\b/g,'mandioca')
    .replace(/\b(?:mussarela|mozarela|mozzarella)\b/g,'mucarela')
    .replace(/\b(?:paes|ovos|bananas|macas|laranjas|morangos|batatas|file[s]|bifes|cozidos|cozidas|mexidos|fritos|fritas|grelhados|assados|assadas)\b/g,
      word=>word==='paes'?'pao':word.slice(0,-1))
    .replace(/\b(sucos|cervejas|refrigerantes|vinhos|chopes|chopps|refrescos|bebidas|espumantes)\b/g,word=>word.slice(0,-1))
    .replace(/\brefris?\b/g,'refrigerante')
    .replace(/\s+/g,' ').trim();
}
const indexedNames = new WeakMap();
function foodNames(food) {
  if(!indexedNames.has(food)) {
    const names=[food.name,...(food.aliases||[]),...(foodSynonyms[food.id]||[])];
    indexedNames.set(food,names.map(foodKey));
  }
  return indexedNames.get(food);
}
function findFoods(query, list) {
  const phrase=foodKey(query);
  if(!phrase) return list;
  if(phrase==='bebida')return list.filter(f=>f.drink);
  const category={suco:'suco',refrigerante:'refri',cerveja:'cerveja',vinho:'vinho'}[phrase];
  const words=phrase.split(' ').filter(word=>!['de','do','da','em'].includes(word));
  const ranked=[];
  for(const food of list) {
    let rank=food.drink===category && category ? 1 : Infinity;
    for(const name of foodNames(food)) {
      if(name===phrase) rank=0;
      else if(name.startsWith(phrase)) rank=Math.min(rank,1);
      else if(name.includes(phrase)) rank=Math.min(rank,2);
      else if(words.length && words.every(word=>name.split(' ').some(part=>part.startsWith(word)))) rank=Math.min(rank,3);
    }
    if(Number.isFinite(rank)) ranked.push({food,rank});
  }
  return ranked.sort((a,b)=>a.rank-b.rank || a.food.name.length-b.food.name.length).map(entry=>entry.food);
}
function identifyFood(label) {
  const phrase=foodKey(label);
  const list=catalog();
  const preferred=Object.hasOwn(preparations,phrase)?preparations[phrase]:[];
  const candidates=findFoods(phrase,list);
  const exact=candidates.filter(food=>foodNames(food).includes(phrase));
  if(!preferred.length && exact.length===1) return {food:exact[0],options:[]};
  const options=preferred.length ? preferred.map(id=>list.find(f=>f.id===id)).filter(Boolean) : exact.length?exact:candidates;
  return {food:null,options:options.map(food=>food.id)};
}

// As novas referências usam a energia da medida líquida indicada pela fonte.
// Ordem dos atalhos e das primeiras sugestões na aba Bebidas.
const drinkGroups = {suco:'Sucos',refri:'Refrigerantes',cerveja:'Cervejas',vinho:'Vinhos',agua:'Águas',quente:'Cafés e chás',outras:'Outras'};
const drinkRows = [
  // id, nome, grupo, kcal da porção, ml da porção, nomes alternativos, fonte
  ['BRC0038C','Suco de laranja natural sem açúcar','suco',89,240,['suco natural de laranja','suco de laranja sem açúcar','suco de laranja natural']],
  ['coca-zero','Coca-Cola sem açúcar','refri',0,200,['coca zero','coca cola zero','coca sem açúcar','refrigerante coca zero'],'Rótulo Coca-Cola'],
  ['heineken','Cerveja Heineken Original','cerveja',42,100,['heineken','heineken original','cerveja heineken'],'Rótulo Heineken'],
  ['BRC0037H','Vinho tinto','vinho',87,100,['vinho tinto seco','tinto seco']],
  ['BRC0226C','Suco de uva integral','suco',146,240,['suco integral de uva']],
  ['coca-original','Coca-Cola sabor original','refri',85,200,['coca original','coca cola original','coca normal'],'Rótulo Coca-Cola'],
  ['BRC0156H','Cerveja sem álcool','cerveja',127,350,['cerveja zero álcool','cerveja zero','cerveja 0,0']],
  ['BRC0035H','Vinho branco','vinho',89,100,['vinho branco seco','branco seco']],
  ['BRC0036H','Vinho rosé','vinho',91,100,['vinho rosado']],
  ['BRC0116H','Vinho espumante brut','vinho',215,240,['espumante brut']],
  ['BRC0038H','Vinho espumante doce','vinho',98,100,['espumante doce','espumante meio doce']],
  ['heineken-zero','Cerveja Heineken 0.0 sem álcool','cerveja',21,100,['heineken 0.0','heineken zero','heineken sem álcool','cerveja heineken zero'],'Rótulo Heineken'],
  ['BRC0049N','Refrigerante de cola com adoçante','refri',3,350,['refrigerante de cola sem açúcar','refrigerante de cola zero']],
  ['BRC0050N','Refrigerante de guaraná zero','refri',1,350,['guaraná zero','guaraná sem açúcar']],
  ['BRC0052N','Refrigerante de limão zero','refri',1,350,['refrigerante de limão sem açúcar']],
  ['BRC0108C','Laranjada com açúcar','suco',104,240,['suco de laranja com açúcar']],
  ['BRC0161C','Limonada sem açúcar','suco',7,240,['suco de limão sem açúcar']],
  ['BRC0162C','Limonada com açúcar','suco',101,240,['suco de limão com açúcar']],
  ['BRC0165C','Suco de uva de concentrado sem açúcar','suco',54,240,['suco de uva preparado sem açúcar']],
  ['BRC0166C','Suco de uva de concentrado com açúcar','suco',126,240,['suco de uva com açúcar']],
  ['BRC0252C','Néctar de uva com maçã e açúcar','suco',100,240,['néctar de uva']],
  ['BRC0125C','Suco de laranja e acerola sem açúcar','suco',66,240,['suco de laranja com acerola']],
  ['BRC0109C','Suco de abacaxi sem açúcar','suco',41,240,['suco natural de abacaxi']],
  ['BRC0216C','Suco de abacaxi com morango sem açúcar','suco',40,240],
  ['BRC0150C','Suco de acerola com açúcar','suco',62,240]
];
for(const [fruit,code,plain,sweet] of [
  ['maracujá','0143C',16,63],['melão','0145C',31,77],['melancia','0209C',52,99],
  ['goiaba','0121C',87,155],['manga','0141C',48,94],['morango','0147C',38,83],
  ['maçã','0245C',61,108]
]) {
  const other=String(parseInt(code,10)+(fruit==='maçã'?-1:1)).padStart(4,'0')+'C';
  drinkRows.push(['BRC'+code,'Suco de '+fruit+' sem açúcar','suco',plain,240,['suco natural de '+fruit]],
    ['BRC'+other,'Suco de '+fruit+' com açúcar','suco',sweet,240]);
}
const newDrinks=drinkRows.map(([id,name,drink,energy,volume,aliases=[],source])=>({
  id,name,drink,kcal:energy*100/volume,basis:'ml',units:{ml:1},group:7,aliases,
  source:source||'TBCA · '+id
}));
const drinkAliases={
  't474':['cerveja pilsner','pilsen','cerveja comum'], 'p8300201-99':['chope','chopp pilsen'],
  'p8304301-99':['cerveja light'], 't480':['refrigerante de cola','refri cola'],
  't481':['refrigerante de guaraná','refri de guaraná'], 't482':['refrigerante de laranja'],
  't483':['refrigerante de limão'], 'p8200407-99':['sprite','sprite normal'],
  'p8200202-99':['fanta laranja'], 'p8200505-99':['fanta uva'],
  'p8205901-99':['energético'], 't470':['isotônico'], 't478':['água de coco natural'],
  'BRC0037H':['vinho tinto suave'], 'BRC0035H':['vinho branco suave'],
  'p8301201-99':['champagne'], 'p8500407-99':['suco de laranja comum']
};
Object.assign(foodSynonyms,drinkAliases);
Object.assign(unitLabels,{
  litro:'litro',copo200:'copo de 200 ml',copo300:'copo de 300 ml',lata269:'latinha de 269 ml',
  lata473:'latão de 473 ml',longneck:'long neck de 330 ml',garrafa500:'garrafa de 500 ml',
  garrafa600:'garrafa de 600 ml',garrafa750:'garrafa de 750 ml',taca:'taça de 150 ml',
  taca100:'taça de 100 ml',dose50:'dose de 50 ml'
});
function drinkCategory(f) {
  if(f.drink)return f.drink;
  const n=f.name.toLowerCase();
  if(/^t(209|211|213|215|217|218|219|252)$/.test(f.id))return 'suco';
  if(f.group!==7 && f.id!=='p8500401-99')return '';
  if(/levedo|em pó|^nescafé$/.test(n))return '';
  if(/^(cerveja|chopp)/.test(n))return 'cerveja';
  if(/^(vinho|champanhe)/.test(n))return 'vinho';
  if(/refrigerante|coca-cola|fanta |guaraná|sukita|tubaína|água tônica|^bidu |^minuano /.test(n))return 'refri';
  if(/^(suco|refresco|q-suco|q-refresko|cajuína)/.test(n))return 'suco';
  if(/^água /.test(n))return 'agua';
  if(/^(café|chá |mate |erva-mate|chimarrão|tereré)/.test(n))return 'quente';
  return 'outras';
}
const drinkUnits={
  cerveja:{lata350:350,longneck:330,lata269:269,lata473:473,garrafa600:600,caneca:300},
  vinho:{taca:150,taca100:100,garrafa750:750},
  refri:{lata350:350,lata269:269,garrafa600:600},
  suco:{copo200:200,copo300:300,garrafa500:500},
  agua:{garrafa500:500,garrafa600:600},quente:{xicara:200,caneca:300}
};
const drinkCatalog=[];
for(const f of [...newDrinks,...foods]) {
  const group=drinkCategory(f);
  if(!group)continue;
  f.group=7; f.drink=group;
  if(f.basis==='g'){
    // Os dados históricos ficam congelados em cada item salvo.
    const density=f.units.ml||1;
    f.kcal*=density;
    f.basis='ml';
    f.units=Object.fromEntries(Object.entries(f.units).map(([unit,n])=>[unit,n/density]));
    f.note='Conversão aproximada de peso em volume. Confira a porção.';
  }
  drinkCatalog.push(f);
  const spirit=/^(aguardente|cachaça|vodka|uísque|whisky|licor|conhaque|rum|martini|caxiri|drink dreher)/i.test(f.name);
  f.units={ml:1,...drinkUnits[group],copo:240,copo200:200,copo300:300,litro:1000,...f.units};
  if(spirit){f.units.dose50=50;delete f.units.lata350;}
  if(f.id==='p8300201-99')f.units.caneca=300;
  if(['BRC0037H','BRC0035H','BRC0036H'].includes(f.id))f.note='Média por tipo de vinho. O açúcar residual e o teor alcoólico podem alterar as calorias.';
  f.serving=f.id==='p8300201-99'?'caneca':spirit?'dose50':({cerveja:'lata350',refri:'lata350',vinho:'taca',quente:'xicara'}[group]||'copo');
}
foods.push(...newDrinks);
function drinkChoices(label, ids) {
  preparations[label]=ids;
}
drinkChoices('cerveja',['t474','BRC0156H','heineken','heineken-zero','p8304301-99']);
drinkChoices('vinho',['BRC0037H','BRC0035H','BRC0036H','BRC0116H','BRC0038H']);
drinkChoices('espumante',['BRC0116H','BRC0038H']);
drinkChoices('coca',['coca-original','coca-zero','p8200702-99']);
drinkChoices('coca cola',preparations.coca);
drinkChoices('guarana',['t481','BRC0050N']);
drinkChoices('refrigerante',drinkCatalog.filter(f=>f.drink==='refri').map(f=>f.id));
drinkChoices('refrigerante zero',['coca-zero','BRC0050N','BRC0052N','BRC0049N']);
drinkChoices('suco',drinkCatalog.filter(f=>f.drink==='suco').map(f=>f.id));
for(const fruit of ['laranja','melancia','melao','goiaba','manga','morango','maca','maracuja','uva','abacaxi','acerola','limao']){
  const q='suco de '+fruit;
  const matches=drinkCatalog.filter(f=>f.drink==='suco'&&
    [f.name,...(f.aliases||[])].some(s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().startsWith(q)));
  drinkChoices(q,matches.map(f=>f.id));
}
drinkChoices('limonada',['BRC0161C','BRC0162C']);
