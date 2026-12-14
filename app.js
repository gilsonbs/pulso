'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (str = '') => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = (str = '') => String(str).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const fmt = (n, digits = 0) => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:digits}).format(n);
const signed = n => n == null ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
const key = 'pulso-v1';
const today = () => dayKey(new Date());
function dayKey(d) {
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map((n,i) => i ? String(n).padStart(2,'0') : n).join('-');
}
function shift(day, offset) {
  const d = new Date(day+'T12:00');
  d.setDate(d.getDate()+offset);
  return dayKey(d);
}
const dateFmt = (day, options = {day:'2-digit',month:'2-digit'}) => new Date(day+'T12:00').toLocaleDateString('pt-BR',options);
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
const clone = value => structuredClone(value);
const total = items => items.reduce((sum,item) => sum+item.energy,0);
const exerciseBy = id => exercises.find(e => e.id === id);
const defaultProfile = {name:'',identity:'',goal:'',experience:'',frequency:'',gear:[],estimate:false,equation:'',age:'',height:'',weight:'',activity:'',target:'',weeks:'',track:true,goalMode:'fixa'};
const fresh = () => ({profile:clone(defaultProfile),routines:[],plan:'',sessions:[],active:null,meals:[],products:[],recipes:[],weights:[],complete:{},estimates:[],activities:[]});
function demoData() {
  const data = fresh();
  const demoProfile = {...defaultProfile,name:'Alex',goal:'Ganhar força',experience:'Intermediário',frequency:3,gear:['Barra','Halteres','Polia'],estimate:true,equation:'m',age:30,height:180,weight:74,activity:'1.55'};
  data.profile = demoProfile;
  data.estimates = [{date:shift(today(),-7),kcal:estimate(demoProfile),base:Math.round(estimate(demoProfile)*1.2/1.55)}];
  data.activities = [{id:uid(),date:shift(today(),-1),type:'caminhada-rapida',minutes:40,kcal:Math.round(fitness.activityKcal('caminhada-rapida',40,74))}];
  data.routines = templates.map(t => ({...clone(t),id:'demo-'+t.id}));
  data.plan = data.routines[0].id;
  const sampleDays = [[-6,2110],[-5,2340],[-4,1985],[-3,2240],[-1,2175],[0,1480]];
  data.meals = sampleDays.flatMap(([offset,energy]) => {
    const date = shift(today(),offset);
    if (offset) data.complete[date] = true;
    return (offset === 0 ? [['Café da manhã',420],['Almoço',760],['Lanche',300]] : [['Resumo de demonstração',energy]]).map(([name,kcal]) => ({
      id:uid(),name,date,items:[{id:'sample',name:'Refeição de demonstração',amount:1,unit:'porção',energy:kcal,units:{'porção':1},kcal:kcal*100,basis:'porção'}]
    }));
  });
  data.sessions = [5,2].map((ago,i) => ({id:uid(),name:data.routines[0].name,date:shift(today(),-ago),items:data.routines[0].items.map(item=>({...item,logs:Array.from({length:item.sets},()=>({reps:item.reps,load:item.load ? item.load-2+i : 0}))}))}));
  data.weights = [{date:shift(today(),-6),weight:74.6},{date:shift(today(),-1),weight:74}];
  return data;
}
function estimate(p) {
  if (!p.estimate || !p.equation || !p.activity || +p.age < 19 || +p.age > 78 || +p.height < 100 || +p.weight < 25) return null;
  return Math.round((10*p.weight+6.25*p.height-5*p.age+(p.equation === 'm' ? 5 : -161))*p.activity);
}
function calorieGoal(p = db().profile) {
  return fitness.calorieGoal({tdee:estimate(p), weight:p.weight, target:p.target, weeks:p.weeks, equation:p.equation});
}
function goalSummary(g) {
  if (!g) return '';
  if (!g.loss) return '<p class="small">O peso desejado não é menor que o atual. A meta fica igual ao gasto estimado: '+fmt(Math.round(g.kcal))+' kcal por dia.</p>';
  if (!g.deficit) return '<p class="small">Com o gasto estimado atual, não há margem para déficit acima da ingestão mínima. Converse com um nutricionista antes de reduzir as calorias.</p>';
  return '<div class="balance-strip"><div><strong style="font-size:13px">Meta diária de calorias</strong><p class="small">Gasto '+fmt(Math.round(g.tdee))+' − déficit '+fmt(Math.round(g.deficit))+' kcal · cerca de '+fmt(g.weekly,2)+' kg por semana</p></div><strong>'+fmt(Math.round(g.kcal))+' kcal</strong></div>'+
    '<p class="small">Perder '+fmt(g.loss,1)+' kg leva cerca de '+g.weeks+' '+(g.weeks===1?'semana':'semanas')+'.'+(g.limited?' O prazo pedido exigiria um déficit maior que o seguro, então a meta foi limitada a 1% do peso por semana, 25% do gasto e ingestão mínima de '+(db().profile.equation==='m'?'1.500':'1.200')+' kcal.':'')+
    (db().profile.goalMode==='flex'?' Na meta flexível, o valor de cada dia aparece em Hoje e muda com o exercício registrado.':'')+' A estimativa usa 7.700 kcal por kg e muda conforme o corpo se adapta. Para gestantes, menores de idade ou quem tem alguma condição de saúde, a meta deve vir de um profissional.</p>';
}
function bodyWeight() {
  const d = db();
  const latest = [...d.weights].sort((a,b)=>b.date.localeCompare(a.date))[0]?.weight;
  const kg = +d.profile.weight || +latest;
  return kg >= 25 ? {kg, own:true} : {kg:fitness.REFERENCE_WEIGHT, own:false};
}
const kcalText = n => '≈ '+fmt(Math.round(n))+' kcal';
const weightNote = w => w.own ? 'para '+fmt(w.kg,1)+' kg' : 'para 70 kg de referência · informe seu peso no Perfil';
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.personal && saved?.demo && ['demo','personal'].includes(saved.mode)) return saved;
  } catch (error) { console.warn('Pulso: armazenamento indisponível',error); }
  return {mode:'demo',personal:fresh(),demo:demoData()};
}
let state = loadState();
const db = () => state[state.mode];
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch (error) { toast('O navegador não conseguiu gravar os dados. As alterações estão disponíveis nesta aba.'); }
  if (typeof cloudChanged === 'function') cloudChanged();
}
let page = 'today', trainingTab = 'routines', foodTab = 'diary', selectedDay = today(), weekEnd = today(), group = '', gear = '', evolution = '';
let toastTimer, restInterval, modalAction, modalInput;
let stopWorkout, stopPreview;
let workoutView={};
let exerciseQuery='';
let planGoals=null;
const dialog = $('#dialog');
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; },3600);
}

