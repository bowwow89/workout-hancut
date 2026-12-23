'use strict';
const splitCalendar=(()=>{
 const parts=['가슴','등','어깨','이두','삼두','하체','복근','둔근','승모근','팔','코어','전신'];
 const presets=[
 ['4분할 · 주 4일 고강도·휴식형','1101100','하체 복근/가슴 이두/등 복근/어깨 삼두'],
 ['4분할 · 주 5일 순환형','1101110','가슴 이두/하체 복근/어깨 삼두/등 복근'],
 ['4분할 · 주 6일 순환형','1111110','가슴 이두/하체 복근/어깨 삼두/등 복근'],
 ['주 4일 · 슈퍼세트형','1101100','가슴 등/어깨 복근/이두 삼두/하체 복근'],
 ['밀기·당기기 혼합형','1101100','가슴 어깨 삼두/등 이두/하체 복근/가슴 등'],
 ['직접 구성','0000000','']
 ];
 const dateNum=s=>Date.parse(s+'T00:00:00Z')/86400000;
 const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
 const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(dateNum(s))&&iso(dateNum(s))===s&&s>='1900-01-01'&&s<='9900-12-31';
 const dow=n=>new Date(n*86400000).getUTCDay();
 const monday=s=>iso(dateNum(s)-(dow(dateNum(s))+6)%7);
 function make(type,start){
  const [,mask,labels]=presets[type],active=[...mask].map(x=>x==='1'),cycle=type===1||type===2;
  const groups=labels.split('/');let j=0;
  const slots=Array.from({length:cycle?4:7},(_,i)=>({parts:cycle||active[i]?groups[j++].split(' '):[],id:''}));
  return {type,start,active,slots};
 }
 function clean(p){
  if(!p||!valid(p.start)||!Number.isInteger(p.type)||!presets[p.type]||!Array.isArray(p.active)||p.active.length!==7||!Array.isArray(p.slots))return null;
  const q=make(p.type,p.start);
  q.active=p.active.map(v=>v===true);
  q.slots=q.slots.map((_,i)=>({parts:Array.isArray(p.slots[i]?.parts)?[...new Set(p.slots[i].parts.filter(x=>parts.includes(x)))]:[],id:typeof p.slots[i]?.id==='string'?p.slots[i].id.slice(0,70):''}));
  return q;
 }
 function at(p,s){
  if(!p)return null;
  const offset=dateNum(s)-dateNum(p.start);
  if(offset<0)return null;
  const week=Math.floor(offset/7),i=offset%7,per=p.active.filter(Boolean).length;
  const n=p.active.slice(0,i).filter(Boolean).length,cycle=p.slots.length===4;
  const k=cycle?(week*per+n)%4:i,rest=!p.active[i];
  return {week,i,k,rest,per,n:n+1,letter:cycle?'ABCD'[k]:'',slot:p.slots[k],date:s};
 }
 const label=d=>d.rest?'휴식':d.slot.parts.join(' · ')||'부위 선택';
 const md=s=>s.slice(5).replace('-','/');
 const weekday=s=>'일월화수목금토'[dow(dateNum(s))];
 return {make,clean,at,parts,presets,label,md,weekday,monday,valid,iso,dateNum};
})();

