import test from 'node:test';
import assert from 'node:assert/strict';
import {routineDayKey,checklistItemsForDay,completeOnDay,profileRoutineItemsForMonth,routineOccursOnDay,calendarItemsForDay,isOverdue,overdueItems} from '../routine.js';

test('the team day rolls over at midnight in São Paulo, including month and year changes',()=>{
  assert.equal(routineDayKey(new Date('2026-12-10T02:59:59Z')),'2026-12-09');
  assert.equal(routineDayKey(new Date('2026-12-10T03:00:00Z')),'2026-12-10');
  assert.equal(routineDayKey(new Date('2027-01-01T02:59:59Z'),1),'2027-01-01');
  assert.equal(routineDayKey(new Date('2026-12-01T02:59:59Z'),1),'2026-12-01');
});

test('a tomorrow notice becomes exactly one checklist task, preserving its identity and profile',()=>{
  const notice=Object.freeze({id:'notice-1',kind:'notices',date:'2026-12-10',profile:'ig-smw',title:'Gravação',description:'Levar roteiro',status:'pending',url:'https://drive.google.com/',file:{id:'original',name:'video.mp4',type:'video/mp4'}});
  const items=Object.freeze([notice]);
  assert.deepEqual(checklistItemsForDay(items,'2026-12-09'),[]);
  const due=checklistItemsForDay(items,'2026-12-10');
  assert.equal(due.length,1);assert.strictEqual(due[0],notice);
  assert.equal(due[0].profile,'ig-smw');assert.equal(due[0].description,'Levar roteiro');
  assert.equal(due[0].file.id,'original');assert.equal(due[0].url,'https://drive.google.com/');
  assert.equal(checklistItemsForDay(items,'2026-12-10').length,1);
  assert.equal(items.length,1);assert.equal(notice.kind,'notices');
});

test('overdue warnings include unfinished routine items from previous months, oldest first',()=>{
  const items=[
    {id:'recent',title:'Recente',kind:'tasks',date:'2026-12-08',status:'pending'},
    {id:'old',title:'Anterior',kind:'notices',date:'2026-11-30',status:'pending'},
    {id:'done',title:'Concluída',kind:'checklist',date:'2026-12-01',status:'done'},
    {id:'today',title:'Hoje',kind:'tasks',date:'2026-12-09',status:'pending'},
    {id:'future',title:'Futura',kind:'tasks',date:'2026-12-10',status:'pending'}
  ];
  assert.deepEqual(overdueItems(items,'2026-12-09').map(i=>i.id),['old','recent']);
  assert.equal(isOverdue(items[2],'2026-12-09'),false);
});

test('a recurring start date and a content publication are not overdue routine deadlines',()=>{
  assert.equal(isOverdue({kind:'checklist',date:'2026-11-01',recurring:true,status:'pending'},'2026-12-09'),false);
  assert.equal(isOverdue({kind:'calendar',date:'2026-12-01',status:'pending'},'2026-12-09'),false);
});

test('overdue notices remain pending until completed; completed tasks do not repeat next day',()=>{
  const pending={id:'pending',kind:'notices',date:'2026-12-09',status:'pending'};
  const done={id:'done',kind:'notices',date:'2026-12-09',status:'done'};
  assert.deepEqual(checklistItemsForDay([pending,done],'2026-12-10').map(i=>i.id),['pending']);
  assert.equal(checklistItemsForDay([done],'2026-12-09').length,1);
  assert.equal(completeOnDay(done,'2026-12-09'),true);
});

test('manual and recurring checklists keep separate completion per day and honor their start date',()=>{
  const recurring={id:'daily',kind:'checklist',date:'2026-12-10',recurring:true,completedDates:['2026-12-10']};
  const manual={id:'manual',kind:'checklist',date:'2026-12-10'};
  assert.equal(checklistItemsForDay([recurring],'2026-12-09').length,0);
  assert.equal(checklistItemsForDay([recurring,manual],'2026-12-10').length,2);
  assert.deepEqual(checklistItemsForDay([recurring,manual],'2026-12-11').map(i=>i.id),['daily']);
  assert.equal(completeOnDay(recurring,'2026-12-10'),true);
  assert.equal(completeOnDay(recurring,'2026-12-11'),false);
});

test('profile agendas use scheduled dates and keep Instagram, TikTok and general tasks separate',()=>{
  const items=[
    {id:'ig',kind:'tasks',profile:'ig-smw',date:'2026-12-10',month:'2027-01'},
    {id:'tt',kind:'notices',profile:'tt-smw',date:'2026-12-10'},
    {id:'general',kind:'tasks',profile:null,date:'2026-12-10'},
    {id:'next',kind:'tasks',profile:'ig-smw',date:'2027-01-10'}
  ];
  assert.deepEqual(profileRoutineItemsForMonth(items,'ig-smw','2026-12').map(i=>i.id),['ig']);
  assert.deepEqual(profileRoutineItemsForMonth(items,'tt-smw','2026-12').map(i=>i.id),['tt']);
  assert.deepEqual(profileRoutineItemsForMonth(items,'ig-smw','2027-01').map(i=>i.id),['next']);
  assert.equal(routineOccursOnDay(items[0],'2026-12-10'),true);
  assert.equal(routineOccursOnDay(items[0],'2026-12-11'),false);
});

test('recurring profile tasks appear on each scheduled day with the correct daily completion',()=>{
  const item={id:'daily',kind:'checklist',profile:'tt-smw',date:'2026-12-15',recurring:true,completedDates:['2026-12-16']};
  assert.equal(profileRoutineItemsForMonth([item],'tt-smw','2026-11').length,0);
  assert.equal(profileRoutineItemsForMonth([item],'tt-smw','2026-12').length,1);
  assert.equal(routineOccursOnDay(item,'2026-12-14'),false);
  assert.equal(routineOccursOnDay(item,'2026-12-16'),true);
  assert.equal(completeOnDay(item,'2026-12-16'),true);
  assert.equal(completeOnDay(item,'2026-12-17'),false);
});


test('calendar day combines content and tasks only for its profile and date without duplicate recurrence',()=>{
 const items=[
  {id:'task',kind:'tasks',profile:'ig-smw',date:'2026-12-10',title:'Posts de natal'},
  {id:'post',kind:'calendar',profile:'ig-smw',date:'2026-12-10',title:'Post',time:'10:00'},
  {id:'scheduled',kind:'scheduled',profile:'ig-smw',date:'2026-12-10',title:'Vídeo',time:'12:00'},
  {id:'daily',kind:'checklist',recurring:true,profile:'ig-smw',date:'2026-12-01',title:'Diária'},
  {id:'other',kind:'tasks',profile:'tt-smw',date:'2026-12-10',title:'Outro perfil'},
  {id:'general',kind:'tasks',date:'2026-12-10',title:'Geral'},
  {id:'tomorrow',kind:'tasks',profile:'ig-smw',date:'2026-12-11',title:'Amanhã'},
  {id:'copy',kind:'copies',profile:'ig-smw',date:'2026-12-10',title:'Copy'}
 ];
 assert.deepEqual(calendarItemsForDay(items,'ig-smw','2026-12-10').map(i=>i.id),['daily','task','post','scheduled']);
 assert.equal(items.length,8);
});