const shapes = {
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  dumbbell:'<path d="m6.5 17.5 11-11M4 14l6 6m4-16 6 6M2 17l5 5m10-20 5 5"/>',
  food:'<path d="M3 3v6a3 3 0 0 0 6 0V3M6 3v18m12 0V3c-3 2-4 5-4 9h4"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2c0-3 3-5 8-5s8 2 8 5v2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  play:'<path d="m8 5 12 7-12 7z"/>',
  pause:'<path d="M9 5v14m6-14v14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  fire:'<path d="M12 22a7 7 0 0 0 7-7c0-4-4-6-5-10-1 2-2 4-3 5-1-1-2-3-2-5-2 3-4 6-4 10a7 7 0 0 0 7 7Z"/><path d="M9 19c0-2 2-3 3-5 2 2 3 3 3 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  right:'<path d="m9 18 6-6-6-6"/>',
  left:'<path d="m15 18-6-6 6-6"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  edit:'<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  chart:'<path d="M3 3v18h18M8 16l4-5 3 2 5-6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 8v-3"/>',
  flask:'<path d="M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3m-6 12h8"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 10a4 4 0 0 1 8 0m-4 3 2-4"/>',
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>';
const btn = (text,action,{type='',symbol='',id='',attrs=''}={}) => '<button type="button" class="btn '+type+'" data-action="'+action+'" '+(id?'data-id="'+esc(id)+'" ':'')+attrs+'>'+(symbol?icon(symbol):'')+esc(text)+'</button>';
const ibtn = (symbol,label,action,id='') => '<button type="button" class="icon-btn" data-action="'+action+'" data-id="'+esc(id)+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+icon(symbol)+'</button>';
const tile = (symbol,color='') => '<span class="tile-icon '+color+'">'+icon(symbol)+'</span>';
const empty = message => '<p class="empty">'+esc(message)+'</p>';
const section = (title,sub='',action='',intro='') => '<div class="page-head"><div>'+(intro?'<p class="eyebrow">'+intro+'</p>':'')+'<h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':'')+'</div>'+action+'</div>';
const select = (name,choices,value='',placeholder='') => '<select name="'+name+'" aria-label="'+esc(placeholder||name)+'">'+(placeholder?'<option value="">'+esc(placeholder)+'</option>':'')+choices.map(option => {
  const [id,label] = Array.isArray(option) ? option : [option,option];
  return '<option value="'+esc(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+esc(label)+'</option>';
}).join('')+'</select>';
const field = (name,content) => '<label class="field"><span>'+esc(name)+'</span>'+content+'</label>';
const input = (name,value='',attrs='') => '<input name="'+name+'" value="'+esc(value)+'" '+attrs+'>';
const dateInput = (name,value) => input(name,value,'type="date" max="'+today()+'" required');
const tab = (label,action,id,active) => '<button type="button" data-action="'+action+'" data-id="'+id+'" aria-pressed="'+(id===active)+'">'+label+'</button>';

function render() {
  stopWorkout?.();
  observePosters.disconnect();
  clearInterval(restInterval);
  const demo = state.mode === 'demo';
  $('#header').innerHTML = '<div class="top-inner"><button type="button" class="brand" data-action="today" aria-label="Pulso, início"><span class="mark">'+icon('pulse')+'</span>Pulso</button><div class="tools">'+
    '<button type="button" class="mode" data-action="mode">'+icon(demo?'flask':'lock')+(demo?'Demonstração':'Meus dados')+icon('right')+'</button>'+
    '<button type="button" class="avatar" aria-label="Abrir perfil" data-action="profile">'+icon('user')+'</button></div></div>';
  const links = [['today','Hoje','home'],['training','Treinos','dumbbell'],['nutrition','Alimentação','food'],['profile','Perfil','user']];
  $('#nav').innerHTML = links.map(([id,name,symbol]) => '<button type="button" data-action="'+id+'" '+((page===id || page==='workout'&&id==='training')?'aria-current="page"':'')+'>'+icon(symbol)+esc(name)+'</button>').join('');
  $('#footer').innerHTML = icon('lock')+(demo?'Dados de demonstração separados dos seus registros.':'Seus dados ficam salvos neste navegador.');
  $('#main').innerHTML = ( {today:todayPage,training:trainingPage,nutrition:nutritionPage,profile:profilePage,workout:workoutPage}[page] || todayPage)();
  if (page === 'workout' && db().active) startMotion();
  if ($('#exercise-list')) refreshExercises();
  const profile=$('#profile-form');
  if(profile) toggleEstimate(profile);
  if (typeof cloudPaint === 'function') cloudPaint();
}
function go(target) {
  page = target;
  render();
  window.scrollTo(0,0);
  $('#main').focus({preventScroll:true});
}
function daily(day) {
  const meals = db().meals.filter(meal => meal.date===day);
  const intake = meals.length ? Math.round(meals.reduce((sum,meal)=>sum+total(meal.items),0)) : null;
  const latest = db().estimates.filter(item=>item.date<=day).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const moved = movedOn(day);
  let expense = latest?.kcal ?? null, base = null;
  if (latest?.kcal != null && tracking()) {
    base = latest.base ?? Math.round(latest.kcal*1.2/(+db().profile.activity||1.2));
    expense = Math.round(base+moved.total);
  }
  return {day,meals,intake,expense,base,moved,balance:intake==null || expense==null ? null : intake-expense,complete:!!db().complete[day]};
}
const tracking = () => db().profile.track !== false;
const activityList = () => (db().activities ||= []);
function movedOn(day) {
  const kg = bodyWeight().kg;
  const training = db().sessions.filter(s=>s.date===day).reduce((sum,s)=>sum+fitness.sessionKcal(s,kg),0);
  const list = activityList().filter(a=>a.date===day);
  return {training, list, total:training+list.reduce((sum,a)=>sum+a.kcal,0)};
}
function dayTarget(d) {
  const g = calorieGoal();
  const t = fitness.dayGoal(g, db().profile.goalMode, d.base, d.moved?.total || 0);
  return t && {...t, g};
}
function activityEditor(day,suggested) {
  const draft = {date:day && day<=today() ? day : today(), type:suggested?'plano':'caminhada-rapida', minutes:suggested?.minutes||30};
  const calories=(type,minutes)=>type==='plano' && suggested
    ? fitness.cardioKcal({...suggested,minutes:+minutes},bodyWeight().kg)
    : fitness.activityKcal(type,minutes,bodyWeight().kg);
  const choices=fitness.activities.map(a=>[a.id,a.name]);
  if(suggested)choices.unshift(['plano',suggested.label]);
  const preview = () => kcalText(calories(draft.type,draft.minutes||0));
  openDialog('Registrar atividade',
    field('Data',dateInput('date',draft.date))+
    field('Atividade',select('type',choices,draft.type))+
    field('Duração (min)',numInput('minutes',draft.minutes,1,600,0.5))+
    '<div class="balance-strip"><div><strong style="font-size:13px">Gasto estimado</strong><p class="small">'+esc(weightNote(bodyWeight()))+'</p></div><strong id="activity-kcal">'+preview()+'</strong></div>'+
    '<p class="small">'+(!tracking()?'Para somar ao gasto do dia, ative essa opção no Perfil.':db().profile.goalMode==='flex'?'Soma ao gasto do dia, e metade entra na meta de ingestão.':'Soma ao gasto do dia. A meta de ingestão continua fixa, e o exercício aumenta o déficit.')+'</p>',
    'Salvar atividade',values=>{
      const date=values.get('date'), type=values.get('type'), minutes=+values.get('minutes');
      if(!date || date>today() || !(minutes>0)) return error('Informe a data e a duração.');
      activityList().push({id:uid(),date,type,minutes,...(type==='plano'?{label:suggested.label}:{}),kcal:Math.round(calories(type,minutes))});
      done('Atividade registrada.');
    },node=>{
      if(node.name==='type') draft.type=node.value;
      if(node.name==='minutes') draft.minutes=+node.value;
      $('#activity-kcal').textContent=preview();
    });
}
function week(daysEnd) {
  const days = Array.from({length:7},(_,i)=>daily(shift(daysEnd,i-6)));
  const adequate = days.filter(day=>day.balance!=null && day.complete);
  return {days,adequate,sum:adequate.reduce((sum,day)=>sum+day.balance,0)};
}
function meterWidth(intake,expense) {
  return intake!=null && expense ? Math.max(0,Math.min(100,intake/expense*100)) : 0;
}
function energyCard(d,shortcut=false) {
  const stat = (symbol,label,value) => '<div><p class="stat-label">'+icon(symbol)+label+'</p><p class="number">'+(value==null?'—':fmt(value))+' <small>kcal</small></p></div>';
  return '<section class="card energy"><div class="line">'+tile('bolt')+'<div><h2>Balanço energético</h2><p class="small">'+(shortcut?'Calorias de hoje':'Resumo de '+dateFmt(d.day))+'</p></div></div>'+
    '<div class="summary">'+stat('food','Ingeridas',d.intake)+stat('flame' in shapes?'flame':'fire','Gasto estimado',d.expense)+'</div>'+
    (d.base!=null?'<p class="small">Base '+fmt(d.base)+' + treinos '+fmt(Math.round(d.moved.training))+' + atividades '+fmt(Math.round(d.moved.total-d.moved.training))+' kcal</p>':'')+
    '<div class="track" aria-hidden="true"><i style="width:'+meterWidth(d.intake,d.expense)+'%"></i></div>'+
    '<div class="balance-strip"><div><strong style="font-size:13px">Saldo do dia</strong><p class="small">'+(d.expense==null?'Estimativa disponível no Perfil':d.intake==null?'Aguardando refeições':d.complete?'Ingestão − gasto':'Parcial · ingestão − gasto')+'</p></div><strong>'+signed(d.balance)+(d.balance==null?'':' kcal')+'</strong></div>'+
    (()=>{const t=dayTarget(d);if(!t)return '';
      const left=t.kcal-(d.intake||0);
      return '<div class="balance-strip"><div><strong style="font-size:13px">Meta de ingestão</strong><p class="small">'+fmt(Math.round(t.kcal))+' kcal · '+(t.mode==='flex'?'flexível, com '+fmt(Math.round(t.extra))+' kcal de exercício':'meta fixa')+' · '+fmt(t.g.weekly,2)+' kg por semana</p></div><strong>'+(left>=0?'Restam '+fmt(Math.round(left)):'Acima '+fmt(Math.round(-left)))+' kcal</strong></div>';})()+
    (d.moved?.list.length?'<div class="list">'+d.moved.list.map(a=>'<div class="list-entry"><div><strong>'+esc(a.label||fitness.activities.find(x=>x.id===a.type)?.name||'Atividade')+'</strong><p class="small">'+fmt(a.minutes)+' min · '+kcalText(a.kcal)+'</p></div>'+ibtn('close','Remover atividade','activity-remove',a.id)+'</div>').join('')+'</div>':'')+
    '<div class="row">'+btn('Registrar atividade','activity-new',{type:'soft',symbol:'plus',id:d.day})+'</div>'+
    (shortcut?btn('Registrar refeição','meal-new',{type:'alt',symbol:'plus'}):'<p class="small">'+(tracking()?'Gasto de repouso pela equação de Mifflin–St Jeor × 1,2 (sedentário), somado aos treinos e atividades registrados no dia.':'Gasto de repouso pela equação de Mifflin–St Jeor × fator de atividade. O fator já inclui a atividade física.')+' <a href="'+MIFFLIN+'" target="_blank" rel="noopener">Ver equação</a></p>')+'</section>';
}
function chart(w) {
  const max = Math.max(1,...w.days.flatMap(d=>[d.intake||0,d.expense||0]));
  const bar = (value,style) => value==null?'<i class="bar missing"></i>':'<i class="bar '+style+'" style="height:'+Math.max(2,value/max*100)+'%"></i>';
  return '<div class="week-chart">'+w.days.map(d=>'<div class="day" title="'+dateFmt(d.day)+' · '+(d.intake==null?'Ingestão sem registro':fmt(d.intake)+' kcal ingeridas')+' · '+(d.expense==null?'Gasto ausente':fmt(d.expense)+' kcal de gasto estimado')+(d.complete?' · Dia completo':'')+'"><div class="day-bars" aria-hidden="true">'+bar(d.intake,'')+bar(d.expense,'spend')+'</div>'+esc(dateFmt(d.day,{weekday:'short'}).replace('.',''))+'</div>').join('')+'</div>'+
    '<div class="chart-key"><span><i class="dot"></i>Ingeridas</span><span><i class="dot spend"></i>Gasto estimado</span><span><i class="dot missing"></i>Sem dados</span></div>';
}
function shortcut(symbol,title,detail,action,color='') {
  return '<button type="button" class="shortcut" data-action="'+action+'">'+tile(symbol,color)+'<span class="copy"><strong>'+title+'</strong><small>'+detail+'</small></span>'+icon('right')+'</button>';
}
const standalone = () => navigator.standalone===true || matchMedia('(display-mode: standalone)').matches;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
if (isIOS()) {
  document.documentElement.classList.add('ios');
  $('meta[name="viewport"]').content += ', maximum-scale=1';
  // O Safari pode ignorar o limite do viewport. Intercepte apenas os gestos
  // com vários dedos para preservar a rolagem e os toques nos controles.
  const preventPinch = event => {
    if (event.cancelable && (!event.touches || event.touches.length > 1)) event.preventDefault();
  };
  for (const type of ['gesturestart','gesturechange','touchmove']) {
    document.addEventListener(type,preventPinch,{capture:true,passive:false});
  }
}
function installHint(profile=false) {
  let closed;
  try {closed=localStorage.getItem('pulso-install-hint');} catch {}
  if((closed && !profile) || standalone() || !isIOS()) return '';
  return '<section class="card install"><div><div class="line"><img src="/assets/apple-touch-icon.png" width="44" height="44" alt="" style="border-radius:10px"><h2>Coloque o Pulso na Tela de Início</h2></div>'+
    '<p class="small">No Safari, toque em <strong>Compartilhar</strong> e escolha <strong>Adicionar à Tela de Início</strong>. Se aparecer a opção <strong>Abrir como App da Web</strong>, ative-a. Toque em <strong>Adicionar</strong>.</p></div>'+
    (profile?'':ibtn('close','Fechar dica de instalação','install-hint-close'))+'</section>';
}
function todayPage() {
  const d = db(), active = d.active, routine = d.routines.find(r=>r.id===d.plan);
  const work = active || routine;
  const min = work ? Math.round(fitness.routineMinutes(work)) : 0;
  const count = work?.items.length;
  const finished = active?.items.reduce((sum,i)=>sum+i.logs.length,0);
  const w = week(today());
  const name = d.profile.name.trim().split(' ')[0];
  return '<div class="today-head">'+section(name?'Olá, '+name+'!':'Olá!', 'Seu treino, sua alimentação e seu progresso em um só lugar.',
    '<div class="head-meal">'+btn('Registrar refeição','meal-new',{type:'alt',symbol:'plus'})+'</div>',
    icon('sun')+esc(dateFmt(today(),{weekday:'long',day:'numeric',month:'long'}).replace(',',' ·')))+'</div>'+
    installHint()+'<div class="grid"><section class="hero"><span class="chip">'+icon('dumbbell')+(active?'Treino em andamento':routine?'Treino planejado':'Seu próximo treino')+'</span>'+
    '<h2>'+esc(work?.name || 'Monte seu treino')+'</h2><p>'+esc(active?'Seu progresso fica salvo a cada série.':routine?.note || (routine?'Sua rotina selecionada':'Crie uma rotina ou escolha um modelo.'))+'</p>'+
    (work?'<div class="meta"><span class="line">'+icon('layers')+(count?count+' exercícios':'Cardio')+'</span><span class="line">'+icon(active?'check':'clock')+(active?finished+' séries registradas':'~'+min+' min')+'</span></div>':'<div class="meta"></div>')+
    btn(active?'Retomar treino':routine?(count?'Iniciar treino':'Registrar cardio'):'Ver rotinas',active?'resume':routine?'start':'training',{type:'lime',symbol:active||routine?'play':'arrow',id:routine?.id})+
    '</section>'+energyCard(daily(today()),true)+'</div>'+
    '<div class="grid lower"><section class="card week"><div class="title-row"><div><h2>Sua semana</h2><p class="small">'+w.adequate.length+' de 7 dias com registros suficientes</p></div>'+btn('Ver saldo semanal','weekly',{type:'link',symbol:'arrow'})+'</div>'+chart(w)+'</section>'+
    '<section class="card"><h2>Acesso rápido</h2>'+shortcut('dumbbell','Biblioteca de exercícios','Filtre por músculo e equipamento','library')+
    shortcut('chart','Minha evolução','Histórico de cargas e peso','progress','cream')+'</section></div>';
}

function movementPanel(e) {
  return '<section class="movement" aria-label="Execução de '+esc(e.name)+'">'+
    '<div class="studio"><canvas width="900" height="550" role="img" aria-label="'+esc(e.name)+' em movimento"></canvas><span class="rotate-note">↔ Arraste para girar</span></div>'+
    '<div class="movement-phase"></div>'+
    '<div class="motion-tools">'+
    '<button type="button" data-control="pause"></button>'+
    '<input type="range" min="0" max="1000" value="0" aria-label="Posição na repetição">'+
    '<button type="button" data-control="speed" aria-label="Câmera lenta" aria-pressed="false">1×</button>'+
    '<button type="button" data-control="angle">Ângulo</button></div>'+anatomy.panel(e)+'</section>';
}
const observePosters=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting) continue;
    const canvas=entry.target;
    movement.still(canvas,exerciseBy(canvas.dataset.poster));
    observePosters.unobserve(canvas);
  }
},{rootMargin:'220px'});
const exerciseIndex = new Map(exercises.map(e=>[e.id,norm([e.name,e.group,e.gear,e.aliases,anatomy.keywords(e)].join(' ')).replace(/-/g,' ')]));
function searchExercises(query) {
  const terms=norm(query).replace(/-/g,' ').split(/\s+/);
  return exercises.filter(e=>terms.every(term=>exerciseIndex.get(e.id).includes(term)));
}
function refreshExercises() {
  const matches=searchExercises(exerciseQuery).filter(e=>(!group||group===e.group)&&(!gear||gear===e.gear));
  observePosters.disconnect();
  $('#exercise-count').textContent=matches.length===1?'1 exercício':matches.length+' exercícios';
  $('#exercise-list').innerHTML=matches.length?matches.map(e=>
    '<button type="button" class="exercise-tile" data-action="exercise-info" data-id="'+e.id+'">'+
    '<canvas class="studio" width="230" height="180" data-poster="'+e.id+'" aria-hidden="true"></canvas>'+
    '<span><strong>'+esc(e.name)+'</strong><small>'+e.group+' · '+e.gear+'</small></span>'+icon('play')+'</button>').join(''):
    empty('Nenhum exercício encontrado. Tente outro nome ou limpe os filtros.');
  $$('[data-poster]').forEach(canvas=>observePosters.observe(canvas));
}
function libraryPanel(groups,gears) {
  return '<section class="card stack"><div class="title-row"><h2>Biblioteca de exercícios</h2>'+
    btn('Limpar','exercise-clear',{type:'link',attrs:'aria-label="Limpar filtros"'})+'</div>'+
    input('exercise-search',exerciseQuery,'type="search" aria-label="Buscar exercício" placeholder="Buscar exercício ou músculo"')+
    '<div class="filters">'+field('Grupo muscular',select('filter-group',groups,group,'Todos os grupos'))+
    field('Equipamento',select('filter-gear',gears,gear,'Todos'))+'</div>'+
    '<span id="exercise-count" role="status" class="small"></span><div id="exercise-list"></div></section>';
}
function previewExercise(id) {
  const e=exerciseBy(id);
  openDialog(e.name,'<p class="small">'+e.group+' · '+e.gear+'</p>'+movementPanel(e)+
    '<h3>Como executar</h3><p>'+esc(e.tip)+'</p>'+
    btn('Criar rotina com este exercício','routine-from-exercise',{id:e.id,symbol:'plus'}));
  stopPreview=movement.player($('.movement',dialog),e);
}
function routineCard(r,example) {
  const planned = db().plan===r.id;
  return '<article class="card routine"><div class="title-row">'+tile('dumbbell')+(example||planned?'<span class="chip">'+(example?'Modelo':'Planejado')+'</span>':'')+'</div>'+
    '<h3>'+esc(r.name)+'</h3><p class="small">'+esc(r.note||r.items.slice(0,3).map(i=>exerciseBy(i.exercise).name).join(', '))+'</p><p class="small">'+(r.items.length?r.items.length+' exercícios · '+r.items.reduce((sum,item)=>sum+item.sets,0)+' séries':'')+(r.cardio?(r.items.length?' + ':'')+esc(r.cardio.label)+' · '+fmt(r.cardio.minutes)+' min':'')+' · '+kcalText(fitness.routineKcal(r,bodyWeight().kg))+'</p>'+
    '<div class="row">'+(example?btn('Usar modelo','routine-template',{id:r.id,type:'soft',symbol:'copy'}):
      btn(r.items.length?'Iniciar':'Registrar cardio','start',{id:r.id,symbol:'play'})+(r.items.length&&r.cardio?btn('Registrar cardio','routine-cardio',{type:'soft',id:r.id}):'')+ibtn('edit','Editar '+r.name,'routine-edit',r.id)+ibtn('copy','Duplicar '+r.name,'routine-copy',r.id)+
      (planned?'':btn('Planejar','routine-plan',{id:r.id,type:'alt'})))+'</div></article>';
}
function currentGoals() {
  if(planGoals) return planGoals;
  const goal=fitness.goals.find(g=>g.profile===db().profile.goal);
  return goal?[goal.id]:[];
}
function weeklyPlan() {
  return fitness.planFor(currentGoals(),db().profile.frequency);
}
function frequencyInput(current) {
  const options=Array.from({length:8},(_,n)=>[n,n===0?'0 dias · Pausar planos':n===1?'1 dia por semana':n+' dias por semana']);
  return select('frequency',options,current,'Usar a semana padrão');
}
function frequencyEditor() {
  const current=db().profile.frequency;

  openDialog('Disponibilidade semanal',
    field('Dias disponíveis',frequencyInput(current))+
    '<p class="small">Esta escolha fica salva no Perfil. As rotinas já adicionadas e o histórico serão mantidos.</p>',
    'Salvar no Perfil',values=>{
      db().profile.frequency=values.get('frequency');
      done('Disponibilidade atualizada.');
    });
}
function plansPanel() {
  const selected=currentGoals(), plan=weeklyPlan(), w=bodyWeight();
  const name=id=>fitness.goals.find(g=>g.id===id)?.name;
  const frequency=db().profile.frequency;
  const paused=frequency==='0'||frequency===0;
  const label=paused?'Planos pausados':frequency?(+frequency===1?'1 dia por semana':frequency+' dias por semana'):'Semana padrão';
  let body=empty('Escolha um objetivo para ver o plano recomendado.');
  if(paused)body=empty('Você informou 0 dias disponíveis. Altere a disponibilidade para montar sua semana.');
  else if(plan) {
    const slots=fitness.schedule(plan), active=slots.filter(s=>s.day||s.cardio);
    const count=active.length;
    const note=plan.frequency===null?plan.note:
      count+(count===1?' dia de treino':' dias de treino')+' · '+(7-count)+(count===6?' dia de descanso.':' dias de descanso.');
    body='<div class="title-row"><div><h3>'+esc(plan.name)+'</h3><p class="small">'+esc(selected.map(name).join(' + '))+'</p></div><span class="chip">'+icon('fire')+kcalText(fitness.weekKcal(plan,w.kg))+'/semana</span></div>'+
      '<p class="small">'+esc(note)+(plan.core?' O bloco de core já está incluído nos exercícios.':'')+'</p>'+
      '<div class="week-plan">'+slots.map(({day,cardio,weekday})=>{
        if(!day&&!cardio)return '<div class="rest-day"><strong>'+weekday+'</strong>Descanso</div>';
        const r={items:day?.items||[],cardio};
        const duration=Math.round(fitness.routineMinutes(r));
        const row=day?.name||cardio.label;
        return '<details class="plan-day"><summary><strong>'+weekday+'</strong><span><b>'+esc(row)+'</b>'+
          '<small>'+(day?esc(day.note)+'<br>':'')+(cardio&&day?esc(cardio.label)+' · '+fmt(cardio.minutes)+' min<br>':'')+
          duration+' min · '+kcalText(fitness.routineKcal(r,w.kg))+'</small></span></summary>'+
          (day?'<div class="table-scroll"><table><thead><tr><th>Exercício</th><th>Séries</th><th>Reps</th><th>kcal</th><th>Descanso</th></tr></thead><tbody>'+
          day.items.map(item=>'<tr><td>'+esc(exerciseBy(item.exercise).name)+'</td><td>'+item.sets+'</td><td>'+esc(item.target)+'</td><td>'+fmt(Math.round(fitness.itemKcal(item,w.kg)))+'</td><td>'+item.rest+' s</td></tr>').join('')+
          '</tbody></table></div>':'')+
          (cardio?'<p class="small">'+esc(cardio.label)+' · '+fmt(cardio.minutes)+' min · '+kcalText(fitness.cardioKcal(cardio,w.kg))+'</p>':'')+
          '</details>';
      }).join('')+'</div>'+
      btn('Adicionar rotinas deste plano','plan-use',{id:plan.id,symbol:'plus'});
  }
  return '<section class="card stack plans"><div><h2>Planos por objetivo</h2><p class="small">Escolha até dois objetivos para combinar na sua semana.</p></div>'+
    '<div class="tabs" aria-label="Objetivos">'+fitness.goals.map(g=>'<button type="button" data-action="plan-goal" data-id="'+g.id+'" aria-pressed="'+selected.includes(g.id)+'">'+(selected.indexOf(g.id)===0&&selected.length>1?'1º · ':'')+esc(g.name)+'</button>').join('')+'</div>'+
    '<div class="plan-frequency"><div><small>Disponibilidade no Perfil</small><strong>'+esc(label)+'</strong></div>'+btn('Alterar','plan-frequency',{type:'alt'})+'</div>'+
    body+'<p class="small">Gasto estimado '+esc(weightNote(w))+'. kcal = MET × peso × tempo, com margem de 20–30%. '+(tracking()?'As séries registradas nos treinos somam ao gasto do dia.':'O gasto diário do Perfil já inclui o fator de atividade, então estes valores não entram no saldo.')+' <a href="'+fitness.COMPENDIUM+'" target="_blank" rel="noopener">Valores de MET</a></p></section>';
}
function usePlan(id) {
  const plan=weeklyPlan();
  if(!plan || plan.id!==id || plan.frequency===0) return;
  const d=db(), keys=new Set(d.routines.map(r=>r.planKey));
  const added=fitness.routinesFrom(plan).filter(r=>!keys.has(r.planKey)).map(r=>({...r,id:uid()}));
  if(!added.length) return toast('As rotinas deste plano já estão em Minhas rotinas.');
  d.routines.push(...added);
  if(!d.plan) d.plan=added[0].id;
  trainingTab='routines';
  save();render();
  toast(added.length===1?'1 rotina adicionada.':added.length+' rotinas adicionadas.');
}
function trainingPage() {
  const d = db();
  const groups = [...new Set(exercises.map(e=>e.group))], gears = [...new Set(exercises.map(e=>e.gear))];
  return section('Treinos','Planeje suas rotinas e acompanhe cada série.',btn('Nova rotina','routine-new',{symbol:'plus'}))+
    '<div class="tabs" aria-label="Seções de treinos">'+tab('Rotinas','training-tab','routines',trainingTab)+tab('Planos por objetivo','training-tab','plans',trainingTab)+tab('Biblioteca','training-tab','library',trainingTab)+'</div>'+
    (trainingTab==='plans'?plansPanel():trainingTab==='library'?libraryPanel(groups,gears):
      (d.active?'<div class="card title-row"><div><h3>Sessão em andamento</h3><p class="small">'+esc(d.active.name)+'</p></div>'+btn('Retomar treino','resume',{symbol:'play'})+'</div>':'')+
      '<h2 class="section-title">Minhas rotinas</h2>'+(d.routines.length?'<div class="routine-grid">'+d.routines.map(r=>routineCard(r,false)).join('')+'</div>':empty('Você ainda não tem rotinas. Crie uma ou personalize um modelo abaixo.'))+
      '<h2 class="section-title">Rotinas de exemplo</h2><div class="routine-grid">'+templates.map(r=>routineCard(r,true)).join('')+'</div>');
}
// O teclado do iPhone pode reduzir e deslocar a área visível sem redimensionar a página.
function revealInDialog(node) {
  const body = $('#dialog-body');
  if (!node || !body?.contains(node)) return;
  const bounds = body.getBoundingClientRect(), rect = node.getBoundingClientRect();
  const gap = Math.max(0, Math.min(12, (bounds.height - rect.height) / 2));
  if (rect.top < bounds.top + gap || rect.height > bounds.height) body.scrollTop += rect.top - bounds.top - gap;
  else if (rect.bottom > bounds.bottom - gap) body.scrollTop += rect.bottom - bounds.bottom + gap;
}
function fitDialog() {
  const view = window.visualViewport;
  if (view && view.scale !== 1) return;
  dialog.style.setProperty('--visible-height', (view?.height || window.innerHeight) + 'px');
  dialog.style.setProperty('--visible-top', Math.max(0, view?.offsetTop || 0) + 'px');
  if (dialog.open) revealInDialog(document.activeElement);
}
let dialogFrame;
function scheduleDialogFit() {
  if (!dialog.open || dialogFrame) return;
  dialogFrame = requestAnimationFrame(() => {
    dialogFrame = null;
    if (dialog.open) fitDialog();
  });
}
window.visualViewport?.addEventListener('resize',scheduleDialogFit);
window.visualViewport?.addEventListener('scroll',scheduleDialogFit);
window.addEventListener('resize',scheduleDialogFit);
dialog.addEventListener('focusin',scheduleDialogFit);

