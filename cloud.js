'use strict';

const cloud = { user:null, base:null, version:0, busy:false, dirty:false, conflict:null, status:'Conectando à conta…', timer:null };
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const cloudKey = () => 'pulso-cloud-'+cloud.user.id;
function cloudCache() {
  if (!cloud.user) return;
  try {
    localStorage.setItem(cloudKey(),JSON.stringify({data:state.personal,base:cloud.base,version:cloud.version,dirty:cloud.dirty}));
    localStorage.setItem('pulso-cloud-used','1');
  } catch { cloud.status='Sem espaço no navegador. Mantenha esta aba aberta até sincronizar.'; }
}
function cloudPaint() {
  if(cloud.local) return;
  let banner=$('#cloud-status');
  if (!banner) {
    banner=document.createElement('div'); banner.id='cloud-status'; banner.className='cloud-banner shell';
    $('#header').after(banner);
  }
  banner.innerHTML='<span role="status" aria-live="polite">'+esc(cloud.status)+'</span>'+
    '<button type="button" class="btn link" id="cloud-account">'+(cloud.user?'Minha conta':'Entrar')+'</button>';
  $('#cloud-account').onclick=cloudAccount;
  if (cloud.user && state.mode==='personal') $('#footer').innerHTML=icon('lock')+'Registros privados vinculados à sua conta. '+esc(cloud.status);
}
function cloudChanged() {
  if (!cloud.user || state.mode!=='personal') return;
  cloud.dirty=true; cloud.status='Alterações aguardando sincronização…'; cloudCache();cloudPaint();
  clearTimeout(cloud.timer);cloud.timer=setTimeout(cloudSync,400);
}
function mergeRecords(base,local,remote) {
  const conflicts=[];
  function mergeValue(before,left,right,path) {
    if (same(left,right)) return left;
    if (same(left,before)) return right;
    if (same(right,before)) return left;
    conflicts.push(path); return left;
  }
  const merged={};
  for (const field of ['profile','plan','active']) merged[field]=mergeValue(base[field],local[field],remote[field],field);
  for (const field of ['routines','sessions','meals','products','recipes','weights','estimates','activities']) {
    const itemKey=item=>item.id||item.date;
    const maps=[base,local,remote].map(data=>new Map((data[field]||[]).map(item=>[itemKey(item),item])));
    const ids=new Set(maps.flatMap(map=>[...map.keys()]));
    merged[field]=[...ids].map(id=>mergeValue(maps[0].get(id),maps[1].get(id),maps[2].get(id),field+'/'+id)).filter(Boolean);
  }
  merged.complete={};
  for(const date of new Set([...Object.keys(base.complete),...Object.keys(local.complete),...Object.keys(remote.complete)])) {
    const value=mergeValue(base.complete[date],local.complete[date],remote.complete[date],'complete/'+date);
    if(value!==undefined) merged.complete[date]=value;
  }
  return {merged,conflicts};
}
async function cloudRequest(method='GET',body) {
  const response=await fetch('/api/state',{method,cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  if (response.status===401) throw new Error('Entre novamente para sincronizar. As alterações estão guardadas neste aparelho.');
  if (response.status===409) return null;
  const result=await response.json();
  if(!response.ok) throw new Error(result.error||'Falha ao sincronizar.');
  return result;
}
function cloudPersist() {
  cloudCache();
  try {localStorage.setItem(key,JSON.stringify(state));} catch {}
  if (!dialog.open && !$('#profile-form') && !$('#set-form')) render();
  cloudPaint();
}
// De volta à rede depois de abrir sem internet: confirma que a sessão é da mesma conta antes de enviar.
async function cloudRecheck() {
  let response;
  try {response=await fetch('/api/account',{cache:'no-store'});} catch {return;}
  const user=response.ok?await response.json().catch(()=>null):null;
  if(user?.id===cloud.user.id) {cloud.offline=false;cloud.status='Sincronizando…';cloudPaint();return cloudSync();}
  try{localStorage.removeItem(lastUserKey);}catch{}
  location.reload();
}
async function cloudSync() {
  if (cloud.offline) return cloudRecheck();
  if (!cloud.user || cloud.busy || cloud.conflict) return;
  if (!cloud.dirty && (dialog.open || $('#profile-form') || $('#set-form'))) return;
  cloud.busy=true;
  try {
    for(let attempt=0;attempt<5;attempt++) {
      const remote=await cloudRequest();
      if(remote.version!==cloud.version) {
        const result=mergeRecords(cloud.base||fresh(),state.personal,remote.data||fresh());
        if(result.conflicts.length) {
          cloud.conflict={...result,remote};cloud.status='Há alterações do mesmo registro em dois aparelhos.';
          cloudCache();cloudPaint();return;
        }
        state.personal=result.merged;cloud.base=clone(remote.data||fresh());cloud.version=remote.version;
        cloud.dirty=!same(state.personal,cloud.base);cloudPersist();
      }
      if (!cloud.dirty) break;
      const sent=clone(state.personal);
      const result=await cloudRequest('PUT',{version:cloud.version,data:sent});
      if(!result) continue;
      cloud.base=sent;cloud.version=result.version;cloud.dirty=!same(state.personal,sent);cloudCache();
      if(!cloud.dirty) break;
    }
    cloud.status=cloud.dirty?'Alterações aguardando sincronização…':'Sincronizado com sua conta';
  } catch(error) {
    cloud.status=navigator.onLine?error.message:'Sem conexão. As alterações serão enviadas quando a conexão voltar.';
  } finally {cloud.busy=false;cloudCache();cloudPaint();}
}
function cloudAccount() {
  if (!cloud.user) { location.href='/signin-with-chatgpt?return_to=/';return; }
  if (cloud.conflict) {
    openDialog('Revisar alterações simultâneas','<p>O mesmo registro foi alterado neste aparelho e em outro. Escolha qual versão manter para os registros em conflito. As alterações em registros diferentes serão combinadas.</p>'+ 
      field('Versão dos registros em conflito',select('conflict-choice',[['local','Manter as alterações deste aparelho'],['remote','Manter as alterações do outro aparelho']])),'Aplicar escolha',values=>{
        const {remote}=cloud.conflict;
        const merged=values.get('conflict-choice')==='local'?cloud.conflict.merged:mergeRecords(cloud.base,remote.data,state.personal).merged;
        state.personal=merged;cloud.base=clone(remote.data);cloud.version=remote.version;cloud.dirty=!same(merged,cloud.base);cloud.conflict=null;
        dialog.close();cloudPersist();render();cloudSync();
      });return;
  }
  openDialog('Minha conta','<p>'+esc(cloud.user.email)+'</p><p class="small">'+esc(cloud.status)+'</p><p>Use esta mesma conta ChatGPT no celular e no computador para acessar seus registros.</p>'+
    '<div class="actions"><button class="btn alt" type="button" id="sync-now">Sincronizar agora</button><a class="btn alt" id="sign-out" href="/signout-with-chatgpt?return_to=/" target="_top">Sair da conta</a></div>');
  $('#sync-now').onclick=()=>{dialog.close();cloudSync();};
  $('#sign-out').onclick=()=>{try{localStorage.removeItem(lastUserKey);}catch{}};
}
// Última conta que entrou neste aparelho: sem internet, o app abre com os registros guardados dela.
const lastUserKey='pulso-last-user';
function openOffline() {
  let last;
  try {last=JSON.parse(localStorage.getItem(lastUserKey));} catch {}
  if(!last?.id) return false;
  cloud.user=last;cloud.offline=true;
  let cached;
  try {cached=JSON.parse(localStorage.getItem(cloudKey()));} catch {}
  state.personal=cached?.data||fresh();cloud.base=cached?.base||fresh();cloud.version=cached?.version||0;cloud.dirty=!!cached?.dirty;
  state.mode='personal';cloud.status='Sem conexão. As alterações serão enviadas quando a conexão voltar.';
  $('#main').inert=false;render();cloudPaint();
  return true;
}
async function cloudBoot() {
  const localBefore=clone(state.personal);
  const previousCloud=localStorage.getItem('pulso-cloud-used');
  if (location.protocol==='file:') return;
  $('#main').inert=true;cloudPaint();
  try {
    let response;
    try {response=await fetch('/api/account',{cache:'no-store'});}
    catch(error) {if(openOffline()) return; throw error;}
    if(response.status===404 && ['localhost','127.0.0.1'].includes(location.hostname)) {
      cloud.local=true;
      $('#main').inert=false;
      $('#cloud-status').remove();
      return;
    }
    if(!response.ok) throw new Error('Entre na sua conta para acessar seus registros.');
    cloud.user=await response.json();
    try {localStorage.setItem(lastUserKey,JSON.stringify({id:cloud.user.id,email:cloud.user.email}));} catch {}
    let cached;
    try {cached=JSON.parse(localStorage.getItem(cloudKey()));}catch{}
    state.personal=cached?.data||fresh();cloud.base=cached?.base||fresh();cloud.version=cached?.version||0;cloud.dirty=!!cached?.dirty;
    state.mode='personal';
    $('#main').inert=false;render();
    await cloudSync();
    if(!cached&&!previousCloud&&(localBefore.routines.length||localBefore.meals.length||localBefore.sessions.length)) {
      openDialog('Importar registros locais?','<p>Há registros pessoais anteriores neste navegador. Você pode importá-los para esta conta.</p>','Importar registros',()=>{
        const result=mergeRecords(fresh(),localBefore,state.personal);
        if(result.conflicts.length) {error('A conta já tem dados nos mesmos registros. Conclua a importação usando uma conta vazia.');return;}
        state.personal=result.merged;dialog.close();cloudChanged();render();
      });
    }
  } catch(error) {
    state.personal=fresh();state.mode='personal';cloud.status=navigator.onLine?error.message:'Sem conexão. Conecte-se para entrar na sua conta.';render();cloudPaint();
  } finally {
    if(cloud.user) $('#main').inert=false;
  }
}
window.addEventListener('online',cloudSync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudSync();});
setInterval(()=>{if(!document.hidden)cloudSync();},15000);
cloudBoot();