function installSplit({h,btn,text,select,actions,today,read,save,guard,refresh,clone,catalog,create}){
 const {make,at,parts,presets,label,md,weekday,monday,valid,iso,dateNum}=splitCalendar;
 const panel=document.getElementById('split-panel');
 let draft=null,week=0,i=0,dirty=false,notice='',all=false,linking=null;
 const button=(title,fn,cls='wo-btn')=>btn(title,fn,cls);
 const note=t=>text('wo-muted',t);
 const row=(...kids)=>h('div',{class:'split'},...kids);
 const card=(...kids)=>h('section',{class:'wo-card'},...kids);
 const title=t=>h('h3',{},t);
 const find=d=>read().routines.find(r=>r.id===d?.slot.id&&r.exercises.length);
 const dateAt=(p,w,j)=>iso(dateNum(p.start)+w*7+j);
 const ordinal=d=>d.rest?'휴식일':(d.letter?d.letter+'  ·  ':'')+'운동 '+d.n+' / '+d.per;
 const names={'이두':'덤벨 컬','삼두':'트라이셉스 익스텐션','가슴':'푸시업','등':'원암 덤벨 로우','복근':'데드버그','어깨':'덤벨 레터럴 레이즈','하체':'고블릿 스쿼트','둔근':'글루트 브리지','승모근':'덤벨 슈러그','팔':'덤벨 컬','코어':'데드버그','전신':'고블릿 스쿼트'};
 const alias=p=>({이두:'팔',삼두:'팔',복근:'코어'}[p]||p);
 const pair=d=>d.slot.parts.map(p=>names[p]).join(' + ');
 function strip(p,w,edit){
  const grid=h('div',{class:'calendar'});
  for(let j=0;j<7;j++){
   const date=dateAt(p,w,j),d=at(p,date);
   const b=button('',()=>{if(edit){i=j;all=false;draw()}else open(date)},'day'+(d.rest?' off':'')+(date===today()?' now':'')+(edit&&i===j?' chosen':''));
   b.setAttribute('aria-label',md(date)+' '+weekday(date)+'요일 '+label(d));
   b.setAttribute('aria-pressed',String(!!edit&&i===j));
   if(date===today())b.setAttribute('aria-current','date');
   b.append(h('span',{},weekday(date)),h('b',{},Number(date.slice(-2))),h('small',{},d.rest?'휴식':d.letter||String(d.n)),h('strong',{},d.rest?'—':label(d)));
   grid.append(b)
  }
  return grid;
 }
 function position(s){
  const d=at(draft,s);
  week=d?.week||0;i=d?.i||0;all=false;
 }
 function open(s=today()){
  if(!dirty||!draft){draft=clone(read().weekly||make(0,monday(today())));notice='';position(s)}
  else if(s!==today()||read().weekly)position(s);
  showPage('split');draw()
 }
 function change(){dirty=true;notice='';draw()}
 function apply(){guard(()=>{
  for(let j=0;j<(draft.slots.length===4?4:7);j++){
   const slot=draft.slots[j];
   if((draft.slots.length===4?draft.active.some(Boolean):draft.active[j])&&(!slot.parts.length||draft.type===3&&slot.parts.length!==2)){
    scrollTo(0,0);notice=(draft.slots.length===4?'ABCD'[j]:weekday(dateAt(draft,0,j))+'요일')+(draft.type===3?' 부위를 두 개 골라 주세요.':' 부위를 골라 주세요.');draw();return
   }
  }
  read().weekly=clone(draft);dirty=false;
  notice=save()?'주간 분할을 저장했어요.':'브라우저 저장 실패 · 기록에서 백업해 주세요.';
  refresh();draw();scrollTo(0,0)
 });}
 function draw(){
  const p=draft,date=dateAt(p,week,i),d=at(p,date),cycle=p.slots.length===4,slot=d.slot;
  const head=row(h('h2',{},'주간 분할'),actions(button('오늘 보기',()=>{showPage('today');refresh()},'link'),button('저장',apply,'wo-btn wo-primary')));
  head.classList.add('weeklyHead');
  const choose=select('분할 예시',presets.map(([n],x)=>[x,n]),p.type,v=>{
   if((dirty||read().weekly)&&!confirm('기존 주간 배치를 바꿀까요? 저장한 루틴과 기록은 유지됩니다.'))return draw();
   draft=make(+v,p.start);position(today());change()
  });
  const start=h('input',{type:'date',value:p.start,min:'1900-01-01',max:'9900-12-31',onchange:e=>{
   if(!valid(e.target.value))return draw();
   p.start=e.target.value;week=0;i=0;change()
  }});
  const settings=h('div',{class:'splitFields'},choose,h('label',{class:'wo-field'},h('span',{},'시작일'),start));
  const info=cycle?'매주 같은 요일에 쉬고 운동일만 A → B → C → D로 이어져요. 같은 문자는 부위와 루틴이 함께 바뀝니다.':p.type===0?'매주 같은 요일에 반복됩니다. 고강도는 휴식 배치 예시이며 중량을 정하지 않습니다.':p.type===3?'매주 반복 · 같은 날 표시된 두 동작을 한 쌍으로 구성해요.':'시작일부터 7일 단위로 반복됩니다.';
  const back=button('‹',()=>{week--;draw()});back.disabled=!week;back.setAttribute('aria-label','이전 주');
  const next=button('›',()=>{week++;draw()});next.setAttribute('aria-label','다음 주');
  const nav=row(back,button((week+1)+'주차  ·  '+md(dateAt(p,week,0))+' – '+md(dateAt(p,week,6)),()=>{position(today());draw()},'range'),next);
  const toggle=button(d.rest?'운동일로 변경':'휴식일로 변경',()=>{p.active[i]=!p.active[i];all=false;change()},'hint');
  const detail=card(row(title(md(date)+' '+weekday(date)+'요일'),toggle),text('accent',ordinal(d)+'   '+(d.rest?'':label(d))));
  if(d.rest)detail.append(note('매주 이 요일에 쉽니다. 운동 순번은 진행되지 않아요.'));
  else{
   const chips=h('div',{class:'chips'});
   for(const part of parts){
    const on=slot.parts.includes(part);
    const b=button(part,()=>{
     if(!on&&p.type===3&&slot.parts.length>=2){notice='한 부위를 먼저 해제하고 바꿔 주세요.';draw();return}
     slot.parts=on?slot.parts.filter(x=>x!==part):[...slot.parts,part];slot.id='';all=false;change()
    },'chip');b.setAttribute('aria-pressed',String(on));chips.append(b)
   }
   detail.append(chips);
   if(p.type===3)detail.append(note('슈퍼세트 예시  ·  '+pair(d)));
   const available=read().routines.filter(r=>r.exercises.length);
   const filtered=available.filter(r=>all||r.id===slot.id||slot.parts.some(x=>r.group===alias(x)||r.name.includes(x)||r.exercises.some(e=>e.group===alias(x)||e.name===names[x])));
   const picker=select('저장한 루틴 연결',[['',filtered.length?'연결 안 함':'일치하는 루틴 없음'],...filtered.map(r=>[r.id,r.name])],find(d)?.id||'',v=>{slot.id=v;change()});
   const build=button('이 부위로 루틴 만들기',()=>{
    if(!slot.parts.length)return;
    linking={p,slot};create(label(d),slot.parts.map(x=>({name:names[x],group:alias(x)})));
   });
   build.disabled=!slot.parts.length||p.type===3&&slot.parts.length!==2;
   detail.append(picker,actions(build,button(all?'부위별 보기':'전체 보기',()=>{all=!all;draw()},'link')));
   if(find(d))detail.append(note(find(d).exercises.map(e=>e.name).join(' · ')));
  }
  const footer=actions(button('주간 분할 저장',apply,'wo-btn wo-primary'),button('되돌리기',()=>{dirty=false;open()}));
  if(read().weekly)footer.append(button('계획 해제',()=>guard(()=>{
   if(confirm('주간 계획만 해제할까요? 루틴과 기록은 남습니다.')){read().weekly=null;save();reset();refresh();showPage('today')}
  }),'link'));
  const days=h('div',{class:'agenda'},...p.active.map((_,j)=>{
   const s=dateAt(p,week,j),x=at(p,s);
   const b=button('',()=>{i=j;all=false;draw();panel.querySelector('.editor').scrollIntoView({block:'nearest'})},'agendaRow');
   b.append(h('span',{},weekday(s)+'  '+md(s)),h('strong',{},(x.letter&&!x.rest?x.letter+'  ':'')+label(x)),h('small',{},x.rest?'—':find(x)?.name||'연결하기'));return b
  }));
  detail.classList.add('editor');
  panel.replaceChildren(h('div',{class:'wo-wrap'},head,h('div',{role:'status',class:'wo-status'},notice||(dirty?'변경 후 저장해 주세요.':'')),settings,note(info),nav,strip(p,week,true),h('div',{class:'columns'},h('div',{},detail,footer),days)));
 }
 function reset(){draft=null;dirty=false;linking=null;notice=''}
 function linked(r){
  if(!linking||linking.p!==draft||linking.rid!==r.id)return;
  linking.slot.id=r.id;linking=null;dirty=true;notice='루틴을 연결했어요. 주간 분할을 저장해 주세요.';showPage('split');draw()
 }
 function front(p,d){
  const block=h('section',{class:'weekBlock'},row(button((p.slots.length===4?'4분할 · 주 '+p.active.filter(Boolean).length+'일 순환':presets[p.type][0])+'  ›',()=>open(),'link'),button('날짜별 기록',()=>showPage('log'),'hint')));
  if(!d){block.append(note(p.start+'부터 시작합니다.'));return block}
  block.append(strip(p,d.week,false),row(text('accent',ordinal(d)+'  '+(d.rest?'':label(d))),button('주간 편집',()=>open(),'link')));
  if(p.type===3&&!d.rest)block.append(note('슈퍼세트 예시 · '+pair(d)));
  return block
 }
 return {open,reset,linked,front,find,bind:id=>{linking.rid=id}};
}