function openDialog(title,html,label,submit,update) {
  stopPreview?.();
  modalAction = submit;
  modalInput = update;
  dialog.innerHTML = '<form id="modal-form"><header class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+ibtn('close','Fechar','close')+'</header>'+
    '<div class="dialog-body" id="dialog-body">'+html+'<p class="error" id="form-error" aria-live="polite"></p></div>'+
    (label?'<div class="dialog-actions actions">'+btn('Cancelar','close',{type:'alt'})+'<button class="btn" type="submit">'+esc(label)+'</button></div>':'')+'</form>';
  fitDialog();
  if (!dialog.open) dialog.showModal();
  $('#dialog-body').scrollTop = 0;
}
function error(message) {
  const alert = $('#form-error');
  alert.textContent = message;
  revealInDialog(alert);
}
function updateDialog(html) {
  $('#dialog-body').innerHTML = html+'<p class="error" id="form-error" aria-live="polite"></p>';
}
function done(message) { save(); if(dialog.open) dialog.close(); render(); toast(message); }
let routineDraft;
const numInput = (name,value,min=0,max=999,step='any') => input(name,value,'type="number" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'" required');
function routineFields() {
  const r = routineDraft, kg = bodyWeight().kg;
  return field('Nome da rotina',input('name',r.name,'required maxlength="70" placeholder="Ex.: Treino de pernas"'))+
    field('Descrição opcional',input('note',r.note,'maxlength="100" placeholder="Ex.: Pernas e core"'))+
    '<div class="title-row"><h3>Exercícios</h3>'+(r.items.length?'<span class="small">'+kcalText(fitness.routineKcal(r,kg))+' no treino</span>':'')+'</div>'+
    (r.items.length?r.items.map((item,i)=>'<div class="edit-item"><div class="title-row"><div><h3>'+exerciseBy(item.exercise).name+'</h3><p class="small">'+(item.target?'Meta '+esc(item.target)+' · ':'')+kcalText(fitness.itemKcal(item,kg))+'</p></div>'+ibtn('close','Remover '+exerciseBy(item.exercise).name,'routine-remove',String(i))+'</div><div class="fields">'+
      field('Séries',numInput('sets-'+i,item.sets,1,20,1))+field('Repetições',numInput('reps-'+i,item.reps,1,100,1))+
      field('Carga (kg)',numInput('load-'+i,item.load,0,800))+field('Descanso (s)',numInput('rest-'+i,item.rest,0,900,1))+'</div></div>').join(''):(r.cardio?'':empty('Adicione pelo menos um exercício.')))+
    (r.cardio?'<p class="small">'+icon('fire')+esc(r.cardio.label)+' · '+fmt(r.cardio.minutes)+' min · '+kcalText(fitness.cardioKcal(r.cardio,kg))+'</p>':'')+
    field('Buscar exercício',input('routine-search','','type="search" placeholder="Ex.: agachamento ou tríceps"'))+
    '<div class="line">'+select('exercise',exercises.map(e=>[e.id,e.name+' · '+e.gear]),'','Escolha um exercício')+btn('Adicionar','routine-add',{type:'soft',symbol:'plus'})+'</div>'+
    '<label class="line"><input type="checkbox" name="planned" '+(r.planned?'checked':'')+'> Mostrar na tela Hoje</label>';
}
function keepRoutine() {
  const form = $('#modal-form'), values = new FormData(form);
  routineDraft.name = values.get('name'); routineDraft.note = values.get('note'); routineDraft.planned = values.has('planned');
  routineDraft.items.forEach((item,i)=>['sets','reps','load','rest'].forEach(k=>item[k]=values.get(k+'-'+i)));
}
function editRoutine(id,kind,firstExercise) {
  const source = kind==='template'?templates.find(r=>r.id===id):db().routines.find(r=>r.id===id);
  if (id && !source) return;
  routineDraft = source ? clone(source) : {name:'',note:'',items:[]};
  if(firstExercise) routineDraft.items.push({exercise:firstExercise,sets:3,reps:10,load:0,rest:60});
  if (kind==='copy') delete routineDraft.planKey;
  if (kind==='copy') routineDraft.name = (routineDraft.name.slice(0,62)+' (cópia)');
  if (kind!=='edit') routineDraft.id = uid();
  routineDraft.planned = db().plan===routineDraft.id || !db().plan;
  openDialog(kind==='edit'?'Editar rotina':kind==='copy'?'Duplicar rotina':'Nova rotina',routineFields(),'Salvar rotina',()=>{
    keepRoutine();
    const {planned,...r} = routineDraft;
    r.name = r.name.trim(); r.note = r.note.trim();
    if (!r.name || (!r.items.length&&!r.cardio)) return error('Informe o nome e adicione pelo menos um exercício.');
    r.items = r.items.map(item=>({...item,sets:+item.sets,reps:+item.reps,load:+item.load,rest:+item.rest}));
    const d = db(), index = d.routines.findIndex(item=>item.id===r.id);
    if (index<0) d.routines.push(r); else d.routines[index]=r;
    if (planned) d.plan=r.id;
    else if (d.plan===r.id) d.plan='';
    trainingTab='routines';
    done('Rotina salva.');
  });
}
function startSession(id) {
  const routine = db().routines.find(item=>item.id===id);
  if(routine?.cardio && !routine.items.length) return activityEditor(today(),routine.cardio);
  if (db().active) {
    if (db().active.routineId===id) return go('workout');
    return openDialog('Você tem um treino em andamento','<p>Conclua a sessão em aberto para iniciar outra rotina.</p>','Retomar treino',()=>{
      dialog.close(); go('workout');
    });
  }
  const r = routine;
  if (!r) return;
  db().active = {id:uid(),routineId:r.id,name:r.name,date:today(),index:0,restUntil:0,items:r.items.map(item=>({...item,logs:[],currentLoad:item.load,currentReps:item.reps}))};
  save();
  go('workout');
}
function lastLoad(id) {
  for (const s of [...db().sessions].reverse()) {
    const logs = s.items.filter(i=>i.exercise===id).flatMap(i=>i.logs);
    if (logs.length) return logs.at(-1).load;
  }
  return null;
}
function workoutPage() {
  const s = db().active;
  if (!s) return '<div class="stack">'+section('Modo treino')+empty('Nenhum treino em andamento.')+btn('Ver rotinas','training')+'</div>';
  const item = s.items[s.index], e = exerciseBy(item.exercise), previous = lastLoad(e.id);
  const planned = s.items.reduce((sum,i)=>sum+i.sets,0), completed = s.items.reduce((sum,i)=>sum+i.logs.length,0);
  return '<div class="workout">'+section(e.name,s.name,btn('Sair e salvar','today',{type:'alt'}),'Exercício '+(s.index+1)+' de '+s.items.length)+
    '<section class="card stack"><div class="title-row"><span class="progress-label">'+completed+' de '+planned+' séries registradas · '+kcalText(fitness.sessionKcal(s,bodyWeight().kg))+'</span><span class="chip">'+e.group+' · '+e.gear+'</span></div>'+
    '<div class="track"><i style="width:'+completed/planned*100+'%"></i></div>'+movementPanel(e)+
    '<p class="small">'+e.tip+'</p><div class="title-row"><h2>Séries</h2><span class="small">'+(previous==null?'Sem carga anterior':'Última sessão · '+fmt(previous,2)+' kg')+'</span></div>'+
    (item.logs.length?'<div class="list">'+item.logs.map((log,i)=>'<div class="list-entry"><div class="line">'+icon('check')+'<strong>Série '+(i+1)+'</strong></div><span class="small">'+log.reps+' rep · '+fmt(log.load,2)+' kg</span></div>').join('')+'</div>':'')+
    (item.logs.length<item.sets?'<form id="set-form" class="stack"><div class="fields">'+field('Carga (kg)',numInput('work-load',item.currentLoad,0,800))+field('Repetições',numInput('work-reps',item.currentReps,1,100,1))+'</div>'+
      '<button class="btn" type="submit">'+icon('check')+'Concluir série '+(item.logs.length+1)+'</button></form>':'<p class="empty">Todas as séries deste exercício foram concluídas.</p>')+
    '<div class="balance-strip"><div class="line">'+icon('clock')+'<div><h3>Descanso</h3><p class="small">'+item.rest+' s planejados</p></div></div><span class="timer" id="rest-timer"></span>'+
    btn('Iniciar','rest',{type:'alt',attrs:'aria-label="Iniciar descanso"'})+'</div>'+
    '<div class="actions between">'+btn('Anterior','exercise-prev',{type:'alt',symbol:'left',attrs:s.index===0?'disabled':''})+
    (s.index<s.items.length-1?btn('Próximo','exercise-next',{symbol:'right'}):btn('Concluir sessão','finish',{symbol:'check'}))+'</div>'+
    (s.index<s.items.length-1?btn('Concluir sessão','finish',{type:'link'}):'')+'</section></div>';
}
function currentRest() {
  const s=db().active, node=$('#rest-timer');
  if (!node||!s) return;
  const seconds = Math.max(0,Math.ceil((s.restUntil-Date.now())/1000));
  node.textContent = String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function startMotion() {
  const s=db().active;
  const e=exerciseBy(s.items[s.index].exercise);
  currentRest();
  restInterval=setInterval(currentRest,250);
  if(workoutView.session!==s.id || workoutView.index!==s.index) {
    workoutView={session:s.id,index:s.index};
  }
  stopWorkout=movement.player($('#main .movement'),e,workoutView);
}
function finishSession() {
  const s=db().active;
  const sets=s.items.reduce((sum,i)=>sum+i.logs.length,0);
  const planned=s.items.reduce((sum,i)=>sum+i.sets,0);
  openDialog('Concluir sessão?', '<p>'+(sets===planned?'Todas as séries foram concluídas.':sets+' de '+planned+' séries concluídas.')+
    (sets?' As séries registradas serão salvas no histórico.':' O treino será encerrado sem registro no histórico.')+'</p>', 'Concluir sessão',()=>{
    if(sets) db().sessions.push({...s,completedAt:Date.now()});
    db().active=null;
    dialog.close();save();go('today');toast(sets?'Sessão salva no histórico.':'Treino encerrado.');
  });
}

const catalog = (includeRecipes=true) => [...foods,...db().products,...(includeRecipes?db().recipes:[])];
const energyFor = (food,amount,unit) => food?.units[unit] && Number(amount)>0 ? food.kcal*Number(amount)*food.units[unit]/100 : null;
function parseFoods(raw) {
  const measures = /^(colher(?:es)?(?: de (?:sopa|cha|servir))?|xicaras?(?: de cha)?|conchas?|fatias?|unidades?|un|gramas?|g|mililitros?|ml|litros?|l|porcoes|porcao|copos?(?: medios?| americanos?| grandes?)?|latinhas?|latas?|latao|latoes|long[ -]?necks?|garrafas?|tacas?|potes?|pedacos?|doses?|dosador(?:es)?|scoops?|rodelas?|punhados?|canecas?|tigelas?|files?(?= de ))(?:\s+de)?(?:\s+|$)/;
  const aliases = {grama:'g',gramas:'g',mililitro:'ml',mililitros:'ml',l:'litro',litros:'litro',unidade:'un',unidades:'un',colheres:'colher',porcoes:'porção',porcao:'porção',dose:'porção',doses:'porção',dosadores:'dosador',scoop:'dosador',scoops:'dosador',lata:'lata350',latas:'lata350',latinha:'lata269',latinhas:'lata269',latao:'lata473',latoes:'lata473'};
  return norm(raw).split(/\s+e\s+(?!oleo\b|beterraba\b|cenoura\b|acerola\b)|[;\n+]|,(?!\d)/).map(part=>part.trim()).filter(Boolean).map(part=>{
      part=part.replace(/^(uma?|dois|duas|tres|meio|meia)\b/,word=>({um:1,uma:1,dois:2,duas:2,tres:3,meio:'0.5',meia:'0.5'}[word]));
      const match=part.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[,.]\d+)?)\s*/);
      let label=match?part.slice(match[0].length):part;
      const unitMatch=match?label.match(measures):null;
      if(unitMatch) label=label.slice(unitMatch[0].length).trim();
      const fraction = match?.[1].match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
      let amount=match?(fraction?Number(fraction[1]||0)+Number(fraction[2])/Number(fraction[3]):Number(match[1].replace(',','.'))):'';
      const unitForm = (unitMatch?.[1]||'').replace(/^colher(?:es)? de (cha|servir)$/,'$1')
        .replace(/ de (sopa|cha)$/,'').replace(/ medios?$/,'').replace(/^copos? americanos?$/,'americano')
        .replace(/^copos? grandes?$/,'grande').replace(/^long[ -]?necks?$/,'longneck');
      let requested=aliases[unitForm]||unitForm.replace(/s$/,'');
      // Um volume explícito prevalece sobre o tamanho sugerido da embalagem.
      if(!requested||/^(?:lata|garrafa|copo|taca|longneck|caneca|americano|grande|porção)/.test(requested)){
        const volume=label.match(/^(?:de )?(\d+(?:[.,]\d+)?)\s*(ml|mililitros?|litros?|l)\b(?: de)?\s*|(?:\s+|^)(?:de )?(\d+(?:[.,]\d+)?)\s*(ml|mililitros?|litros?|l)$/);
        if(volume){
          const size=Number((volume[1]||volume[3]).replace(',','.'));
          amount=(amount===''?1:amount)*size*((volume[2]||volume[4]).startsWith('l')?1000:1);
          requested='ml';label=label.replace(volume[0],'').trim();
        }
      }
      const safeAmount=Number.isFinite(amount)&&amount>0?amount:'';
      const {food,options}=identifyFood(label);
      const unit=resolveMeasure(food,requested,safeAmount);
      return {food:food||null,label,options,amount:safeAmount,unit,requested};
    });
}
function resolveMeasure(food,requested,amount) {
  if(requested==='porção'&&food?.units.dose50)return 'dose50';
  if(requested==='garrafa'&&food?.drink) return ''; // O tamanho varia conforme a embalagem.
  return requested || (amount&&food?.units.un&&!food.drink?'un':'');
}
const drinkView={category:'',query:'',limit:12};
function drinkSource(f){
  return f.source===TACO?'TACO':f.source===IBGE?'IBGE':f.source;
}
function drinkResults() {
  const list=drinkCatalog.filter(f=>!drinkView.category||f.drink===drinkView.category);
  const matches=findFoods(drinkView.query,list);
  if(!matches.length)return empty('Nenhuma bebida encontrada. Mude a categoria ou cadastre o rótulo na aba Produtos.');
  return '<p class="small" role="status">'+matches.length+(matches.length===1?' bebida':' bebidas')+'</p>'+
    matches.slice(0,drinkView.limit).map(f=>{
      const volume=f.units[f.serving];
      return '<div class="list-entry food-result"><div><strong>'+esc(f.name)+'</strong>'+
        '<p class="small">'+fmt(volume)+' ml · '+fmt(energyFor(f,1,f.serving),1)+' kcal</p>'+
        '<small>'+foodBasis(f)+' · '+esc(drinkSource(f))+'</small></div>'+
        btn('Registrar','drink-add',{id:f.id,type:'soft',attrs:'aria-label="Registrar '+esc(f.name)+'"'})+'</div>';
    }).join('')+(matches.length>drinkView.limit?btn('Mostrar mais','drink-more',{type:'alt'}):'');
}
function drinksPanel(){
  return '<section class="card stack drinks"><div><h2>Bebidas</h2><p class="small">Escolha uma bebida e confira o volume antes de salvar no diário.</p></div>'+
    input('drink-search',drinkView.query,'type="search" aria-label="Pesquisar bebidas" placeholder="Ex.: suco de uva, coca zero, vinho"')+
    '<div class="tabs" aria-label="Tipos de bebida">'+[['','Todas'],...Object.entries(drinkGroups)].map(([id,title])=>
      tab(title,'drink-filter',id,drinkView.category)).join('')+'</div>'+
    '<div class="list" id="drink-results">'+drinkResults()+'</div>'+
    '<p class="small">Estimativas por volume. O preparo e o rótulo podem variar.</p></section>';
}
function newDietItem(food) {
  const unit=food.serving||food.basis;
  return {food,amount:unit==='g'||unit==='ml'?100:1,unit};
}
function measureLabel(f,unit) {
  const label=unitLabels[unit]||unit;
  if(f.basis!=='ml'||unit==='ml'||unit==='g'||label.includes(' ml'))return label;
  return label+' ('+fmt(f.units[unit],1)+' ml)';
}
let foodDraft;
function foodSearchHtml(query) {
  const group=foodDraft.group;
  const list=catalog(foodDraft.kind!=='recipe').filter(food=>!group || String(food.group??'mine')===group || group==='drink-'+food.drink);
  const matches=findFoods(query,list);
  const limit=foodDraft.limit||12;
  if(!matches.length) return empty('Nenhum resultado. Tente outro nome ou selecione todos os grupos. Você também pode cadastrar um produto pelo rótulo.');
  const count=matches.length===1?'1 opção':fmt(matches.length)+' opções';
  return '<p class="small">'+count+'</p>'+matches.slice(0,limit).map(f=>{
    const source=f.source===TACO?'TACO':f.source===TBCA?'TBCA':f.source===IBGE?'IBGE':f.source||'Meus alimentos';
    return '<div class="list-entry food-result"><div><strong>'+esc(f.name)+'</strong><p class="small">'+foodBasis(f)+' · '+esc(source)+'</p></div>'+
      btn('Adicionar','food-add',{type:'soft',symbol:'plus',id:f.id})+'</div>';
  }).join('')+(matches.length>limit?btn('Mostrar mais','more-foods',{type:'alt'}):'');
}
function foodBasis(f) {
  if(f.basis==='porção') return fmt(f.kcal/100,1)+' kcal/porção';
  return fmt(f.kcal,1)+' kcal/100 '+esc(f.basis);
}
function dietValues() {
  const form = $('#modal-form');
  if(!form) return;
  const values = new FormData(form);
  foodDraft.name=values.get('meal-name'); foodDraft.query=values.get('food-search')||'';
  if(foodDraft.kind==='recipe') foodDraft.yield=values.get('recipe-yield');
  else {foodDraft.date=values.get('meal-date');foodDraft.description=values.get('description')||'';}
  foodDraft.items.forEach((item,index)=>{
    item.amount=values.get('food-amount-'+index);
    item.unit=values.get('food-unit-'+index) || item.requested || '';
  });
}
function dietFields() {
  const d=foodDraft, recipe=d.kind==='recipe';
  return '<div class="fields">'+field(recipe?'Nome da receita':'Nome da refeição',input('meal-name',d.name,'required maxlength="70" placeholder="'+(recipe?'Ex.: Panqueca de banana':'Ex.: Almoço')+'"'))+
    (recipe?field('Rendimento (porções)',numInput('recipe-yield',d.yield,0.01,1000)):field('Data',dateInput('meal-date',d.date)))+'</div>'+
    (recipe||d.quickDrink?'':'<div class="stack" style="gap:7px">'+field('Descreva a refeição','<textarea name="description" placeholder="Ex.: 2 ovos mexidos e 1 copo de suco de uva integral">'+esc(d.description)+'</textarea>')+
      '<div class="row">'+btn('Identificar alimentos','parse',{type:'soft',symbol:'food'})+'</div></div>')+
    (d.parsed?'<p class="notice">Revise os alimentos, os preparos e as porções identificados antes de salvar.</p>':'')+
    '<h3>'+(recipe?'Ingredientes':d.quickDrink?'Porções':'Itens da refeição')+'</h3>'+
    (d.items.length?d.items.map((item,i)=>dietItem(item,i)).join(''):empty('Adicione alimentos para calcular as calorias.'))+
    '<div class="balance-strip"><div><strong style="font-size:13px">'+(recipe?'Total da receita':'Total estimado')+'</strong><p class="small" id="diet-per"></p></div><strong id="diet-total">'+dietTotal()+'</strong></div>'+
    '<h3>Pesquisar '+(recipe?'ingredientes':'alimentos')+'</h3>'+input('food-search',d.query,'type="search" aria-label="Pesquisar alimentos" placeholder="Ex.: arroz, suco, refrigerante"')+
    select('food-group',[...foodGroups.flatMap((label,i)=>i===7?[[String(i),label],...Object.entries(drinkGroups).map(([id,name])=>['drink-'+id,'Bebidas · '+name])]:[[String(i),label]]),['mine','Meus alimentos']],d.group,'Todos os grupos')+
    '<p class="small">Alimentos e preparações da <a href="'+TACO+'" target="_blank" rel="noopener">TACO</a>, da <a href="'+TBCA+'" target="_blank" rel="noopener">TBCA</a>, do <a href="'+IBGE+'" target="_blank" rel="noopener">IBGE</a> e de rótulos. Medidas caseiras aproximadas.</p>'+
    '<div class="list" id="food-results">'+foodSearchHtml(d.query)+'</div>';
}
function dietItem(item,i) {
  const f=item.food, available=f?Object.keys(f.units):[], energy=energyFor(f,item.amount,item.unit);
  const choices=f?[]:item.options.map(id=>catalogById(id)).filter(Boolean);
  return '<div class="edit-item meal-item"><div class="title-row"><div><h3>'+esc(f?.name||item.label||'Alimento a identificar')+'</h3>'+
    (f?.note?'<p class="small">'+esc(f.note)+'</p>':'')+'</div>'+
    ibtn('close','Remover '+(f?.name||item.label||'item'),'food-remove',String(i))+'</div>'+
    (f?'':field('Alimento e preparo',input('refine-'+i,item.refine||'','type="search" placeholder="Pesquisar outro nome"'))+
      '<div id="choices-'+i+'">'+foodChoices(i,choices)+'</div>')+
    '<div class="fields">'+field('Quantidade',numInput('food-amount-'+i,item.amount,0.001,50000))+
    field('Medida',select('food-unit-'+i,available.map(unit=>[unit,measureLabel(f,unit)]),item.unit,'Escolha a medida'))+'</div>'+
    '<div class="title-row"><span class="small" id="item-measure-'+i+'">'+measureText(item)+'</span><strong id="item-energy-'+i+'">'+(energy==null?'—':fmt(energy,1)+' kcal')+'</strong></div></div>';
}
function measureText(item) {
  const {food,unit,amount}=item;
  if(!food) return 'Escolha o alimento ou preparo.';
  if(unit && !food.units[unit]) return 'Medida indisponível. Escolha uma equivalência.';
  if(!unit) return 'Escolha a medida.';
  if(unit===food.basis || !amount) return foodBasis(food);
  return '≈ '+fmt(amount*food.units[unit],1)+' '+esc(food.basis);
}
function dietTotal() {
  const values=foodDraft.items.map(i=>energyFor(i.food,i.amount,i.unit));
  return values.some(n=>n!=null)?fmt(values.reduce((sum,n)=>sum+(n||0),0),1)+' kcal':'— kcal';
}
function updateDietTotals() {
  $('#diet-total').textContent=dietTotal();
  foodDraft.items.forEach((item,i)=>{
    const n=energyFor(item.food,item.amount,item.unit);
    $('#item-measure-'+i).textContent=measureText(item);
    $('#item-energy-'+i).textContent=n==null?'—':fmt(n,1)+' kcal';
  });
  const energies=foodDraft.items.map(i=>energyFor(i.food,i.amount,i.unit));
  $('#diet-per').textContent = foodDraft.kind==='recipe' && energies.length && energies.every(x=>x!=null) && +foodDraft.yield>0 ?
    fmt(energies.reduce((a,b)=>a+b,0)/foodDraft.yield,1)+' kcal por porção' : 'As calorias variam conforme os ingredientes e o preparo.';
}
function redrawDiet() {
  updateDialog(dietFields());
  updateDietTotals();
}
const defaultFoodsById=new Map(foods.map(food=>[food.id,food]));
function catalogById(id) {
  return defaultFoodsById.get(id)||db().products.find(f=>f.id===id)||db().recipes.find(f=>f.id===id);
}
function foodChoices(i,choices) {
  if(!choices.length) return '<p class="notice">Pesquise o nome do alimento para identificar este item.</p>';
  return select('food-pick-'+i,choices.map(f=>[f.id,f.name+' · '+foodBasis(f)]),'','Escolha uma opção');
}
function dietEditor(kind,id,drink) {
  const isRecipe=kind==='recipe';
  const collection=isRecipe?db().recipes:db().meals;
  const saved=collection.find(x=>x.id===id);
  foodDraft={kind,id:saved?.id||uid(),name:saved?.name||'',date:saved?.date||(page==='nutrition'?selectedDay:today()),yield:saved?.yield||'',query:'',description:'',items:(saved?.items||[]).map(({amount,unit,energy,...food})=>({food,amount,unit}))};
  if(drink) {
    foodDraft.quickDrink=true;
    foodDraft.name=drink.name;
    foodDraft.group='7';
    foodDraft.items.push(newDietItem(drink));
  }
  openDialog(isRecipe?(saved?'Editar receita':'Nova receita'):drink?'Registrar bebida':(saved?'Editar refeição':'Registrar refeição'),dietFields(),isRecipe?'Salvar receita':drink?'Salvar bebida':'Salvar refeição',()=>{
    dietValues();
    const d=foodDraft; const name=d.name.trim();
    if(!name||!d.items.length) return error('Informe o nome e adicione pelo menos um item.');
    const items=d.items.map(i=>{
      const energy=energyFor(i.food,i.amount,i.unit);
      if(energy==null) return null;
      const {id,name,kcal,basis,units,note} = i.food;
      return {id,name,kcal,basis,units,note,amount:+i.amount,unit:i.unit,energy};
    });
    if(items.some(i=>!i)) return error('Revise os alimentos, os preparos e as medidas pendentes.');
    const value=isRecipe?{id:d.id,name,yield:+d.yield,items,kcal:total(items)/d.yield*100,basis:'porção',units:{'porção':1}}:{id:d.id,name,date:d.date,items};
    const index=collection.findIndex(x=>x.id===d.id);
    if(index<0) collection.push(value); else collection[index]=value;
    if(!isRecipe) selectedDay=d.date;
    if(drink)foodTab='diary';
    done(isRecipe?'Receita salva.':drink?'Bebida registrada no diário.':'Refeição salva.');
  }, (node,event)=>{
    if(node.name==='food-search'||node.name==='food-group') {
      if(event.type==='change' && node.name==='food-search') return;
      if(node.name==='food-search') foodDraft.query=node.value;
      else foodDraft.group=node.value;
      foodDraft.limit=12;
      $('#food-results').innerHTML=foodSearchHtml(foodDraft.query);return;
    }
    if(node.name?.startsWith('refine-')) {
      if(event.type!=='input') return;
      const i=+node.name.split('-')[1], item=foodDraft.items[i];
      const matches=findFoods(node.value||item.label,catalog());
      item.refine=node.value;
      item.options=matches.map(food=>food.id);
      $('#choices-'+i).innerHTML=foodChoices(i,matches);return;
    }
    if(event.type==='change' && node.name?.startsWith('food-pick-') && node.value){
      dietValues();
      const i=+node.name.split('-').at(-1), item=foodDraft.items[i];
      item.food=catalog().find(f=>f.id===node.value);
      item.unit=resolveMeasure(item.food,item.unit||item.requested,item.amount);
      redrawDiet();return;
    }
    dietValues();updateDietTotals();
  });
  updateDietTotals();
}
function productEditor(id) {
  const old=db().products.find(p=>p.id===id);
  openDialog(old?'Editar produto':'Cadastrar produto',
    field('Nome do produto',input('name',old?.name,'required maxlength="70" placeholder="Ex.: Iogurte da marca…"'))+
    '<div class="fields">'+field('Valor energético (kcal)',numInput('kcal',old?.labelKcal??'',0,10000))+
    field('Quantidade do rótulo',numInput('quantity',old?.labelQty??'',0.01,10000))+
    field('Medida do rótulo',select('unit',[['g','Gramas (g)'],['ml','Mililitros (ml)'],['un','Unidades']],old?.basis||'g'))+'</div>'+
    field('Peso ou volume por unidade, se informado',input('equiv',old?.equiv??'','type="number" min="0.01" max="10000" step="any" placeholder="Ex.: 30 g por unidade"'))+
    (old?'<p class="small">As alterações valem para os próximos registros.</p>':''),'Salvar produto',form=>{
      const name=form.get('name').trim(), basis=form.get('unit'), labelQty=+form.get('quantity'), labelKcal=+form.get('kcal');
      if(!name) return error('Informe o nome do produto.');
      const equiv=basis==='un'?0:+form.get('equiv');
      const units={[basis]:1,...(equiv?{un:equiv}:{})};
      const value={id:old?.id||uid(),name,basis,labelQty,labelKcal,equiv,kcal:labelKcal/labelQty*100,units};
      if(old) db().products[db().products.indexOf(old)]=value; else db().products.push(value);
      done('Produto salvo.');
    },(node)=>{if(node.name==='unit') $('input[name=equiv]',dialog).disabled=node.value==='un';});
  $('input[name=equiv]',dialog).disabled=old?.basis==='un';
}
function nutritionPage() {
  const d=daily(selectedDay), database=db();
  const foodTabs = [['diary','Diário'],['drinks','Bebidas'],['weekly','Visão semanal'],['products','Produtos'],['recipes','Receitas']];
  const head=section('Alimentação','Registre suas refeições e acompanhe seu balanço.',btn('Nova refeição','meal-new',{symbol:'plus'}))+
    '<div class="tabs" aria-label="Seções de alimentação">'+foodTabs.map(([id,label])=>tab(label,'food-tab',id,foodTab)).join('')+'</div>';
  if(foodTab==='drinks')return head+drinksPanel();
  if(foodTab==='weekly') return head+weeklyPage();
  if(foodTab==='products'||foodTab==='recipes') {
    const recipe=foodTab==='recipes', list=recipe?database.recipes:database.products;
    return head+'<section class="card stack"><div class="title-row"><div><h2>'+(recipe?'Receitas caseiras':'Produtos embalados')+'</h2><p class="small">'+
      (recipe?'Calcule as calorias por porção e reutilize a receita.':'Cadastre os valores do rótulo para reutilizar o produto.')+'</p></div>'+
      btn(recipe?'Nova receita':'Novo produto',recipe?'recipe-edit':'product-edit',{symbol:'plus'})+'</div>'+
      (list.length?'<div class="list">'+list.map(f=>'<div class="list-entry"><div><h3>'+esc(f.name)+'</h3><p class="small">'+(recipe?fmt(f.yield,2)+' porções · ':'')+foodBasis(f)+'</p></div>'+
        btn('Editar',recipe?'recipe-edit':'product-edit',{id:f.id,type:'alt',symbol:'edit'})+'</div>').join('')+'</div>':empty(recipe?'Nenhuma receita cadastrada.':'Nenhum produto cadastrado.'))+'</section>';
  }
  return head+'<div class="grid"><section class="card stack"><div class="title-row"><div><h2>Refeições</h2><p class="small">'+(selectedDay===today()?'Hoje · ':'')+dateFmt(selectedDay)+'</p></div><div class="prev-next">'+ibtn('left','Dia anterior','day-prev')+ibtn('right','Dia seguinte','day-next')+'</div></div>'+
    field('Data do diário',dateInput('diary-date',selectedDay))+
    (d.meals.length?'<div class="list">'+d.meals.map(m=>'<div class="list-entry"><div><h3>'+esc(m.name)+'</h3><p class="small">'+fmt(total(m.items),1)+' kcal · '+m.items.length+' '+(m.items.length===1?'item':'itens')+'</p></div>'+
      btn('Editar refeição','meal-edit',{id:m.id,type:'soft',symbol:'edit'})+'</div>').join('')+'</div>':empty('Nenhuma refeição registrada para este dia.'))+
    '<label class="line small"><input type="checkbox" name="day-complete" '+(d.complete?'checked ':'')+(!d.meals.length?'disabled':'')+'> Registrei todas as refeições do dia</label></section>'+energyCard(d)+'</div>';
}
function weeklyPage() {
  const w=week(weekEnd), start=shift(weekEnd,-6), enough=w.adequate.length>=4;
  return '<div class="grid"><section class="card week"><div class="title-row"><div><h2>Saldo semanal</h2><p class="small">'+dateFmt(start)+' a '+dateFmt(weekEnd)+' · '+w.adequate.length+' de 7 dias com registros suficientes</p></div>'+
    '<div class="prev-next">'+ibtn('left','Semana anterior','week-prev')+ibtn('right','Semana seguinte','week-next')+'</div></div>'+chart(w)+
    '<div class="table-scroll" style="margin-top:12px"><table><thead><tr><th>Dia</th><th>Ingestão</th><th>Gasto</th><th>Saldo</th></tr></thead><tbody>'+
    w.days.map(d=>'<tr><td>'+dateFmt(d.day)+'</td><td>'+(d.intake==null?'—':fmt(d.intake))+'</td><td>'+(d.expense==null?'—':fmt(d.expense))+'</td><td>'+(d.complete?signed(d.balance):d.intake==null?'—':'Parcial')+'</td></tr>').join('')+
    '</tbody></table></div><p class="small" style="margin-top:9px">Valores em kcal. Um dia entra no saldo semanal quando tem gasto estimado e o diário foi marcado como completo.</p></section>'+
    '<section class="card stack"><div class="line">'+tile('chart')+'<div><h2>Saldo acumulado</h2><p class="small">Dias com registros suficientes</p></div></div>'+
    '<p class="number">'+(w.adequate.length?signed(w.sum):'—')+' <small>kcal</small></p>'+
    '<div class="balance-strip"><div><h3>Variação teórica de gordura</h3><p class="small">Estimativa estática do período registrado</p></div><strong>'+
    (enough?(w.sum>0?'+':w.sum<0?'−':'')+fmt(Math.abs(w.sum)/7700,2)+' kg':'—')+'</strong></div>'+
    '<p class="small">'+(enough?'A estimativa divide o saldo dos dias completos por 7.700 kcal/kg. Mudanças no metabolismo e na composição corporal afetam o resultado real. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10661987/" target="_blank" rel="noopener">Entenda os limites da estimativa</a>':'A projeção fica disponível a partir de quatro dias completos com gasto estimado.')+'</p></section></div>';
}

