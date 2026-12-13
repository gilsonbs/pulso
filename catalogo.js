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
  const words=phrase.split(' ').filter(word=>!['de','do','da','em'].includes(word));
  const ranked=[];
  for(const food of list) {
    let rank=Infinity;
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
  const options=preferred.length ? list.filter(food=>preferred.includes(food.id)) : exact.length?exact:candidates;
  return {food:null,options:options.map(food=>food.id)};
}
