import { cloud, deviceStorage, AccountStore } from './cloud.js?v=20261211-areas1';
import {signInArea,requireArea,AREA_NAMES} from './access.js?v=20261211-areas1';
import { routineDayKey, completeOnDay, checklistItemsForDay, isRoutineItem, routineOccursOnDay, profileRoutineItemsForMonth, isOverdue, overdueItems, calendarItemsForDay } from './routine.js?v=20261209-agenda1';
'use strict';
const $ = (s, root = document) => root.querySelector(s);
const icons = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-12 4h.01M12 15h.01M16 15h.01"/>',
  check:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15Z"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  backup:'<path d="M4 7h16v14H4zM2 3h20v4H2zM9 12h6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  content:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>',
  link:'<path d="m10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>',
  external:'<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  video:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  photo:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
  idea:'<path d="M9 18h6m-6 3h6M8 15a7 7 0 1 1 8 0l-1 3H9Z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.content}</svg>`;
const profiles = [
  {id:'ig-smw',name:'SMW',initial:'SM',network:'Instagram'},
  {id:'ig-thiago',name:'Thiago Oficial',initial:'TO',network:'Instagram'},
  {id:'ig-aline',name:'Aline Oficial',initial:'AO',network:'Instagram'},
  {id:'ig-sovida',name:'Sovida',initial:'SO',network:'Instagram'},
  {id:'ig-thiago-reserva',name:'Thiago Reserva',initial:'TR',network:'Instagram'},
  {id:'ig-aline-reserva',name:'Aline Reserva',initial:'AR',network:'Instagram'},
  {id:'tt-sovida',name:'Sovida (loja)',initial:'SO',network:'TikTok'},
  {id:'tt-smw',name:'SMW',initial:'SM',network:'TikTok'}
];
const sectionInfo = {
  calendar:{label:'Cronograma',title:'Cronograma do mês',single:'conteúdo',icon:'calendar',empty:'Organize as publicações do mês.',desc:'Escolha um dia do calendário para planejar o primeiro conteúdo.'},
  copies:{label:'Copies',title:'Copies prontas',single:'copy',icon:'content',empty:'Suas próximas gravações começam aqui.',desc:'Salve a copy e marque X para gravar ou ✓ quando já estiver gravada.'},
  videos:{label:'Vídeos',title:'Vídeos prontos',single:'vídeo',icon:'video',empty:'Vídeos prontos para publicar.',desc:'Anexe o arquivo original ou um link para baixar em qualidade.'},
  photos:{label:'Fotos',title:'Fotos do mês',single:'foto',icon:'photo',empty:'As fotos do mês em um só lugar.',desc:'Anexe uma foto ou adicione o link da sua pasta de imagens.'},
  ideas:{label:'Ideias',title:'Ideias do mês',single:'ideia',icon:'idea',empty:'Guarde uma ideia para o próximo conteúdo.',desc:'Registre o assunto e o link da referência para consultar depois.'},
  goals:{label:'Metas',title:'Metas do mês',single:'meta',icon:'target',empty:'O que este perfil quer alcançar?',desc:'Defina uma meta e atualize o progresso durante o mês.'},
  scheduled:{label:'Programados',title:'Conteúdos programados',single:'conteúdo',icon:'calendar',empty:'Acompanhe o que já está programado.',desc:'Cadastre o conteúdo com a data e o horário da publicação.'},
  checklist:{title:'Checklist diário',single:'tarefa',icon:'check',empty:'Sua rotina começa com uma tarefa.',desc:'Crie o checklist de hoje ou uma tarefa que se repete diariamente.'},
  notices:{title:'Avisos para o próximo dia',single:'aviso',icon:'bell',empty:'Tudo em dia por aqui.',desc:'Registre um lembrete para amanhã ou para outra data.'},
  tasks:{title:'Tarefas do mês',single:'tarefa',icon:'check',empty:'Dê um lugar às tarefas do mês.',desc:'Organize as demandas que precisam acontecer além das publicações.'},
  drives:{title:'Drives da equipe',single:'Drive',icon:'link',empty:'Seus links de Drive ficam aqui.',desc:'Adicione um nome e uma descrição para identificar cada pasta ou arquivo.'}
};
const STORAGE_KEY = 'smw-social-v1';
const account = new AccountStore();
let authenticated=false, refreshing=false, syncTimer=null, signingIn=false;
let state = {version:1,items:[]}, legacyState=null, storageBroken = false;
try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (saved) { if (!validState(saved)) throw Error('Dados inválidos'); legacyState = saved; } }
catch { storageBroken = true; }
let selectedMonth = today().slice(0,7), renderedDay=today(), route = {}, searchTerm = '', statusFilter = '', editorContext = null, deletingId = null, focusOverdueRequested=location.hash==='#tasks/atrasadas', dayAgendaDate=null;
const mediaUrls = new Map();
let mediaDB;
const dbReady = new Promise((resolve,reject)=>{const request=indexedDB.open('smw-media',1);request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onsuccess=()=>{mediaDB=request.result;resolve(mediaDB)};request.onerror=()=>reject(request.error)});
dbReady.catch(()=>{});
function mediaOp(mode, action) { return dbReady.then(db=>new Promise((resolve,reject)=>{const tx=db.transaction('files',mode);const req=action(tx.objectStore('files'));let result;req.onsuccess=()=>{result=req.result};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error || Error('Falha no armazenamento'));})); }
const getLegacyFile=id=>mediaOp('readonly',s=>s.get(id));
const saveFile=(id,file)=>account.saveFile(id,file);
const getFile=id=>account.getFile(id);
const deleteFile=id=>account.deleteFile(id);
function today(offset=0) { return routineDayKey(new Date(),offset); }
function escapeHTML(v='') { return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const e=escapeHTML;
function validState(s) { return s?.version===1 && Array.isArray(s.items) && s.items.every(i=>i && typeof i.id==='string' && typeof i.title==='string' && sectionInfo[i.kind] && typeof i.month==='string' && /^\d{4}-\d{2}$/.test(i.month) && (!i.profile || profiles.some(p=>p.id===i.profile)) && (!i.file || (typeof i.file.id==='string' && typeof i.file.name==='string' && typeof i.file.type==='string')) && (!i.completedDates || (Array.isArray(i.completedDates)&&i.completedDates.every(d=>typeof d==='string'))) && (!i.url || validURL(i.url)) && (i.kind!=='drives'||validURL(i.url))) && new Set(s.items.map(i=>i.id)).size===s.items.length; }
function validURL(url) { try { return ['https:','http:'].includes(new URL(url).protocol); } catch { return false; } }
async function commit(next) {
  if(!authenticated)throw Error('Entre na conta antes de salvar.');
  if(!validState(next))throw Error('O planejamento contém um item inválido.');
  setSyncStatus('Salvando na conta…','pending');
  try { state=await account.write(state,next);setSyncStatus('Salvo na conta','saved'); }
  catch(error){setSyncStatus('Alteração não salva','error');throw error;}
}
async function updateItems(items) { await commit({...state,items}); }
function formatDate(s,options={day:'2-digit',month:'short'}) { return s ? new Date(`${s}T12:00:00`).toLocaleDateString('pt-BR',options) : 'Sem data'; }
function monthName(month=selectedMonth) { return new Date(`${month}-01T12:00:00`).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}); }
function toast(message) { const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),4000); }
function isComplete(item) { return completeOnDay(item,today()); }
function monthlyItems(kind,profile=route.profile?.id) { return state.items.filter(i=>(i.kind===kind||(kind==='scheduled'&&i.kind==='calendar'&&['scheduled','done'].includes(i.status)))&&i.profile===(profile||null)&&i.month===selectedMonth); }
function dailyItems() { return checklistItemsForDay(state.items,today()); }
function noticeItems() { return state.items.filter(i=>i.kind==='notices'&&i.date===today(1)); }
function monthPicker() { return `<input class="month-picker" type="month" id="month-picker" value="${e(selectedMonth)}" aria-label="Mês de planejamento">`; }
function addButton(kind=route.section||'tasks',label) { return `<button class="button" data-add="${kind}">${icon('plus')}${label||'Adicionar '+sectionInfo[kind].single}</button>`; }
function emptyState(kind, action=true) {const s=sectionInfo[kind];return `<div class="empty"><div class="empty-icon">${icon(s.icon)}</div><h3>${s.empty}</h3><p>${s.desc}</p>${action?addButton(kind):''}</div>`;}
function routeFromHash() { const parts=location.hash.slice(1).split('/');const p=profiles.find(p=>p.id===parts[0]);const allowed=p?.network==='TikTok'?['calendar','scheduled','goals']:['calendar','copies','videos','photos','ideas','goals','scheduled'];return p?{page:'profile',profile:p,section:allowed.includes(parts[1])?parts[1]:'calendar'}:{page:['checklist','notices','tasks','backup'].includes(parts[0])?parts[0]:'inicio',overdueOnly:parts[0]==='tasks'&&parts[1]==='atrasadas'}; }
function renderNavigation() {
  const navItem=(id,label,ico)=>`<a class="nav-item ${route.page===id?'active':''}" href="#${id}" ${route.page===id?'aria-current="page"':''}>${icon(ico)}${label}</a>`;
  $('#navigation').innerHTML=navItem('inicio','Visão geral','home')+navItem('checklist','Checklist diário','check')+navItem('notices','Avisos e lembretes','bell')+navItem('tasks','Tarefas do mês','calendar')+['Instagram','TikTok'].map(network=>`<div class="nav-label">${network}<span>${profiles.filter(p=>p.network===network).length.toString().padStart(2,'0')}</span></div>`+profiles.filter(p=>p.network===network).map(p=>`<a class="nav-item ${route.profile?.id===p.id?'active':''}" href="#${p.id}/calendar" ${route.profile?.id===p.id?'aria-current="page"':''}><span class="profile-dot">${p.initial}</span>${p.name}</a>`).join('')).join('');
  $('#backup-nav').innerHTML=icon('backup')+'Dados e backup';$('#backup-nav').classList.toggle('active',route.page==='backup');
}
function render() {
  if(!authenticated)return;
  renderedDay=today();
  for(const url of mediaUrls.values())URL.revokeObjectURL(url);mediaUrls.clear();
  route=routeFromHash();renderNavigation();
  document.title=route.profile?`${route.profile.name} · ${sectionInfo[route.section].label} | Social Media SMW`:'Sistema Social Media SMW';
  $('#breadcrumb').textContent=route.profile?`${route.profile.network} · ${route.profile.name}`:({inicio:'Visão geral',backup:'Dados e backup',checklist:'Checklist diário',notices:'Avisos e lembretes',tasks:'Tarefas do mês'}[route.page]);
  $('#main').dataset.page=route.page;
  $('#main').innerHTML=route.page==='inicio'?homeView():route.page==='profile'?profileView():route.page==='backup'?backupView():routineView();
  if($('#month-picker'))$('#month-picker').addEventListener('change',ev=>{if(/^\d{4}-\d{2}$/.test(ev.target.value)){selectedMonth=ev.target.value;render()}});
  $('#search')?.addEventListener('input',ev=>{searchTerm=ev.target.value;renderItems()});
  $('#status-filter')?.addEventListener('change',ev=>{statusFilter=ev.target.value;renderItems()});
  hydrateMedia();
  if(focusOverdueRequested&&route.page==='tasks'){focusOverdueRequested=false;const row=$('[data-overdue="true"]');if(row){row.focus({preventScroll:true});row.scrollIntoView({block:'center'});}}
}
function homeView() {
  const checklist=dailyItems(),done=checklist.filter(isComplete).length;
  const monthItems=state.items.filter(i=>i.month===selectedMonth);
  const scheduled=monthItems.filter(i=>['calendar','scheduled'].includes(i.kind)&&i.status==='scheduled').length;
  const taskPending=monthItems.filter(i=>i.kind==='tasks'&&!isComplete(i)).length;
  const notices=noticeItems(),late=overdueItems(state.items,today());
  return `<div class="page-heading"><div><h1>Visão geral</h1><p>${formatDate(today(),{weekday:'long',day:'numeric',month:'long'})} · Seu planejamento de redes sociais.</p></div><div class="heading-actions">${monthPicker()}${addButton('tasks','Nova tarefa')}</div></div>
  <section class="banner" data-enter aria-label="Seu espaço de criação"><div><span class="eyebrow">Sistema Social Media SMW</span><h2>Seu conteúdo,<br><em>no lugar certo.</em></h2><p>Da primeira ideia à publicação.<br>Organize cada perfil, um mês de cada vez.</p></div><div class="banner-art" aria-hidden="true"><div class="art-orbit"></div><div class="art-card"><small>CONTENT PLANNER</small><strong>smw.</strong><div class="art-lines"><i></i><i></i><i></i><i></i></div></div><div class="art-tag">${icon('check')} Espaço para criar</div></div></section>
  ${drivesPanel()}
  ${late.length?overdueAlert(late):`<div class="stats"><div class="stat"><span class="stat-icon">${icon('calendar')}</span><div><p>Conteúdos programados</p><strong>${scheduled.toString().padStart(2,'0')}</strong></div><span class="stat-caption">no mês selecionado</span></div><div class="stat"><span class="stat-icon">${icon('check')}</span><div><p>Checklist de hoje</p><strong>${done.toString().padStart(2,'0')}<span class="muted" style="font-size:14px"> / ${checklist.length.toString().padStart(2,'0')}</span></strong></div><span class="stat-caption">tarefas concluídas</span></div><div class="stat"><span class="stat-icon">${icon('target')}</span><div><p>Tarefas pendentes</p><strong>${taskPending.toString().padStart(2,'0')}</strong></div><span class="stat-caption">no mês selecionado</span></div></div>`}
  <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Checklist de hoje</h2><p>Um passo de cada vez.</p></div><button class="text-button" data-add="checklist">${icon('plus')} Adicionar</button></div><div class="home-routine-list home-checklist-list">${checklist.length?checklist.map(taskRow).join(''):emptyState('checklist',false)}</div></section><section class="panel"><div class="panel-head"><div><h2>De olho em amanhã</h2><p>${formatDate(today(1),{day:'numeric',month:'long'})}</p></div><button class="text-button" data-add="notices">${icon('plus')} Criar aviso</button></div><div class="home-routine-list">${notices.length?notices.slice(0,3).map(noticeRow).join(''):emptyState('notices',false)}</div>${notices.length>3?'<a class="text-button" href="#notices" style="margin:8px 20px">Ver todos os avisos →</a>':''}</section></div>
`;
}
function drivesPanel() {
  const drives=state.items.filter(item=>item.kind==='drives').sort((a,b)=>a.title.localeCompare(b.title,'pt-BR'));
  return `<section class="panel drives-panel" aria-labelledby="drives-title"><div class="panel-head"><div><h2 id="drives-title">Drives da equipe</h2><p>Pastas e arquivos para consultar em qualquer mês.</p></div>${addButton('drives')}</div>${drives.length?`<div class="drive-list" tabindex="0" aria-label="Drives salvos">${drives.map(item=>`<article class="drive-row"><span class="drive-icon" aria-hidden="true">${icon('link')}</span><div class="drive-info"><h3>${e(item.title)}</h3>${item.description?`<p>${e(item.description)}</p>`:'<p>Sem descrição.</p>'}</div><div class="drive-actions"><a class="button secondary" href="${e(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir Drive: ${e(item.title)}">${icon('external')}Abrir Drive</a><button class="icon-button" data-edit="${e(item.id)}" aria-label="Editar Drive: ${e(item.title)}">${icon('edit')}</button><button class="icon-button" data-delete="${e(item.id)}" aria-label="Excluir Drive: ${e(item.title)}">${icon('trash')}</button></div></article>`).join('')}</div>`:'<div class="drives-empty">Adicione links de pastas ou arquivos, com nome e descrição para encontrar tudo depois.</div>'}</section>`;
}
function routineProfileLabel(item) {const profile=profiles.find(profile=>profile.id===item.profile);return profile?`${profile.network} · ${profile.name}`:'Tarefa geral';}
function taskResources(item) {return `<div class="task-resources">${item.url&&validURL(item.url)?`<a href="${e(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir link de ${e(item.title)}">${icon('external')}Abrir link</a>`:''}${item.file?`<button data-download="${e(item.id)}" aria-label="Baixar anexo de ${e(item.title)}">${icon('download')}Baixar original</button><details class="task-media"><summary>${item.file.type.startsWith('video/')?'Ver vídeo':'Ver imagem'}</summary><div class="media-preview" data-media="${e(item.id)}"></div></details>`:''}</div>`;}
function taskRow(item) {const late=isOverdue(item,today());return `<div class="task-row ${isComplete(item)?'completed':''} ${late?'overdue':''}" ${late?`data-overdue="true" tabindex="-1" aria-label="Tarefa em atraso: ${e(item.title)}"`:''}><input class="check" type="checkbox" data-toggle="${e(item.id)}" aria-label="Concluir ${e(item.title)}" ${isComplete(item)?'checked':''}><div class="task-body"><strong>${e(item.title)}</strong>${late?'<span class="overdue-badge">Em atraso</span>':''}<small>${item.recurring?'Repete diariamente':formatDate(item.date)} · ${e(routineProfileLabel(item))}${item.description?' · '+e(item.description):''}</small>${taskResources(item)}</div><button class="icon-button" data-edit="${e(item.id)}" aria-label="Editar ${e(item.title)}">${icon('edit')}</button><button class="icon-button" data-delete="${e(item.id)}" aria-label="Excluir ${e(item.title)}">${icon('trash')}</button></div>`;}
function noticeRow(item) {return `<div class="task-row"><span class="notice-date">${formatDate(item.date)}</span><div class="task-body"><strong>${e(item.title)}</strong><small>${e(routineProfileLabel(item))}${isComplete(item)?' · Concluído':''}</small>${item.description?`<small>${e(item.description)}</small>`:''}${taskResources(item)}</div><button class="icon-button" data-edit="${e(item.id)}" aria-label="Editar ${e(item.title)}">${icon('edit')}</button><button class="icon-button" data-delete="${e(item.id)}" aria-label="Excluir ${e(item.title)}">${icon('trash')}</button></div>`;}
function overdueAlert(items) {return `<section class="overdue-alert" aria-label="Aviso de tarefas em atraso"><span class="overdue-icon">${icon('bell')}</span><div><h2>${items.length} ${items.length===1?'tarefa em atraso':'tarefas em atraso'}</h2><p>A pendência mais antiga venceu em ${formatDate(items[0].date)}. Confira o que precisa de atenção.</p></div><a class="button" href="#tasks/atrasadas">Ver tarefas em atraso ${icon('arrow')}</a></section>`;}
function tasksView() {
  const late=overdueItems(state.items,today()),planned=state.items.filter(item=>item.kind==='tasks'&&item.month===selectedMonth&&!isOverdue(item,today())).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  return `<div class="page-heading"><div><h1>Tarefas do mês</h1><p>${route.overdueOnly?'Pendências de todos os meses, com as mais antigas primeiro.':monthName()+' · Tarefas gerais e dos perfis.'}</p></div><div class="heading-actions">${route.overdueOnly?'':monthPicker()}${addButton('tasks')}</div></div><nav class="routine-filters" aria-label="Filtrar tarefas"><a href="#tasks" class="${route.overdueOnly?'':'active'}" ${route.overdueOnly?'':'aria-current="page"'}>Todas as tarefas</a><a href="#tasks/atrasadas" class="${route.overdueOnly?'active':''}" ${route.overdueOnly?'aria-current="page"':''}>Em atraso <span>${late.length}</span></a></nav>${late.length?`<section class="panel overdue-panel"><div class="panel-head"><div><h2>Em atraso</h2><p>Inclui tarefas e avisos pendentes de meses anteriores.</p></div><span class="overdue-badge">${late.length} ${late.length===1?'pendência':'pendências'}</span></div>${late.map(taskRow).join('')}</section>`:route.overdueOnly?'<section class="panel content-panel"><div class="empty"><h2>Nenhuma tarefa em atraso</h2><p>As pendências vencidas aparecerão aqui.</p><a class="button secondary" href="#tasks">Ver todas as tarefas</a></div></section>':''}${route.overdueOnly?'':`<section class="panel content-panel">${planned.length?`<div class="panel-head"><h2>Tarefas planejadas</h2><span class="item-count">${planned.length} itens</span></div>${planned.map(taskRow).join('')}`:emptyState('tasks')}</section>`}`;
}
function routineView() {
  const kind=route.page,s=sectionInfo[kind];
  if(kind==='tasks')return tasksView();
  const items=kind==='checklist'?dailyItems():kind==='notices'?state.items.filter(i=>i.kind==='notices').sort((a,b)=>(a.date||'').localeCompare(b.date||'')):state.items.filter(item=>item.kind==='tasks'&&item.month===selectedMonth);
  return `<div class="page-heading"><div><h1>${kind==='notices'?'Avisos e lembretes':s.title}</h1><p>${kind==='checklist'?'Avisos entram automaticamente na data marcada. Pendências continuam até a conclusão.':kind==='notices'?'Na data marcada, cada aviso aparece automaticamente no checklist do dia.':monthName()+' · Demandas e ações do mês.'}</p></div><div class="heading-actions">${kind==='tasks'?monthPicker():''}${addButton(kind)}</div></div><section class="panel content-panel">${items.length?`<div class="panel-head"><h2>${kind==='checklist'?formatDate(today(),{day:'numeric',month:'long'}):kind==='notices'?'Todos os avisos':'Tarefas planejadas'}</h2><span class="item-count">${items.length} ${items.length===1?'item':'itens'}</span></div>${items.map(kind==='notices'?noticeRow:taskRow).join('')}`:emptyState(kind)}</section>`;
}
function profileView() {
  const p=route.profile,s=sectionInfo[route.section],tabs=p.network==='TikTok'?['calendar','scheduled','goals']:['calendar','copies','videos','photos','ideas','goals','scheduled'];
  return `<div class="page-heading"><div class="profile-header"><span class="large-initial">${p.initial}</span><div><h1>${p.name}</h1><p>${p.network} · Planejamento e conteúdo</p></div></div><div class="heading-actions">${monthPicker()}${addButton()}</div></div><div class="tabs" role="tablist" aria-label="Áreas de ${e(p.name)}">${tabs.map(k=>`<a class="tab" role="tab" href="#${p.id}/${k}" aria-selected="${route.section===k}">${sectionInfo[k].label}</a>`).join('')}</div><div class="toolbar"><div><h2>${s.title}</h2><p class="item-count" style="margin-top:6px">${monthName()}</p></div>${route.section==='calendar'?'':`<div class="search">${icon('search')}<input type="search" class="input" id="search" aria-label="Buscar ${e(s.label.toLowerCase())}" placeholder="Buscar neste mês" value="${e(searchTerm)}"></div>`}</div>${route.section==='copies'?`<div class="toolbar"><span class="item-count">✓ Já foi gravado &nbsp; · &nbsp; X Precisa gravar</span><select class="filter-select" id="status-filter" aria-label="Filtrar gravação"><option value="">Todas as copies</option><option value="pending" ${statusFilter==='pending'?'selected':''}>X Precisa gravar</option><option value="recorded" ${statusFilter==='recorded'?'selected':''}>✓ Já foi gravado</option></select></div>`:''}<div id="items-region">${profileItemsHTML()}</div>`;
}
function profileItemsHTML() {
  let items=monthlyItems(route.section);
  if(route.section==='calendar')return calendarView(items);
  const all=items.length;
  if(searchTerm)items=items.filter(i=>(i.title+' '+(i.description||'')).toLocaleLowerCase('pt-BR').includes(searchTerm.toLocaleLowerCase('pt-BR')));
  if(route.section==='copies'&&statusFilter)items=items.filter(i=>(i.status||'pending')===statusFilter);
  return items.length?`<div class="item-grid">${items.sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map(itemCard).join('')}</div>`:`<section class="panel content-panel">${all?'<div class="empty"><div class="empty-icon">'+icon('search')+'</div><h3>Nenhum resultado encontrado.</h3><p>Tente outro termo ou altere o filtro.</p></div>':emptyState(route.section)}</section>`;
}
function renderItems() { for(const url of mediaUrls.values())URL.revokeObjectURL(url);mediaUrls.clear();$('#items-region').innerHTML=profileItemsHTML();hydrateMedia(); }
function itemCard(i) {
  const copy=i.kind==='copies',done=copy?i.status==='recorded':i.status==='done';
  const label=copy?(done?'✓ Já foi gravado':'X Precisa gravar'):i.kind==='ideas'?'Referência':i.kind==='photos'?'Foto':i.kind==='videos'?'Vídeo pronto':i.kind==='goals'?'Meta':({scheduled:'Programado',done:'Publicado',pending:'Em planejamento'}[i.status]||'Em planejamento');
  const target=Number(i.target)||0,current=Number(i.current)||0;
  return `<article class="item-card"><div class="card-top"><span class="badge ${done?'done':i.status==='scheduled'?'scheduled':''}">${label}</span><div class="card-actions"><button class="icon-button" data-edit="${e(i.id)}" aria-label="Editar ${e(i.title)}">${icon('edit')}</button><button class="icon-button" data-delete="${e(i.id)}" aria-label="Excluir ${e(i.title)}">${icon('trash')}</button></div></div><h3>${e(i.title)}</h3>${i.date?`<div class="item-meta">${icon('calendar')}${formatDate(i.date)}${i.time?' · '+e(i.time):''}</div>`:''}${i.description?`<p class="description">${e(i.description)}</p>`:''}${i.file?`<div class="media-preview" data-media="${e(i.id)}"></div>`:''}${i.kind==='goals'?`<div class="progress" role="progressbar" aria-label="Progresso de ${e(i.title)}" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${Math.min(current,target)}"><span style="width:${target?Math.min(100,current/target*100):0}%"></span></div><div class="goal-numbers">${current.toLocaleString('pt-BR')} de ${target.toLocaleString('pt-BR')} ${e(i.unit||'')}</div>`:''}<div class="card-footer">${copy?`<button data-recorded="${e(i.id)}">${done?'X Marcar para gravar':'✓ Marcar como gravado'}</button><button data-copy="${e(i.id)}">Copiar texto</button>`:''}${i.file?`<button data-download="${e(i.id)}">${icon('download')}Baixar original</button>`:''}${i.url&&validURL(i.url)?`<a href="${e(i.url)}" target="_blank" rel="noopener noreferrer">${icon('external')}${i.kind==='videos'?'Abrir arquivo / pasta':'Abrir referência'}</a>`:''}${['scheduled','calendar'].includes(i.kind)?`<button data-published="${e(i.id)}">${i.status==='done'?'Voltar a programado':'✓ Marcar publicado'}</button>`:''}${i.kind==='goals'?`<button data-edit="${e(i.id)}">Atualizar progresso ${icon('arrow')}</button>`:''}</div></article>`;
}
function calendarView(items) {
  const [year,month]=selectedMonth.split('-').map(Number),start=new Date(year,month-1,1).getDay(),days=new Date(year,month,0).getDate();
  const scheduled=monthlyItems('scheduled').filter(i=>i.kind==='scheduled');
  const tasks=profileRoutineItemsForMonth(state.items,route.profile.id,selectedMonth);
  let cells=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d=>`<div class="calendar-label">${d}</div>`).join('');
  for(let n=0;n<Math.ceil((start+days)/7)*7;n++) {
    const day=n-start+1;
    if(day<1||day>days){cells+='<div class="calendar-day blank"></div>';continue;}
    const date=selectedMonth+'-'+String(day).padStart(2,'0'),list=calendarItemsForDay(state.items,route.profile.id,date);
    const crowded=list.length>3,visible=crowded?list.slice(0,2):list;
    cells+=`<div class="calendar-day ${date===today()?'today':''}" data-day="${date}"><button class="calendar-date" data-calendar-date="${date}" aria-label="Adicionar conteúdo em ${formatDate(date,{day:'numeric',month:'long'})}">${day}</button><div class="calendar-events">${visible.map(item=>`<button class="calendar-entry ${isRoutineItem(item)?'routine-entry ':''}${completeOnDay(item,date)?'done':''}" data-edit="${e(item.id)}" title="${e(item.title)}" aria-label="Abrir ${e(item.title)}"><span class="calendar-entry-title">${e(item.title)}</span></button>`).join('')}${crowded?`<button class="calendar-more" data-day-agenda="${date}" aria-label="Ver todas as tarefas do dia ${formatDate(date,{day:'numeric',month:'long'})}: ${list.length} itens"><span class="calendar-more-wide">Ver todas · ${list.length}</span><span class="calendar-more-small">+${list.length-visible.length}</span></button>`:''}</div></div>`;
  }
  const noDate=items.filter(i=>!i.date);
  return `<div class="calendar">${cells}</div><div class="calendar-legend"><span>Toque no dia para adicionar conteúdo.</span><span>${items.length+scheduled.length} conteúdos · ${tasks.length} ${tasks.length===1?'tarefa vinculada':'tarefas vinculadas'}</span></div>${noDate.length?`<div class="section-row"><h2>Conteúdos sem data</h2></div><div class="item-grid">${noDate.map(itemCard).join('')}</div>`:''}`;
}
function backupView() {return `<div class="page-heading"><div><h1>Dados e backup</h1><p>Seu planejamento protegido e disponível na conta.</p></div></div><div class="storage-note">Tarefas, conteúdos e anexos são salvos na conta e ficam disponíveis ao entrar em outro aparelho. As alterações de outros acessos aparecem automaticamente em alguns segundos. É necessário estar conectado à internet para salvar.</div><div class="backup-layout">${legacyState?.items?.length?'<section class="panel"><h2>Dados da versão anterior</h2><p>Ainda há itens antigos neste navegador que não foram transferidos. Para anexos acima de 50 MB, adicione um link para o arquivo original.</p><button class="button" id="migrate-local">Transferir dados antigos</button></section>':''}<section class="panel"><h2>Exportar seu planejamento</h2><p>Baixe uma cópia dos perfis, tarefas, textos e anexos. Os arquivos originais são preservados, sem compressão.</p><button class="button" id="export-backup">${icon('download')} Exportar backup completo</button><p id="backup-status" role="status"></p></section><section class="panel"><h2>Importar um backup</h2><p>Os itens serão adicionados ou atualizados na conta pelo identificador. Os demais serão mantidos.</p><button class="button secondary" type="button" id="import-backup-button">${icon('backup')} Selecionar backup</button><input id="import-backup" type="file" accept="application/json,.json" hidden aria-label="Arquivo de backup"></section><section class="panel"><h2>Sobre este sistema</h2><p>Sistema Social Media SMW · 8 perfis.<br>O acesso e os arquivos são privados. A publicação nas redes sociais é feita pela equipe nas próprias plataformas.<br>Arquivos de até 50 MB podem ser anexados. Use links para arquivos maiores.</p><span class="item-count">${state.items.length} itens na conta.</span></section></div>`;}
function field(name,label,value='',type='text',extra='') {return `<div class="field"><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" type="${type}" value="${e(value)}" ${extra}></div>`;}
function routineProfileOptions(network,selected=null) {
  return '<option value="">Escolha um perfil</option>'+profiles.filter(profile=>profile.network===network).map(profile=>`<option value="${profile.id}" ${profile.id===selected?'selected':''}>${e(profile.name)}</option>`).join('');
}
function routineProfileFields(profileId) {
  const profile=profiles.find(profile=>profile.id===profileId),network=profile?.network||'';
  return `<div class="field-row"><div class="field"><label for="field-network">Rede social / tipo de tarefa</label><select id="field-network" name="network"><option value="" ${!network?'selected':''}>Nenhuma — tarefa geral</option><option value="Instagram" ${network==='Instagram'?'selected':''}>Instagram</option><option value="TikTok" ${network==='TikTok'?'selected':''}>TikTok</option></select></div><div class="field" id="routine-profile-field" ${network?'':'hidden'}><label for="field-profile">Perfil da tarefa</label><select id="field-profile" name="profile" ${network?'required':''}>${routineProfileOptions(network,profileId)}</select></div></div><p class="routine-hint">Tarefas com perfil aparecem no cronograma correspondente, na data marcada.</p>`;
}
function openEditor(kind,item=null,date=null) {
  if(account.reading||account.writing){toast('Aguarde a sincronização e tente novamente.');return;}
  const s=sectionInfo[kind];editorContext={kind,item,profile:item?.profile||route.profile?.id||null};
  $('#dialog-context').textContent=profiles.find(p=>p.id===editorContext.profile)?.name||'Rotina SMW';
  $('#dialog-title').textContent=(item?'Editar ':'Adicionar ')+s.single;
  if(kind==='drives') {
    $('#dialog-context').textContent='Drives da equipe';
    $('#form-fields').innerHTML=field('title','Nome do Drive',item?.title||'','text','required maxlength="160" autocomplete="off"')+field('url','Link do Drive',item?.url||'','url','required placeholder="https://drive.google.com/…"')+`<div class="field"><label for="field-description">Descrição / sobre o que é</label><textarea id="field-description" name="description" rows="4" maxlength="5000">${e(item?.description||'')}</textarea><small>O link será aberto com as permissões de acesso definidas no próprio Google Drive.</small></div>`;
    $('#form-error').textContent='';$('#save-button').disabled=false;$('#save-button').textContent='Salvar Drive';$('#editor').showModal();return;
  }
  let fields=field('title',kind==='copies'?'Título da copy':'Título',item?.title||'','text','required maxlength="160" autocomplete="off"');
  if(isRoutineItem({kind}))fields+=routineProfileFields(editorContext.profile);
  const dated=['calendar','scheduled','checklist','notices','tasks'].includes(kind);
  if(dated) {const defaultDate=kind==='notices'?today(1):selectedMonth===today().slice(0,7)?today():selectedMonth+'-01';fields+=`<div class="field-row">${field('date',kind==='notices'?'Data do aviso':'Data',item?.date||date||defaultDate,'date','required')}${['calendar','scheduled'].includes(kind)?field('time','Horário',item?.time||'','time'):field('month','Mês de referência',item?.month||selectedMonth,'month','required')}</div>`;}
  else fields+=field('month','Mês de referência',item?.month||selectedMonth,'month','required');
  fields+=`<div class="field"><label for="field-description">${kind==='copies'?'Texto da copy':'Descrição / observações'}</label><textarea id="field-description" name="description" rows="${kind==='copies'?7:3}" maxlength="50000" ${kind==='copies'?'required':''}>${e(item?.description||'')}</textarea></div>`;
  if(kind==='copies')fields+=`<div class="field"><label for="field-status">Status da gravação</label><select id="field-status" name="status"><option value="pending" ${item?.status!=='recorded'?'selected':''}>X Precisa gravar</option><option value="recorded" ${item?.status==='recorded'?'selected':''}>✓ Já foi gravado</option></select></div>`;
  if(['calendar','scheduled'].includes(kind))fields+=`<div class="field"><label for="field-status">Status da publicação</label><select id="field-status" name="status"><option value="pending" ${item?.status==='pending'?'selected':''}>Em planejamento</option><option value="scheduled" ${item?.status==='scheduled'||(!item&&kind==='scheduled')?'selected':''}>Programado</option><option value="done" ${item?.status==='done'?'selected':''}>Publicado</option></select><small>Registro do planejamento. Publique ou programe o conteúdo na própria rede social.</small></div>`;
  if(kind==='checklist')fields+=`<div class="field"><label><input type="checkbox" name="recurring" ${item?.recurring?'checked':''}> Repetir diariamente</label><small>A tarefa permanece no checklist e sua conclusão é registrada por dia.</small></div>`;
  if(kind==='goals')fields+=`<div class="field-row">${field('current','Progresso atual',item?.current??0,'number','min="0" step="any" required')}${field('target','Meta desejada',item?.target||'','number','min="0.01" step="any" required')}</div>${field('unit','Unidade (ex.: seguidores)',item?.unit||'','text','maxlength="40"')}`;
  if(['copies','videos','photos','ideas','calendar','scheduled','tasks','checklist','notices'].includes(kind))fields+=field('url',isRoutineItem({kind})?'Link do Drive ou referência (opcional)':kind==='videos'?'Link do arquivo original ou pasta':'Link da referência ou arquivo',item?.url||'','url','placeholder="https://"');
  if(['videos','photos','calendar','scheduled','tasks','checklist','notices'].includes(kind))fields+=`<div class="field"><label for="field-file">${item?.file?'Substituir anexo':isRoutineItem({kind})?'Imagem ou vídeo (opcional)':'Anexar arquivo original'}</label><input id="field-file" name="file" type="file" accept="${kind==='photos'?'image/*':kind==='videos'?'video/*':'image/*,video/*'}"><small>${item?.file?'Anexo atual: '+e(item.file.name)+'. ':''}Salvo na conta, sem compressão. Para vídeos grandes, prefira o link do Drive ou outra pasta.</small>${item?.file?'<label><input type="checkbox" name="removeFile"> Remover o anexo atual</label>':''}</div>`;
  $('#form-fields').innerHTML=fields;$('#form-error').textContent='';$('#save-button').disabled=false;$('#save-button').textContent='Salvar item';$('#editor').showModal();
}
$('#item-form').addEventListener('submit',async ev=>{
  ev.preventDefault();const button=$('#save-button');button.disabled=true;button.textContent='Salvando…';$('#form-error').textContent='';let newFileId;
  try {
    const {kind,item,profile}=editorContext,data=new FormData(ev.target),date=data.get('date')||null,month=kind==='drives'?(item?.month||today().slice(0,7)):(data.get('month')||(date?date.slice(0,7):null));
    const title=String(data.get('title')||'').trim();if(!title)throw Error('Preencha o título do item.');
    const url=String(data.get('url')||'').trim();if(url&&!validURL(url))throw Error('Use um link completo começando com https:// ou http://.');
    if(kind==='drives'&&!url)throw Error('Informe o link do Drive.');
    if(!/^\d{4}-\d{2}$/.test(month))throw Error('Selecione um mês válido.');
    let selectedProfile=profile;
    if(isRoutineItem({kind})){const network=String(data.get('network')||''),choice=data.get('profile');if(network&&!profiles.some(profile=>profile.network===network&&profile.id===choice))throw Error('Escolha um perfil da rede social selecionada.');selectedProfile=network?choice:null;}
    const next={...item,id:item?.id||crypto.randomUUID(),kind,profile:kind==='drives'?null:selectedProfile,title,description:String(data.get('description')||'').trim(),month,date,time:data.get('time')||'',url,status:data.get('status')||item?.status||'pending',recurring:data.has('recurring'),completedDates:item?.completedDates||[]};
    if(kind==='goals'){next.current=Number(data.get('current'));next.target=Number(data.get('target'));next.unit=String(data.get('unit')||'').trim();if(!Number.isFinite(next.current)||!Number.isFinite(next.target)||next.current<0||next.target<=0)throw Error('Informe uma meta maior que zero e um progresso válido.');}
    const file=data.get('file');if(file?.size){if(file.size>50*1024*1024)throw Error('Para arquivos acima de 50 MB, salve um link para o arquivo original.');const expected=kind==='photos'?['image/']:kind==='videos'?['video/']:['image/','video/'];if(!expected.some(type=>file.type.startsWith(type)))throw Error('Selecione um arquivo de imagem ou vídeo compatível com esta área.');newFileId=crypto.randomUUID();await saveFile(newFileId,file);next.file={id:newFileId,name:file.name,type:file.type,size:file.size};}else if(data.has('removeFile'))delete next.file;
    if(['videos','photos'].includes(kind)&&!next.file&&!next.url)throw Error('Anexe um arquivo ou informe o link para acessar o material.');
    await updateItems(item?state.items.map(i=>i.id===item.id?next:i):[...state.items,next]);
    if(item?.file&&item.file.id!==next.file?.id)await deleteFile(item.file.id).catch(()=>{});
    $('#editor').close();render();toast('Item salvo na conta.');
  }catch(error){if(newFileId)await deleteFile(newFileId).catch(()=>{});$('#form-error').textContent=error.name==='QuotaExceededError'?'O armazenamento está cheio. Exporte um backup e use links para arquivos grandes.':error.message;}
  finally{button.disabled=false;button.textContent=editorContext?.kind==='drives'?'Salvar Drive':'Salvar item';}
});
function openDayAgenda(date) {
  if(!route.profile||!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
  dayAgendaDate=date;
  const items=calendarItemsForDay(state.items,route.profile.id,date);
  $('#day-agenda-context').textContent=route.profile.network+' · '+route.profile.name;
  $('#day-agenda-title').textContent='Tarefas de '+formatDate(date,{day:'numeric',month:'long'});
  $('#day-agenda-count').textContent=items.length+' '+(items.length===1?'item neste dia':'itens neste dia');
  $('#day-agenda-items').innerHTML=items.map(item=>`<article class="day-agenda-row"><div class="day-agenda-body"><div class="day-agenda-meta"><span class="badge ${completeOnDay(item,date)?'done':''}">${completeOnDay(item,date)?'Concluído':isRoutineItem(item)?'Tarefa':'Conteúdo'}</span>${item.time?'<span>'+e(item.time)+'</span>':''}</div><h3>${e(item.title)}</h3>${item.description?'<p class="day-agenda-description">'+e(item.description)+'</p>':''}${taskResources(item)}</div><button class="button secondary" data-edit="${e(item.id)}" aria-label="Editar ${e(item.title)}">Editar</button></article>`).join('');
  $('#day-agenda').showModal();
}
$('#close-day-agenda').onclick=$('#done-day-agenda').onclick=()=>$('#day-agenda').close();
$('#day-agenda').addEventListener('close',()=>{dayAgendaDate=null;$('#day-agenda-items').replaceChildren();});
$('#add-day-content').onclick=()=>{const date=dayAgendaDate;$('#day-agenda').close();if(date)openEditor('calendar',null,date);};
function closeEditor() {$('#editor').close();}
$('#close-dialog').onclick=closeEditor;$('#cancel-dialog').onclick=closeEditor;
$('#cancel-delete').onclick=()=>$('#confirm-dialog').close();
$('#confirm-delete').onclick=async()=>{try{const item=state.items.find(i=>i.id===deletingId);await updateItems(state.items.filter(i=>i.id!==deletingId));if(item?.file)await deleteFile(item.file.id).catch(()=>{});$('#confirm-dialog').close();render();toast('Item excluído.');}catch{toast('Não foi possível excluir. Verifique o armazenamento.')}};
async function hydrateMedia(root=document) {
  const elements=[...root.querySelectorAll('[data-media]')];
  for(const element of elements) {if(element.closest('details')&&!element.closest('details').open)continue;if(element.childElementCount)continue;const item=state.items.find(i=>i.id===element.dataset.media);if(!item?.file)continue;try{const file=await getFile(item.file.id);if(!element.isConnected)continue;if(!file){element.textContent='Anexo indisponível. Tente atualizar o planejamento.';continue}const url=URL.createObjectURL(file);mediaUrls.set(item.id,url);let media;if(item.file.type.startsWith('image/')){media=document.createElement('img');media.alt=item.title;media.loading='lazy';}else if(item.file.type.startsWith('video/')){media=document.createElement('video');media.controls=true;media.preload='metadata';}else{element.textContent=item.file.name;continue}media.src=url;element.replaceChildren(media);}catch{if(element.isConnected)element.textContent='Não foi possível carregar o anexo.'}}
}
async function downloadItem(id) {const item=state.items.find(i=>i.id===id);if(!item?.file)return;try{const file=await getFile(item.file.id);if(!file)throw Error('Arquivo indisponível. Tente atualizar o planejamento.');downloadBlob(file,item.file.name);}catch(error){toast(error.message)}}
function downloadBlob(blob,name) {const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
async function toggleItem(id,property='status') {try{await updateItems(state.items.map(i=>{if(i.id!==id)return i;if(property==='recorded')return {...i,status:i.status==='recorded'?'pending':'recorded'};if(property==='published')return {...i,status:i.status==='done'?'scheduled':'done'};if(i.kind==='checklist'&&i.recurring){const dates=i.completedDates||[];return {...i,completedDates:dates.includes(today())?dates.filter(d=>d!==today()):[...dates,today()]}}return {...i,status:isComplete(i)?'pending':'done'}}));render();}catch(error){toast(error.message);render()}}
document.addEventListener('click',async ev=>{
  if(ev.target.closest('#import-backup-button')) { $('#import-backup').click(); return; }
  const target=ev.target.closest('[data-add],[data-edit],[data-delete],[data-calendar-date],[data-day-agenda],[data-recorded],[data-published],[data-copy],[data-download],#export-backup');if(!target)return;
  if(target.dataset.add)openEditor(target.dataset.add);
  else if(target.dataset.edit){const item=state.items.find(i=>i.id===target.dataset.edit);if(item){$('#day-agenda').close();openEditor(item.kind,item)}}
  else if(target.dataset.delete){deletingId=target.dataset.delete;const drive=state.items.find(item=>item.id===deletingId)?.kind==='drives';$('#confirm-title').textContent=drive?'Excluir este link de Drive?':'Excluir este item?';$('#confirm-dialog p').textContent=drive?'O link será removido do sistema. A pasta ou arquivo no Google Drive não será excluído.':'Esta ação remove o item e seus anexos da conta.';$('#confirm-delete').textContent=drive?'Excluir link':'Excluir item';$('#confirm-dialog').showModal()}
  else if(target.dataset.calendarDate)openEditor('calendar',null,target.dataset.calendarDate);
  else if(target.dataset.dayAgenda)openDayAgenda(target.dataset.dayAgenda);
  else if(target.dataset.recorded)toggleItem(target.dataset.recorded,'recorded');
  else if(target.dataset.published)toggleItem(target.dataset.published,'published');
  else if(target.dataset.download)await downloadItem(target.dataset.download);
  else if(target.dataset.copy){const item=state.items.find(i=>i.id===target.dataset.copy);try{await navigator.clipboard.writeText(item.description||item.title);toast('Texto da copy copiado.')}catch{toast('Não foi possível copiar. Abra a edição para selecionar o texto.')}}
  else if(target.id==='export-backup')await exportBackup(target);
});
document.addEventListener('change',ev=>{if(ev.target.dataset.toggle)toggleItem(ev.target.dataset.toggle);if(ev.target.id==='import-backup'&&ev.target.files[0])importBackup(ev.target.files[0]);if(ev.target.id==='field-network'){const network=ev.target.value;$('#routine-profile-field').hidden=!network;$('#field-profile').innerHTML=routineProfileOptions(network);$('#field-profile').required=!!network;}});
document.addEventListener('toggle',event=>{if(event.target.matches?.('details.task-media')&&event.target.open)hydrateMedia(event.target);},true);
async function blobToDataURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)})}
async function exportBackup(button) {button.disabled=true;const status=$('#backup-status');status.textContent='Preparando dados e anexos…';try{const snapshot=JSON.parse(JSON.stringify(state)),media=[];for(const item of snapshot.items){if(item.file){const file=await getFile(item.file.id);if(!file)throw Error(`O anexo de “${item.title}” está indisponível. Restaure ou remova esse anexo antes de exportar.`);media.push({id:item.file.id,data:await blobToDataURL(file)})}}const backup={...snapshot,exportedAt:new Date().toISOString(),app:'Sistema Social Media SMW',media};downloadBlob(new Blob([JSON.stringify(backup)],{type:'application/json'}),`smw-backup-${today()}.json`);status.textContent=`Backup preparado: ${snapshot.items.length} itens e ${media.length} anexos. Guarde o arquivo baixado.`;}catch(error){status.textContent=error.message;}finally{button.disabled=false}}
async function importBackup(file) {
  const created=[];try{const backup=JSON.parse(await file.text());if(!validState(backup)||!Array.isArray(backup.media))throw Error('Este arquivo não é um backup válido do SMW.');
    // Use new media IDs so a failed import cannot overwrite existing attachments.
    const remapped=new Map(),media=backup.media;
    for(const item of backup.items){if(item.file){const entry=media.find(m=>m.id===item.file.id);if(!entry||typeof entry.data!=='string'||!/^data:(image|video)\/[a-zA-Z0-9.+-]+;base64,/.test(entry.data))throw Error('O backup contém um anexo ausente ou incompatível.');if(!remapped.has(entry.id)){const response=await fetch(entry.data),blob=await response.blob();if(blob.size>50*1024*1024)throw Error('Um anexo excede o limite de 50 MB.');const id=crypto.randomUUID();await saveFile(id,blob);created.push(id);remapped.set(entry.id,id)}item.file={...item.file,id:remapped.get(entry.id)};}}
    const merged=new Map(state.items.map(i=>[i.id,i]));for(const item of backup.items)merged.set(item.id,item);const obsolete=state.items.filter(i=>backup.items.some(b=>b.id===i.id)&&i.file).map(i=>i.file.id);await updateItems([...merged.values()]);storageBroken=false;for(const id of obsolete)await deleteFile(id).catch(()=>{});render();toast(`Backup importado: ${backup.items.length} itens.`);
  }catch(error){for(const id of created)await deleteFile(id).catch(()=>{});toast(error.name==='QuotaExceededError'?'Não foi possível enviar os anexos do backup.':error.message)}finally{const input=$('#import-backup');if(input)input.value='';}
}
$('#menu-toggle').innerHTML=icon('menu');$('#menu-toggle').onclick=()=>setMenu(!$('#sidebar').classList.contains('open'));$('#scrim').onclick=()=>setMenu(false);
function setMenu(open){$('#sidebar').classList.toggle('open',open);$('#scrim').classList.toggle('open',open);$('#sidebar').inert=window.matchMedia('(max-width:850px)').matches&&!open;$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#menu-toggle').setAttribute('aria-label',open?'Fechar menu':'Abrir menu');}

function setSyncStatus(message,mode='saved') {
  const label=$('.local-status');label.replaceChildren(Object.assign(document.createElement('span'),{className:'sync-dot'}),document.createTextNode(message));label.dataset.mode=mode;
}
function lockAccount() {
  authenticated=false;clearInterval(syncTimer);syncTimer=null;account.clear();state={version:1,items:[]};
  for(const url of mediaUrls.values())URL.revokeObjectURL(url);mediaUrls.clear();
  $('#editor').close();$('#confirm-dialog').close();$('#day-agenda').close();$('#day-agenda-items').replaceChildren();dayAgendaDate=null;$('#main').replaceChildren();setMenu(false);
  $('#app-view').hidden=true;$('#login-view').hidden=false;$('#login-button').disabled=false;$('#login-button').textContent='Entrar na conta';
  $('#login-password').type='password';$('#show-password').textContent='Mostrar';$('#show-password').setAttribute('aria-label','Mostrar senha');$('#show-password').setAttribute('aria-pressed','false');
  document.title='SMW — Escolha sua área';
}
async function refreshFromCloud(manual=false) {
  // Date-based views must also update at midnight when the stored data has not changed.
  if(authenticated&&renderedDay!==today()&&!$('#editor').open&&!$('#confirm-dialog').open&&!$('#day-agenda').open)render();
  if(!authenticated||refreshing||account.reading||account.writing)return;
  if($('#editor').open||$('#confirm-dialog').open||$('#day-agenda').open){if(manual)toast('Feche a edição para atualizar o planejamento.');return;}
  refreshing=true;
  try {
    const next=await account.read();if(!authenticated)return;
    if(!validState(next))throw Error('Não foi possível ler os dados da conta.');
    if(JSON.stringify(next)!==JSON.stringify(state)){state=next;render();}
    setSyncStatus('Salvo na conta','saved');if(manual)toast('Planejamento atualizado.');
  }catch(error){if(authenticated){setSyncStatus('Sem sincronizar · verifique a conexão','error');if(manual)toast(error.message);}}
  finally{refreshing=false;}
}
async function migrateLegacyData() {
  if(!legacyState?.items?.length)return;
  const existing=new Set(state.items.map(i=>i.id)),pending=[],ready=[],uploaded=[];
  for(const original of legacyState.items){
    if(existing.has(original.id))continue;
    const item=structuredClone(original);
    try {
      if(item.file){const blob=await getLegacyFile(item.file.id);if(!blob)throw Error('Anexo local não encontrado.');const fileId=crypto.randomUUID();await saveFile(fileId,blob);uploaded.push(fileId);item.file={...item.file,id:fileId};}
      ready.push(item);
    }catch{pending.push(original);}
  }
  try {
    if(ready.length)await updateItems([...state.items,...ready]);
    legacyState=pending.length?{version:1,items:pending}:null;
    try{if(legacyState)localStorage.setItem(STORAGE_KEY,JSON.stringify(legacyState));else localStorage.removeItem(STORAGE_KEY);}catch{}
    if(pending.length)toast('Alguns dados antigos precisam de atenção. Consulte Dados e backup.');
    else if(ready.length)toast('Os dados deste navegador foram transferidos para a conta.');
  }catch(error){for(const id of uploaded)await deleteFile(id).catch(()=>{});throw error;}
}
async function enterAccount() {
  await requireArea('social');
  await account.authorize();const next=await account.read();
  if(!validState(next))throw Error('Não foi possível carregar os dados da conta.');
  state=next;authenticated=true;
  try{await migrateLegacyData();}catch{toast('Não foi possível transferir os dados antigos. Eles continuam guardados neste navegador.');}
  $('#login-password').value='';$('#login-error').textContent='';$('#login-view').hidden=true;$('#app-view').hidden=false;
  render();setSyncStatus('Salvo na conta','saved');
  clearInterval(syncTimer);syncTimer=setInterval(()=>{if(!document.hidden)refreshFromCloud();},5000);
}
async function initializeAuthentication() {
  cloud.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')lockAccount();});
  $('#remember-device').checked=deviceStorage.remember;
  const requested=new URLSearchParams(location.search).get('area');
  const previous=localStorage.getItem('smw-last-area');$('#login-area').value=AREA_NAMES[requested]?requested:AREA_NAMES[previous]?previous:'social';
  updateLoginArea();
  try {const {data:{session}}=await cloud.auth.getSession();if(session)await enterSelectedArea();else lockAccount();}
  catch(error){lockAccount();$('#login-error').textContent=error.message;}
}
$('#login-form').addEventListener('submit',async event=>{
  event.preventDefault();if(signingIn)return;signingIn=true;$('#login-error').textContent='';$('#login-button').disabled=true;$('#login-button').textContent='Entrando…';
  try {
    await signInArea({identifier:$('#login-id').value.trim(),password:$('#login-password').value,area:$('#login-area').value,remember:$('#remember-device').checked});
    await enterSelectedArea();
  }catch(error){lockAccount();$('#login-error').textContent=error.message;}
  finally{signingIn=false;$('#login-password').value='';$('#login-button').disabled=false;$('#login-button').textContent='Entrar na conta';}
});
function updateLoginArea(){document.documentElement.dataset.loginArea=$('#login-area').value;$('#login-area-note').textContent=$('#login-area').value==='support'?'Atendimentos, expedição de pedidos e rotina do suporte.':'Perfis, planejamento de conteúdo e rotina das redes sociais.';$('#login-error').textContent='';}
async function enterSelectedArea(){const area=$('#login-area').value;await requireArea(area);localStorage.setItem('smw-last-area',area);if(area==='support'){location.replace(new URL('./suporte/',location.href).href);return;}await enterAccount();}
$('#login-area').addEventListener('change',async()=>{updateLoginArea();const {data:{session}}=await cloud.auth.getSession();if(session)try{await enterSelectedArea();}catch(error){$('#login-error').textContent=error.message;}});
$('#show-password').onclick=()=>{const field=$('#login-password'),show=field.type==='password';field.type=show?'text':'password';$('#show-password').textContent=show?'Ocultar':'Mostrar';$('#show-password').setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha');$('#show-password').setAttribute('aria-pressed',String(show));};
$('#logout-button').onclick=async()=>{if(account.writing){toast('Aguarde o salvamento antes de sair.');return;}const {error}=await cloud.auth.signOut({scope:'local'});if(error){toast('Não foi possível sair. Tente novamente.');return;}lockAccount();$('#login-id').value='';$('#login-password').value='';};
$('#refresh-data').onclick=()=>refreshFromCloud(true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshFromCloud();});
window.addEventListener('online',()=>refreshFromCloud());
document.addEventListener('click',async event=>{const button=event.target.closest('#migrate-local');if(!button)return;button.disabled=true;try{await migrateLegacyData();render();}catch(error){toast(error.message);}finally{button.disabled=false;}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')setMenu(false)});
$('#sidebar').addEventListener('click',ev=>{if(ev.target.closest('a'))setMenu(false)});
window.addEventListener('hashchange',()=>{$('#day-agenda').close();searchTerm='';statusFilter='';focusOverdueRequested=location.hash==='#tasks/atrasadas';render();if(!route.overdueOnly)window.scrollTo(0,0);});

window.matchMedia('(max-width:850px)').addEventListener('change',()=>setMenu(false));setMenu(false);
initializeAuthentication();