const activityOptions = [['1.2','Sedentário (1,20)'],['1.375','Leve (1,375)'],['1.55','Moderado (1,55)'],['1.725','Intenso (1,725)'],['1.9','Muito intenso (1,90)']];
const gearOptions = [...new Set(exercises.map(e=>e.gear))];
function profilePage() {
  const d=db(), p=d.profile;
  const performed=[...new Set(d.sessions.flatMap(s=>s.items.filter(i=>i.logs.length).map(i=>i.exercise)))];
  const selected=performed.includes(evolution)?evolution:performed[0];
  const logs=d.sessions.filter(s=>s.items.some(i=>i.exercise===selected && i.logs.length)).map(s=>({
    date:s.date, name:s.name, load:Math.max(...s.items.filter(i=>i.exercise===selected).flatMap(i=>i.logs.map(log=>log.load)))
  }));
  return section('Perfil','Suas preferências, histórico de treino e evolução.')+installHint(true)+
    '<div class="grid"><div class="stack"><section class="card stack"><div class="line">'+tile('user')+'<div><h2>Meu perfil</h2><p class="small">Dados opcionais</p></div></div>'+
    '<form class="stack" id="profile-form"><div class="fields">'+field('Nome',input('name',p.name,'maxlength="60" autocomplete="given-name" placeholder="Como quer ser chamado?"'))+
    field('Identificação',select('identity',['Homem','Mulher'],p.identity,'Prefiro não informar'))+
    field('Objetivo',select('goal',['Ganhar força','Ganhar massa muscular','Melhorar condicionamento','Manter peso','Reduzir peso','Perder gordura abdominal'],p.goal,'Selecione'))+
    field('Experiência',select('experience',['Iniciante','Intermediário','Avançado'],p.experience,'Selecione'))+
    field('Disponibilidade semanal',frequencyInput(p.frequency))+'</div>'+
    '<fieldset style="border:1px solid var(--line);border-radius:10px"><legend class="small">Equipamentos</legend><div class="row">'+gearOptions.map(g=>'<label class="line small"><input type="checkbox" name="gear" value="'+esc(g)+'" '+(p.gear.includes(g)?'checked':'')+'>'+g+'</label>').join('')+'</div></fieldset>'+
    '<label class="line"><input type="checkbox" name="estimate" '+(p.estimate?'checked':'')+'> Estimar gasto energético</label>'+
    '<div class="stack" id="estimate-fields" '+(!p.estimate?'hidden':'')+'><p class="small">Use os dados para estimar o gasto de repouso de adultos de 19 a 78 anos e aplicar o fator de atividade diária.</p><div class="fields">'+
    field('Referência para a equação',select('equation',[['m','Masculina (+5)'],['f','Feminina (−161)']],p.equation,'Escolha a referência'))+
    field('Idade (anos)',numInput('age',p.age,19,78,1))+field('Altura (cm)',numInput('height',p.height,100,250))+field('Peso (kg)',numInput('weight',p.weight,25,500))+
    field('Atividade diária',select('activity',activityOptions,p.activity,'Selecione'))+'</div>'+
    '<label class="line"><input type="checkbox" name="track" '+(p.track!==false?'checked':'')+'> Somar treinos e atividades registrados ao gasto do dia</label>'+
    '<p class="small">Ligado, o gasto do dia usa o fator sedentário (1,2) e soma o que você registrar. O fator de atividade continua definindo a meta fixa. Desligado, o fator de atividade já cobre os exercícios.</p>'+
    '<h3>Meta de peso</h3><p class="small">Opcional. Informe o peso que quer alcançar e em quantas semanas para calcular a meta diária de calorias.</p><div class="fields">'+
    field('Peso desejado (kg)',input('target',p.target,'type="number" inputmode="decimal" min="25" max="500" step="any"'))+
    field('Prazo (semanas)',input('weeks',p.weeks,'type="number" inputmode="numeric" min="1" max="104" step="1"'))+
    field('Tipo de meta',select('goalMode',[['fixa','Fixa (recomendada)'],['flex','Flexível (+50% do exercício)']],p.goalMode||'fixa'))+'</div>'+
    '<p class="small">Fixa: o mesmo número todos os dias, e o exercício vira déficit extra. Flexível: parte do gasto sedentário e sobe com metade do que você registrar no dia. A flexível exige somar treinos e atividades ao gasto.</p>'+
    (p.estimate?goalSummary(calorieGoal(p)):'')+
    '<p class="small">Mifflin–St Jeor × fator de atividade. A atividade física já faz parte do gasto total. <a href="'+MIFFLIN+'" target="_blank" rel="noopener">Referência da equação</a></p></div>'+
    '<p class="error" id="profile-error" aria-live="polite"></p><div><button type="submit" class="btn">'+icon('check')+'Salvar perfil</button></div></form></section>'+
    '<section class="card stack"><div class="title-row"><div class="line">'+tile('scale','cream')+'<div><h2>Registro de peso</h2><p class="small">Acompanhamento opcional</p></div></div>'+btn('Registrar','weight',{symbol:'plus',type:'soft'})+'</div>'+
    (d.weights.length?'<div class="list">'+[...d.weights].sort((a,b)=>b.date.localeCompare(a.date)).map(w=>'<div class="list-entry"><strong>'+fmt(w.weight,2)+' kg</strong><span class="small">'+dateFmt(w.date,{day:'2-digit',month:'2-digit',year:'numeric'})+'</span></div>').join('')+'</div>':empty('Nenhum peso registrado.'))+'</section></div>'+
    '<div class="stack" id="progress-section"><section class="card stack"><div class="line">'+tile('chart')+'<div><h2>Evolução de cargas</h2><p class="small">Maior carga registrada por sessão</p></div></div>'+
    (logs.length?'<div class="history-select">'+field('Exercício',select('evolution',performed.map(id=>[id,exerciseBy(id).name]),selected))+'</div><div class="list">'+
      logs.reverse().map(log=>'<div class="list-entry"><div><strong>'+fmt(log.load,2)+' kg</strong><p class="small">'+esc(log.name)+'</p></div><span class="small">'+dateFmt(log.date)+'</span></div>').join('')+'</div>':empty('Conclua uma sessão para acompanhar suas cargas.'))+'</section>'+
    '<section class="card stack"><h2>Histórico de treinos</h2>'+(d.sessions.length?'<div class="list">'+[...d.sessions].reverse().map(s=>'<div class="list-entry"><div><h3>'+esc(s.name)+'</h3><p class="small">'+dateFmt(s.date,{day:'2-digit',month:'2-digit',year:'numeric'})+' · '+s.items.reduce((sum,item)=>sum+item.logs.length,0)+' séries registradas · '+kcalText(fitness.sessionKcal(s,bodyWeight().kg))+'</p></div>'+
      btn('Ver sessão','session-details',{id:s.id,type:'soft',symbol:'right'})+'</div>').join('')+'</div>':empty('Nenhum treino concluído por aqui.'))+'</section></div></div>';
}
function toggleEstimate(form) {
  const enabled=form.elements.estimate.checked;
  const box=$('#estimate-fields',form);
  box.hidden=!enabled;
  $$('input,select',box).forEach(node=>node.disabled=!enabled);
}
function profileSave(form) {
  const values=new FormData(form), p={...db().profile};
  ['name','identity','goal','experience','frequency','equation','age','height','weight','activity','target','weeks','goalMode'].forEach(field=>{
    if(values.has(field)) p[field]=values.get(field).trim();
  });
  p.gear=values.getAll('gear');p.estimate=values.has('estimate');
  if(p.estimate) p.track=values.has('track');
  const kcal=estimate(p);
  if(p.estimate && kcal==null) {$('#profile-error').textContent='Preencha a referência, a idade, a altura, o peso e a atividade diária.';return;}
  if(p.estimate && !!p.target!==!!p.weeks) {$('#profile-error').textContent='Para a meta de peso, informe o peso desejado e o prazo.';return;}
  const latest=db().estimates.filter(item=>item.date<=today()).sort((x,y)=>y.date.localeCompare(x.date))[0]?.kcal ?? null;
  const previous=db().estimates.find(item=>item.date===today());
  if(kcal!==latest || (kcal!=null && !previous?.base)) {
    db().estimates=db().estimates.filter(item=>item.date!==today());
    db().estimates.push({date:today(),kcal,...(kcal!=null?{base:Math.round(kcal*1.2/p.activity)}:{})});
  }
  if(p.goal!==db().profile.goal) planGoals=null;
  db().profile=p;
  save();render();toast('Perfil salvo.');
}
function weightEditor() {
  openDialog('Registrar peso',field('Data',dateInput('date',today()))+field('Peso (kg)',numInput('weight','',25,500)),'Salvar peso',values=>{
    const date=values.get('date'), weight=+values.get('weight');
    db().weights=db().weights.filter(w=>w.date!==date);
    db().weights.push({date,weight});
    done('Peso registrado.');
  });
}
function showSession(id) {
  const s=db().sessions.find(x=>x.id===id);
  if(!s) return;
  const kg=bodyWeight().kg;
  openDialog(s.name,'<p class="small">'+dateFmt(s.date,{day:'2-digit',month:'2-digit',year:'numeric'})+' · '+kcalText(fitness.sessionKcal(s,kg))+' em musculação</p>'+
    s.items.filter(i=>i.logs.length).map(i=>'<div class="edit-item"><div class="title-row"><h3>'+exerciseBy(i.exercise).name+'</h3><span class="small">'+kcalText(fitness.itemKcal(i,kg,i.logs.length))+'</span></div><ul style="margin:0;padding-left:20px">'+
    i.logs.map((log,n)=>'<li class="small">Série '+(n+1)+' · '+log.reps+' rep · '+fmt(log.load,2)+' kg</li>').join('')+'</ul></div>').join(''));
}

