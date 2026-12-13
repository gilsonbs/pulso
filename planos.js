// Planos de treino por objetivo e estimativa de gasto calórico pelo método MET.
// kcal = MET × peso (kg) × tempo (h). O tempo de cada exercício é
// séries × (execução + descanso). Valores de MET: Compendium of Physical Activities.
const fitness = (() => {
  const REFERENCE_WEIGHT = 70;
  const COMPENDIUM = 'https://pacompendium.com/conditioning-exercise';
  const WORK = 40;

  // Classificação usada nas rotinas que o próprio usuário monta.
  const heavy = new Set(['supino','inclinado-b','remada','barra-fixa','chin-up','militar','terra-classico','agacha','stiff','leg-press','hip-thrust','supino-fechado']);
  const compoundMoves = new Set(['bench','chest','incline','pushup','knees','highPush','row','singleRow','seatedRow','machineRow','pull','closePull','pullup','chin','overhead','seatedPress','squat','goblet','sumo','split','bulgarian','hinge','deadlift','legPress','thrust','bridge','closeBench']);
  const vigorousMoves = new Set(['climber']);
  const metLabels = [[7.5,'Circuito ou calistenia vigorosa'],[6,'Composto pesado'],[5,'Composto moderado'],[3.5,'Isolado ou core']];

  function metFor(item) {
    if (item.met) return item.met;
    const e = exercises.find(x => x.id === item.exercise);
    if (!e) return 3.5;
    if (heavy.has(e.id)) return 6;
    if (vigorousMoves.has(e.move)) return 7.5;
    if (compoundMoves.has(e.move)) return 5;
    return 3.5;
  }
  const metLabel = met => (metLabels.find(([value]) => met >= value) || metLabels.at(-1))[1];
  const setSeconds = item => (+item.work || WORK) + (+item.rest || 0);
  const minutes = (item, sets = +item.sets) => sets * setSeconds(item) / 60;
  const kcal = (met, weight, mins) => met * weight * mins / 60;
  const itemKcal = (item, weight, sets = +item.sets) => kcal(metFor(item), weight, minutes(item, sets));
  const cardioKcal = (cardio, weight) => cardio ? kcal(cardio.met, weight, cardio.minutes) : 0;
  const routineMinutes = r => r.items.reduce((sum, item) => sum + minutes(item), 0) + (r.cardio?.minutes || 0);
  const routineKcal = (r, weight) => r.items.reduce((sum, item) => sum + itemKcal(item, weight), 0) + cardioKcal(r.cardio, weight);
  const sessionKcal = (s, weight) => s.items.reduce((sum, item) => sum + itemKcal(item, weight, item.logs.length), 0);

  // [exercício, séries, reps, faixa, descanso (s), MET, execução por série (s)]
  const ex = (exercise, sets, reps, target, rest, met, work = WORK) => ({exercise, sets, reps, target, load:0, rest, met, work});
  const cardio = (label, minutes, met) => ({label, minutes, met});

  const days = {
    hA:{name:'Push', note:'Peito, ombros e tríceps', items:[
      ex('supino',4,8,'6–10',90,6), ex('inclinado',3,10,'8–12',75,5), ex('ombro',3,10,'8–12',75,5),
      ex('lateral',3,12,'12–15',60,3.5), ex('crossover',3,12,'12–15',60,3.5), ex('corda',3,10,'10–12',60,3.5), ex('frances',2,10,'10–12',60,3.5)]},
    hB:{name:'Pull', note:'Costas e bíceps', items:[
      ex('barra-fixa',4,8,'6–10',90,6), ex('remada',4,8,'8–10',90,6), ex('baixa',3,10,'10–12',75,5),
      ex('pulldown',2,12,'12–15',60,3.5), ex('face-pull',3,12,'12–15',60,3.5), ex('rosca-b',3,10,'8–12',60,3.5), ex('martelo',2,10,'10–12',60,3.5)]},
    hC:{name:'Legs', note:'Pernas completas', items:[
      ex('agacha',4,8,'6–10',120,6), ex('leg-press',3,10,'10–12',90,6), ex('stiff',3,8,'8–10',90,6),
      ex('extensora',3,12,'12–15',60,3.5), ex('mesa-flexora',3,10,'10–12',60,3.5), ex('panturrilha',4,12,'10–15',45,3.5)]},
    hD:{name:'Upper', note:'Superiores com ênfase em volume', items:[
      ex('inclinado-b',4,8,'8–10',90,6), ex('serrote',4,10,'10',75,5), ex('ombro-maquina',3,10,'10–12',75,5),
      ex('puxada-neutra',3,10,'10–12',75,5), ex('lateral',3,15,'15',60,3.5), ex('rosca',3,12,'12 · bi-set',30,3.5), ex('corda',3,12,'12 · bi-set',30,3.5)]},
    hE:{name:'Lower', note:'Inferiores com ênfase posterior', items:[
      ex('stiff',4,8,'8',90,6), ex('bulgaro',3,10,'10 por perna',90,5,80), ex('hip-thrust',3,10,'10–12',90,5),
      ex('mesa-flexora',3,12,'12',60,3.5), ex('abdutora',3,15,'15',60,3.5), ex('panturrilha-h',4,15,'15',45,3.5), ex('prancha-toque',3,20,'45 s',45,3.5,45)]},
    eA:{name:'Circuito A', note:'Corpo inteiro em circuito, 3 voltas', cardio:cardio('Cardio leve',15,4), items:[
      ex('goblet',3,12,'12–15',40,7.5,45), ex('supino-h',3,12,'12',40,7.5,45), ex('baixa',3,12,'12',40,7.5,45),
      ex('afundo',3,10,'10 por perna',40,7.5,45), ex('ombro',3,12,'12',40,7.5,45), ex('escalador',3,20,'40 s',40,7.5,45), ex('prancha-toque',3,16,'30–45 s',40,3.5)]},
    eB:{name:'Circuito B', note:'Corpo inteiro em circuito, 3 voltas', cardio:cardio('Cardio leve',15,4), items:[
      ex('leg-press',3,15,'15',40,7.5,45), ex('puxada',3,12,'12',40,7.5,45), ex('flexao',3,12,'10–15',40,7.5,45),
      ex('terra',3,12,'12',40,7.5,45), ex('serrote',3,12,'12 por lado',40,7.5,70), ex('livre',3,15,'15 rápido',40,7.5,45), ex('pernas-solo',3,12,'12–15',40,3.5)]},
    fL1:{name:'Lower pesado', note:'Agachamento como principal', items:[
      ex('agacha',5,5,'5x5',180,6,25), ex('stiff',3,6,'6',120,6,30), ex('leg-press',3,8,'8–10',90,5,35),
      ex('mesa-flexora',3,8,'8–10',90,3.5,35), ex('prancha-toque',3,16,'30–45 s',90,3.5,35)]},
    fU1:{name:'Upper pesado', note:'Supino como principal', items:[
      ex('supino',5,5,'5x5',180,6,25), ex('remada',4,6,'6',120,6,30), ex('barra-fixa',3,8,'8–10',90,5,35),
      ex('testa',3,8,'8–10',90,3.5,35), ex('rosca-b',3,8,'8–10',90,3.5,35)]},
    fL2:{name:'Lower volume', note:'Terra como principal', items:[
      ex('terra-classico',3,5,'3–5',180,6,20), ex('agacha-h',3,6,'6',120,6,30), ex('afundo-h',3,8,'8–10',90,5,35),
      ex('panturrilha-h',3,10,'8–10',90,3.5,35), ex('abdominal',3,10,'8–10',90,3.5,35)]},
    fU2:{name:'Upper volume', note:'Desenvolvimento como principal', items:[
      ex('militar',5,5,'5x5',180,6,25), ex('inclinado-b',3,6,'6–8',120,6,30), ex('puxada',3,8,'8–10',90,5,35),
      ex('supino-fechado',3,8,'8–10',90,5,35), ex('face-pull',3,8,'8–10',90,3.5,35)]},
    rC:{name:'Circuito resistência', note:'Repetições altas, 4 voltas', items:[
      ex('agacha-h',4,20,'20',30,7.5,45), ex('flexao',4,15,'15–20',30,7.5,45), ex('remada-elastico',4,20,'20',30,7.5,45),
      ex('afundo-h',4,12,'12 por perna',30,7.5,45), ex('ombro',4,15,'15–20 leve',30,7.5,45), ex('escalador',4,30,'30 s',30,7.5,30), ex('prancha-toque',4,20,'30 s por lado',30,3.5,60)]},
    iF:{name:'Corpo inteiro', note:'Máquinas e movimentos simples', cardio:cardio('Caminhada na esteira',17.5,4), items:[
      ex('leg-press',3,12,'12',75,3.5), ex('chest',3,12,'12',75,3.5), ex('puxada',3,12,'12',75,3.5),
      ex('flexora',2,12,'12–15',75,3.5), ex('ombro-maquina',2,12,'12',75,3.5), ex('remada-maquina',3,12,'12',75,3.5), ex('prancha-toque',3,12,'20–30 s',60,3.5,25)]},
    abA:{name:'Circuito + core A', note:'Corpo inteiro em circuito e bloco de core', cardio:cardio('Cardio leve',15,4), items:[
      ex('goblet',3,12,'12–15',40,7.5,45), ex('supino-h',3,12,'12',40,7.5,45), ex('baixa',3,12,'12',40,7.5,45), ex('afundo',3,10,'10 por perna',40,7.5,45),
      ex('prancha-toque',3,16,'30–45 s',30,3.5), ex('pernas-solo',3,12,'12–15',30,3.5), ex('inseto',3,10,'10 por lado',30,3.5)]},
    abB:{name:'Circuito + core B', note:'Corpo inteiro em circuito e bloco de core', cardio:cardio('Cardio leve',15,4), items:[
      ex('leg-press',3,15,'15',40,7.5,45), ex('puxada',3,12,'12',40,7.5,45), ex('flexao',3,12,'10–15',40,7.5,45), ex('terra',3,12,'12',40,7.5,45),
      ex('escalador',3,20,'30 s',30,7.5,30), ex('abdominal',3,15,'15–20',30,3.5), ex('perdigueiro',3,10,'10 por lado',30,3.5)]},
    abC:{name:'Força + core', note:'Base de força com cargas moderadas e core no fim', items:[
      ex('agacha-h',3,12,'10–12',60,5), ex('serrote',3,12,'10–12 por lado',60,5,70), ex('ombro',3,12,'10–12',60,5), ex('ponte-h',3,12,'12',60,5),
      ex('abdominal-alto',3,15,'15',30,3.5), ex('prancha-toque',3,16,'30–45 s',30,3.5), ex('escalador',3,20,'30 s',30,7.5,30)]}
  };
  const sessions = {
    leve:cardio('Cardio leve',20,4),
    cont:cardio('Cardio contínuo (esteira inclinada, bike ou elíptico)',35,6),
    cont25:cardio('Cardio contínuo',25,6),
    hiit:cardio('HIIT 30 s forte / 60 s leve',20,8),
    walk:cardio('Caminhada ou esporte',52,4),
    walk30:cardio('Caminhada',30,4),
    z2:cardio('Cardio longo em zona 2',50,6),
    z230:cardio('Cardio em zona 2',30,6),
    intervals:cardio('Intervalado 6–8 tiros de 1 min forte / 2 min leve',25,8)
  };

  const goals = [
    {id:'hipertrofia', name:'Hipertrofia', profile:'Ganhar massa muscular'},
    {id:'emagrecimento', name:'Emagrecimento', profile:'Reduzir peso'},
    {id:'forca', name:'Força', profile:'Ganhar força'},
    {id:'resistencia', name:'Resistência', profile:'Melhorar condicionamento'},
    {id:'saude', name:'Saúde geral', profile:'Manter peso'},
    {id:'abdominal', name:'Gordura abdominal', profile:'Perder gordura abdominal'}
  ];
  const weekDays = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  // Cada dia da semana: id de treino, id de cardio, [treino, cardio] ou null para descanso.
  const plans = [
    {id:'hipertrofia', goals:['hipertrofia'], name:'Hipertrofia', note:'Push, Pull, Legs, Upper e Lower. Ao bater o topo da faixa de repetições em todas as séries, suba 2,5–5% da carga.',
      week:['hA','hB','hC','hD','hE','leve',null]},
    {id:'emagrecimento', goals:['emagrecimento'], name:'Emagrecimento', note:'Circuitos de corpo inteiro e cardio. A perda de gordura depende do déficit calórico; o treino preserva a massa magra.',
      week:['eA','cont','eB','hiit','eA','walk',null]},
    {id:'forca', goals:['forca'], name:'Força', note:'Upper/Lower com um levantamento principal pesado por dia. Some 2,5 kg nos superiores e 5 kg nos inferiores por semana enquanto completar as séries.',
      week:['fL1','fU1',null,'fL2','fU2',null,null]},
    {id:'resistencia', goals:['resistencia'], name:'Resistência', note:'Circuito com repetições altas e descanso curto, mais cardio longo e intervalado.',
      week:['rC','z2','rC','intervals','rC',null,null]},
    {id:'saude', goals:['saude'], name:'Saúde geral e iniciante', note:'Fique 4–6 semanas aqui antes de migrar. Use cargas em que sobrem 3–4 repetições.',
      week:['iF','walk30','iF','walk30','iF',null,null]},
    {id:'abdominal', goals:['abdominal'], name:'Perda de gordura abdominal', note:'Não existe queima localizada: a barriga diminui junto com a gordura do corpo todo, pelo déficit calórico da meta do Perfil. Os circuitos aumentam o gasto e o bloco de core fortalece o abdômen. Acompanhe a medida da cintura, além do peso.',
      week:['abA','hiit','abB','cont','abC','walk',null]},
    {id:'recomposicao', goals:['hipertrofia','emagrecimento'], name:'Recomposição corporal', note:'Upper/Lower para hipertrofia com cardio após a musculação e déficit leve de cerca de 300 kcal por dia.',
      week:[['hD','cont25'],['hE','cont25'],null,['hD','hiit'],'hE',null,null]},
    {id:'powerbuilding', goals:['forca','hipertrofia'], name:'Powerbuilding', note:'Dois dias pesados de força e dois dias de volume para hipertrofia.',
      week:['fL1','fU1',null,'hD','hE','leve',null]},
    {id:'metabolico', goals:['emagrecimento','resistencia'], name:'Condicionamento metabólico', note:'Circuitos de emagrecimento com um circuito de resistência e cardio variado.',
      week:['eA','cont','rC','hiit','eB','walk',null]},
    {id:'cutting', goals:['forca','emagrecimento'], name:'Cutting com força', note:'Mantém os levantamentos pesados e soma cardio em zona 2 em dias ou horários separados das pernas.',
      week:['fL1',['fU1','z230'],'z230','fL2','fU2','z230',null]},
    {id:'hibrido', goals:['hipertrofia','resistencia'], name:'Híbrido', note:'Push, Pull e Legs com cardio longo e intervalado em dias separados.',
      week:['hA','z2','hB','intervals','hC',null,null]},
    {id:'forca-resistencia', goals:['forca','resistencia'], name:'Força e resistência', note:'Força e resistência competem entre si. Os dias pesados ficam separados do cardio longo.',
      week:['fL1','z2','fU1','intervals','fU2',null,null]}
  ];

  function basePlan(selected) {
    if (!selected.length) return null;
    if (selected.includes('abdominal')) {
      const other = selected.find(id => id !== 'abdominal' && id !== 'emagrecimento');
      if (!other) return plans.find(p => p.id === 'abdominal');
      const base = basePlan(selected.map(id => id === 'abdominal' ? 'emagrecimento' : id));
      return {...base, goals:[...new Set(selected)], core:true};
    }
    const list = selected.filter(id => id !== 'saude');
    if (selected.includes('saude')) return {...plans.find(p => p.id === 'saude'), focus:list[0]};
    const match = plans.find(p => p.goals.length === list.length && list.every(id => p.goals.includes(id)));
    return match || plans.find(p => p.id === list[0]);
  }
  // Os blocos reutilizam as prescrições de séries, repetições e descanso do catálogo.
  const defaultItems=Object.values(days).flatMap(day=>day.items);
  const block = (name,note,ids) => ({
    name, note, items:ids.map(id=>defaultItems.find(item=>item.exercise===id))
  });
  Object.assign(days,{
    totalA:block('Corpo inteiro A','Agachamento, empurrar e puxar',['agacha','supino','remada','mesa-flexora','lateral']),
    totalB:block('Corpo inteiro B','Quadril, ombros e costas',['stiff','inclinado','puxada-neutra','leg-press','ombro','rosca']),
    totalC:block('Corpo inteiro C','Pernas e superiores',['bulgaro','chest','serrote','hip-thrust','face-pull','corda']),
    fortes:block('Força geral','Agachamento, supino e remada',['agacha','supino','remada','mesa-flexora']),
    emp1:block('Empurrar A','Peito, ombros e tríceps',['supino','inclinado','ombro','lateral','corda']),
    pux1:block('Puxar A','Costas e bíceps',['barra-fixa','remada','baixa','face-pull','rosca-b']),
    per1:block('Pernas A','Quadríceps e panturrilhas',['agacha','leg-press','extensora','mesa-flexora','panturrilha']),
    emp2:block('Empurrar B','Ombros, peito e tríceps',['inclinado-b','chest','ombro-maquina','lateral','frances']),
    pux2:block('Puxar B','Costas e braços',['puxada-neutra','serrote','pulldown','face-pull','martelo']),
    per2:block('Pernas B','Posteriores e glúteos',['stiff','bulgaro','hip-thrust','abdutora','panturrilha-h'])
  });
  // Índices dos dias ativos, de segunda (0) a domingo (6).
  const spacing=[[],[0],[0,3],[0,2,4],[0,1,3,4],[0,1,2,3,4],[0,1,2,3,4,5],[0,1,2,3,4,5,6]];
  const volume=[
    [],['totalA'],['totalA','totalB'],['totalA','totalB','totalC'],
    ['hD','hC','hD','hE'],['hA','hB','hC','hD','hE'],
    ['emp1','pux1','per1','emp2','pux2','per2']
  ];
  const strength=[
    [],['fortes'],['fL1','fU1'],['fL1','fU1','totalB'],['fL1','fU1','fL2','fU2'],
    ['fL1','fU1','walk30','fL2','fU2'],['fL1','fU1','walk30','fL2','fU2','leve']
  ];
  function alternating(n,work,aerobic) {
    const [a,b,c]=work, [x,y,z]=aerobic;
    return [[],[a],[a,b],[a,b,c],[a,x,b,y],[a,x,b,y,c],[a,x,b,y,c,z]][n];
  }
  function split(id,n) {
    if(n===0) return [];
    if(n===7) return [...split(id,6),'walk30'];
    switch(id){
      case 'hipertrofia': return volume[n];
      case 'recomposicao': return volume[n].map((day,i)=>{
        const cardioDays=[[],[0],[0,1],[0,2],[0,1,2],[0,3,4],[1,4]][n];
        return cardioDays.includes(i)?[day,n>=5?'leve':'cont25']:day;
      });
      case 'forca': return strength[n];
      case 'powerbuilding': return n<4?strength[n]:
        ['fL1','fU1',...(n>=5?['walk30']:[]),'hE','hD',...(n===6?['leve']:[])];
      case 'cutting':
      case 'forca-resistencia': return strength[n].map((day,i)=>{
        if(day==='walk30') return 'z230';
        if(day==='leve') return id==='cutting'?'walk30':'z2';
        return i===1 || n===1 ? [day,'z230'] : day;
      });
      case 'saude': return alternating(n,['iF','iF','iF'],['walk30','walk30','leve']);
      case 'emagrecimento': return alternating(n,['eA','eB','eA'],['cont','hiit','walk']);
      case 'abdominal': return alternating(n,['abA','abB','abC'],['cont','walk30','leve']);
      case 'metabolico': return alternating(n,['eA','rC','eB'],['cont','walk30','walk']);
      case 'resistencia': return alternating(n,['rC','rC','rC'],['z2','intervals','walk']);
      case 'hibrido': return n<4?volume[n].map(day=>[day,'leve']):
        ['hA','z230','hB',...(n>=5?['intervals']:[]),'hC',...(n===6?['walk30']:[])];
      default: throw new Error('Plano sem distribuição semanal');
    }
  }
  function planFor(selected,frequency) {
    const base=basePlan(selected);
    if(!base)return null;
    const configured=frequency!=='' && frequency!=null && Number.isInteger(+frequency) && +frequency>=0 && +frequency<=7;
    if(!configured)return {...base,frequency:null};
    const n=+frequency, entries=split(base.id,n),week=Array(7).fill(null);
    spacing[n].forEach((index,i)=>week[index]=entries[i]);
    return {...base,goals:selected.slice(),frequency:n,week};
  }
  function schedule(plan) {
    let blocks=0,lastCore=-Infinity;
    return plan.week.map((entry, i) => {
      const parts = entry == null ? [] : Array.isArray(entry) ? entry : [entry];
      const dayId=parts.find(id=>days[id]);
      let day=days[dayId];
      const extra = parts.map(id => sessions[id]).find(Boolean);
      if(plan.core && day && blocks<2 && i-lastCore>=(plan.frequency>=5?3:2)){
        const ids=blocks===0?['prancha-toque','inseto']:['abdominal','perdigueiro'];
        const core=block('','',ids).items.filter(item=>!day.items.some(ex=>ex.exercise===item.exercise));
        day={...day,name:day.name+' + core',items:[...day.items,...core]};
        lastCore=i;blocks++;
      }
      return {weekday:weekDays[i],dayId,day,cardio:extra || day?.cardio || null};
    });
  }
  function weekKcal(plan, weight) {
    return schedule(plan).reduce((sum, slot) => sum + routineKcal({items:slot.day?.items||[],cardio:slot.cardio},weight),0);
  }
  function routinesFrom(plan) {
    const active=schedule(plan).filter(slot=>slot.day||slot.cardio);
    return active.map(({weekday,day,cardio})=>({
      planKey:[plan.id,plan.core?'core':'base',plan.frequency??'padrao',weekday].join('/'),
      name:plan.name+' · '+(plan.frequency===null?'':active.length+'× · ')+weekday+' · '+(day?.name||'Cardio'),
      note:weekday+' · '+(day?.note||cardio.label)+' · '+active.length+(active.length===1?' dia/semana':' dias/semana'),
      items:(day?.items||[]).map(item=>({...item})),
      ...(cardio?{cardio:{...cardio}}:{})
    }));
  }

  // Meta de ingestão para perder peso. 7.700 kcal por kg de gordura, como no saldo semanal do app.
  // Limites: perda de até 1% do peso por semana, déficit de até 25% do gasto e ingestão mínima de 1.500 (ref. masculina) ou 1.200 kcal.
  const KCAL_PER_KG = 7700;
  // Atividades avulsas (Compendium): caminhada 4,5–5,1 km/h 3,5; caminhada rápida 5,6 km/h 4,3; trote 7,0;
  // corrida 9,7 km/h 9,8; bicicleta em ritmo próprio 6,8; elíptico moderado 5,0.
  const activities = [
    {id:'caminhada', name:'Caminhada leve (cerca de 5 km/h)', met:3.5},
    {id:'caminhada-rapida', name:'Caminhada rápida (cerca de 5,6 km/h)', met:4.3},
    {id:'trote', name:'Corrida leve (trote)', met:7},
    {id:'corrida', name:'Corrida (cerca de 9,7 km/h)', met:9.8},
    {id:'bike', name:'Bicicleta em ritmo próprio', met:6.8},
    {id:'eliptico', name:'Elíptico, esforço moderado', met:5}
  ];
  const activityKcal = (id, minutes, weight) => kcal(activities.find(a => a.id === id)?.met || 0, weight, +minutes);
  function calorieGoal({tdee, weight, target, weeks, equation}) {
    const floor = equation === 'm' ? 1500 : 1200;
    weight = +weight; target = +target; weeks = +weeks;
    if (!tdee || !(weight > 0) || !(target > 0) || !(weeks > 0)) return null;
    const loss = weight - target;
    if (loss <= 0) return {tdee, kcal:tdee, deficit:0, loss:0, weeks:0, weekly:0, limited:false, floor};
    const wanted = loss * KCAL_PER_KG / (weeks * 7);
    const deficit = Math.max(0, Math.min(wanted, weight * 0.01 * KCAL_PER_KG / 7, tdee * 0.25, tdee - floor));
    if (!deficit) return {tdee, kcal:tdee, deficit:0, loss, weeks:null, weekly:0, limited:true, floor};
    const kcal = tdee - deficit;
    return {tdee, kcal, deficit, loss, weeks:Math.ceil(loss * KCAL_PER_KG / (deficit * 7)), weekly:deficit * 7 / KCAL_PER_KG, limited:deficit < wanted - 1, floor};
  }

  // Meta do dia. Fixa: gasto médio (com o fator de atividade) − déficit, igual todos os dias.
  // Flexível: gasto sedentário − déficit + metade do exercício registrado, nunca abaixo do mínimo.
  function dayGoal(goal, mode, base, exercise) {
    if (!goal || !goal.deficit) return null;
    if (mode !== 'flex' || base == null) return {kcal:goal.kcal, mode:'fixa', extra:0};
    const extra = exercise / 2;
    return {kcal:Math.max(goal.floor, base - goal.deficit + extra), mode:'flex', extra};
  }

  return {REFERENCE_WEIGHT, calorieGoal, dayGoal, activities, activityKcal, COMPENDIUM, goals, plans, days, sessions, planFor, schedule, weekKcal, routinesFrom,
    metFor, metLabel, minutes, itemKcal, cardioKcal, routineKcal, routineMinutes, sessionKcal};
})();
