// All devices use the same calendar day for the team's routine.
export const routineTimeZone = 'America/Sao_Paulo';
const dayFormatter = new Intl.DateTimeFormat('en-CA', {timeZone:routineTimeZone,year:'numeric',month:'2-digit',day:'2-digit'});
const routineKinds = new Set(['tasks','checklist','notices']);
export const isRoutineItem = item => routineKinds.has(item.kind);
export function isOverdue(item,day) {
  return isRoutineItem(item)&&!(item.kind==='checklist'&&item.recurring)&&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date||'')&&item.date<day&&!completeOnDay(item,day);
}
export function overdueItems(items,day) {return items.filter(item=>isOverdue(item,day)).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'pt-BR'));}

export function routineDayKey(now=new Date(),offset=0) {
  const parts=Object.fromEntries(dayFormatter.formatToParts(now).map(part=>[part.type,part.value]));
  return new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)+offset)).toISOString().slice(0,10);
}

export function completeOnDay(item,day) {
  return item.kind==='checklist'&&item.recurring ? (item.completedDates||[]).includes(day) : item.status==='done';
}

export function checklistItemsForDay(items,day) {
  return items.filter(item=>{
    if(item.kind==='checklist')return item.recurring ? (!item.date||item.date<=day) : item.date===day;
    // Keep the original notice, including its profile and completion state. No copies or background writes.
    return item.kind==='notices'&&/^\d{4}-\d{2}-\d{2}$/.test(item.date||'')&&
      (item.date===day||(item.date<day&&!completeOnDay(item,day)));
  });
}

export function routineOccursOnDay(item,day) {
  if(!isRoutineItem(item))return false;
  if(item.kind==='checklist'&&item.recurring)return !item.date||item.date<=day;
  return item.date===day;
}

export function profileRoutineItemsForMonth(items,profileId,month) {
  return items.filter(item=>isRoutineItem(item)&&item.profile===profileId&&
    ((item.kind==='checklist'&&item.recurring)?(!item.date||item.date.slice(0,7)<=month):item.date?.slice(0,7)===month));
}

export function calendarItemsForDay(items,profileId,day) {
  return items.filter(item=>item.profile===profileId&&
    (isRoutineItem(item)?routineOccursOnDay(item,day):['calendar','scheduled'].includes(item.kind)&&item.date===day))
    .sort((a,b)=>(a.time||'').localeCompare(b.time||'')||a.title.localeCompare(b.title,'pt-BR'));
}