const handlers = {
  today:()=>go('today'),
  training:()=>go('training'),
  nutrition:()=>go('nutrition'),
  profile:()=>go('profile'),
  mode:()=>openDialog('Espaço de dados','<p>Os dados ficam salvos neste navegador. A demonstração tem rotinas, sessões e refeições fictícias, separadas dos seus dados pessoais.</p>',
    state.mode==='demo'?'Usar meus dados':'Abrir demonstração',()=>{
      state.mode=state.mode==='demo'?'personal':'demo';
      selectedDay=weekEnd=today();foodTab='diary';trainingTab='routines';planGoals=null;evolution='';
      dialog.close();save();go('today');
    }),
  close:()=>dialog.close(),
  library:()=>{trainingTab='library';go('training');},
  progress:()=>{go('profile');$('#progress-section').scrollIntoView({block:'start'});},
  weekly:()=>{foodTab='weekly';weekEnd=today();go('nutrition');},
  'routine-cardio':id=>{
    const cardio=db().routines.find(r=>r.id===id)?.cardio;
    if(cardio)activityEditor(today(),cardio);
  },
  'training-tab':id=>{trainingTab=id;render();},
  'food-tab':id=>{foodTab=id;render();},
  'routine-new':()=>editRoutine('','new'),
  'routine-edit':id=>editRoutine(id,'edit'),
  'routine-copy':id=>editRoutine(id,'copy'),
  'routine-template':id=>editRoutine(id,'template'),
  'routine-plan':id=>{db().plan=id;save();render();toast('Treino planejado para Hoje.');},
  'routine-add':()=>{
    const id=$('[name=exercise]',dialog).value;
    if(!id) return error('Escolha um exercício da lista.');
    keepRoutine();routineDraft.items.push({exercise:id,sets:3,reps:10,load:0,rest:60});
    updateDialog(routineFields());
    revealInDialog($('.edit-item:last-of-type',dialog));
  },
  'routine-remove':id=>{keepRoutine();routineDraft.items.splice(+id,1);updateDialog(routineFields());},
  'exercise-info':previewExercise,
  'exercise-clear':()=>{group='';gear='';exerciseQuery='';render();},
  'routine-from-exercise':id=>editRoutine('','new',id),
  start:startSession,
  resume:()=>go('workout'),
  'exercise-prev':()=>moveExercise(-1),
  'exercise-next':()=>moveExercise(1),
  finish:finishSession,
  rest:()=>{
    const s=db().active;
    s.restUntil=Date.now()+s.items[s.index].rest*1000;
    save();currentRest();
  },
  'drink-filter':id=>{
    drinkView.category=id;drinkView.limit=12;
    $$('[data-action="drink-filter"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));
    $('#drink-results').innerHTML=drinkResults();
  },
  'drink-more':()=>{
    drinkView.limit+=12;$('#drink-results').innerHTML=drinkResults();
  },
  'drink-add':id=>dietEditor('meal',null,catalogById(id)),
  'meal-new':()=>dietEditor('meal'),
  'more-foods':()=>{
    foodDraft.limit=(foodDraft.limit||12)+24;
    $('#food-results').innerHTML=foodSearchHtml(foodDraft.query);
  },
  'meal-edit':id=>dietEditor('meal',id),
  'recipe-edit':id=>dietEditor('recipe',id),
  'product-edit':productEditor,
  'food-add':id=>{
    dietValues();
    const f=catalog().find(item=>item.id===id);
    if(!f) return;
    foodDraft.items.push(newDietItem(f));
    redrawDiet();
    revealInDialog($('#diet-total'));
  },
  'food-remove':id=>{dietValues();foodDraft.items.splice(+id,1);redrawDiet();},
  parse:()=>{
    dietValues();
    const items=parseFoods(foodDraft.description);
    if(!items.length) return error('Descreva a refeição para identificar os alimentos.');
    foodDraft.items.push(...items);foodDraft.parsed=true;foodDraft.description='';
    redrawDiet();
  },
  'day-prev':()=>{selectedDay=shift(selectedDay,-1);render();},
  'day-next':()=>{if(selectedDay<today()){selectedDay=shift(selectedDay,1);render();}},
  'week-prev':()=>{weekEnd=shift(weekEnd,-7);render();},
  'week-next':()=>{if(weekEnd<today()){weekEnd=shift(weekEnd,7);if(weekEnd>today())weekEnd=today();render();}},
  weight:weightEditor,
  'session-details':showSession,
  'plan-goal':id=>{
    const list=currentGoals().filter(goal=>goal!==id);
    planGoals=list.length<currentGoals().length?list:[...list,id].slice(-2);
    render();
  },
  'plan-use':usePlan,
  'plan-frequency':frequencyEditor,
  'activity-new':activityEditor,
  'install-hint-close':()=>{try{localStorage.setItem('pulso-install-hint','1');}catch{} render();},
  'activity-remove':id=>{db().activities=activityList().filter(a=>a.id!==id);save();render();toast('Atividade removida.');},
};
function moveExercise(offset) {
  const s=db().active;
  s.index=Math.min(s.items.length-1,Math.max(0,s.index+offset));
  save();go('workout');
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');
  if(button && !button.disabled) handlers[button.dataset.action]?.(button.dataset.id);
});
document.addEventListener('change',event=>{
  const node=event.target;
  if(dialog.contains(node)) return modalInput?.(node,event);
  if(node.name==='filter-group'){group=node.value;refreshExercises();}
  if(node.name==='filter-gear'){gear=node.value;refreshExercises();}
  if(node.name==='diary-date'&&node.value&&node.value<=today()){selectedDay=node.value;render();}
  if(node.name==='day-complete'){db().complete[selectedDay]=node.checked;save();render();}
  if(node.name==='evolution'){evolution=node.value;render();}
  if(node.name==='estimate') toggleEstimate(node.form);
});
document.addEventListener('input',event=>{
  const node=event.target;
  if(node.name==='drink-search'){
    drinkView.query=node.value;drinkView.limit=12;
    $('#drink-results').innerHTML=drinkResults();return;
  }
  if(node.name==='exercise-search') {exerciseQuery=node.value;refreshExercises();return;}
  if(node.name==='routine-search') {
    const matches=searchExercises(node.value);
    const placeholder=matches.length===0?'Nenhum resultado':'Escolha um exercício';
    $('[name=exercise]',dialog).outerHTML=select('exercise',matches.map(e=>[e.id,e.name+' · '+e.gear]),matches.length===1?matches[0].id:'',placeholder);
    return;
  }
  if(dialog.contains(node)) return modalInput?.(node,event);
  if(db().active && (node.name==='work-load'||node.name==='work-reps') && node.value!=='' && node.validity.valid) {
    const item=db().active.items[db().active.index];
    item[node.name==='work-load'?'currentLoad':'currentReps']=+node.value;
    save();
  }
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  if(form.id==='modal-form') modalAction?.(new FormData(form));
  if(form.id==='profile-form') profileSave(form);
  if(form.id==='set-form'){
    const s=db().active,item=s.items[s.index], values=new FormData(form);
    if(item.logs.length>=item.sets) return;
    item.currentLoad=+values.get('work-load');item.currentReps=+values.get('work-reps');
    item.logs.push({load:item.currentLoad,reps:item.currentReps});
    save();render();toast('Série registrada.');
  }
});
dialog.addEventListener('close',()=>{stopPreview?.();modalAction=null;modalInput=null;});
if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')) {
  navigator.serviceWorker.register('/sw.js').catch(error=>console.warn('Pulso: modo offline indisponível',error));
}
render();
