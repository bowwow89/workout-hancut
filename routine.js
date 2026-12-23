(() => {
  'use strict';
  const routinePanel=document.getElementById('routine-panel'), logPanel=document.getElementById('log-panel');
  if(!routinePanel || !logPanel) return;
  const catalog=Array.isArray(window.workoutCatalog)?window.workoutCatalog:[];
  const groups=['전신',...new Set(catalog.map(e=>e.group)),'기타'];
  const modes={standard:{label:'일반',rest:90},heavy:{label:'고강도 · 180초',rest:180},short:{label:'짧은 휴식 · 45초',rest:45}};
  const key='workout-hancut-v1', skey=key+'-active';
  const clone=x=>JSON.parse(JSON.stringify(x));
  const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  const trim=(s,n=70)=>String(s??'').trim().slice(0,n);
  const num=(n,fallback,min,max)=> n!=='' && n!==null && Number.isFinite(Number(n))?Math.max(min,Math.min(max,Number(n))):fallback;
  const day=s=>/^\d{4}-\d{2}-\d{2}$/.test(s??'')?s:today();
  const mode=x=>Object.hasOwn(modes,x)?x:'standard';
  const freshRoutine=()=>({id:uid(),name:'',group:'전신',mode:'standard',exercises:[]});
  const freshLog=()=>({id:uid(),name:'',date:today(),exercises:[],note:''});
  const validGroup=g=>groups.includes(g)?g:'기타';
  const cleanEx=e=>({name:trim(e?.name),group:validGroup(e?.group),sets:Math.round(num(e?.sets,3,1,30)),reps:Math.round(num(e?.reps,10,1,500)),kg:num(e?.kg,'',0,2000),rest:Math.round(num(e?.rest,90,0,1200))});
  const cleanLogEx=e=>({name:trim(e?.name),group:validGroup(e?.group),rest:Math.round(num(e?.rest,90,0,1200)),target:trim(e?.target,90),sets:(Array.isArray(e?.sets)?e.sets:[]).slice(0,30).map(s=>({reps:num(s?.reps,'',0,500),kg:num(s?.kg,'',0,2000)}))});
  const clean=d=>({weekly:splitCalendar.clean(d?.weekly),
    routines:(Array.isArray(d?.routines)?d.routines:[]).slice(0,200).map(r=>({id:trim(r.id)||uid(),name:trim(r.name),group:validGroup(r.group),mode:mode(r.mode),exercises:(Array.isArray(r.exercises)?r.exercises:[]).slice(0,60).map(cleanEx).filter(e=>e.name)})).filter(r=>r.name),
    logs:(Array.isArray(d?.logs)?d.logs:[]).slice(0,3000).map(r=>({id:trim(r.id)||uid(),date:day(r.date),name:trim(r.name),note:trim(r.note,500),exercises:(Array.isArray(r.exercises)?r.exercises:[]).slice(0,60).map(cleanLogEx).filter(e=>e.name)})).filter(r=>r.name)
  });
  let storageOkay=true,data={routines:[],logs:[]},lastSaved=null,lastActive=null,writeBusy=false;
  try{lastSaved=localStorage.getItem(key);lastActive=localStorage.getItem(skey);if(lastSaved)data=clean(JSON.parse(lastSaved));}catch(_){storageOkay=false;}
  // Serialize same-origin write actions and refuse to overwrite changes from a stale tab.
  const conflictMessage='다른 탭에서 운동 기록이나 계획이 변경됐어요. 기존 기록을 보호하기 위해 이번 저장은 중단했어요. 현재 입력을 따로 메모한 뒤 다른 탭을 닫고 새로고침해 주세요.';
  function guard(action,{quiet=false}={}){
    if(writeBusy)return;
    const run=()=>{
      try{
        if(localStorage.getItem(key)!==lastSaved||localStorage.getItem(skey)!==lastActive){
          if(!quiet)alert(conflictMessage);
          return;
        }
      }catch(_){storageOkay=false;if(!quiet)alert('브라우저 저장 공간을 확인할 수 없어. 현재 입력을 먼저 메모해 주세요.');return;}
      action();
    };
    writeBusy=true;
    if(navigator.locks?.request){
      navigator.locks.request(key+'-write',run).catch(()=>{if(!quiet)alert('저장하지 못했어요. 입력을 확인해 주세요.');}).finally(()=>{writeBusy=false});
    }else{
      try{run();}finally{writeBusy=false;}
    }
  }
  let routine=freshRoutine(),log=freshLog(),rMessage='',lMessage='',historyDate='',timerEnd=0,timerId=null;
  function save(){try{const value=JSON.stringify(data);localStorage.setItem(key,value);lastSaved=value;storageOkay=true;return true;}catch(_){storageOkay=false;return false;}}
  function h(tag,attrs={},...kids){
    const e=document.createElement(tag);
    for(const [k,v] of Object.entries(attrs)){
      if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false && v!=null)e.setAttribute(k,v===true?'':String(v));
    }
    e.append(...kids.flat());return e;
  }
  const text=(cls,t)=>h('p',{class:cls},t);
  const btn=(t,fn,cls='wo-btn')=>h('button',{class:cls,type:'button',onclick:fn},t);
  const box=(title,...kids)=>h('section',{class:'wo-card'},h('h3',{},title),...kids);
  const warning=()=>storageOkay?null:text('wo-notice','이 브라우저에 저장할 수 없어. 닫기 전에 아래에서 백업 파일을 받아둬.');
  function inp(label,value,fn,opts={}){
    const a=h('input',{...opts,value});a.addEventListener('input',()=>fn(a.value));return h('label',{class:'wo-field'},h('span',{},label),a);
  }
  function select(label,options,value,fn){
    const a=h('select',{},...options.map(([k,t])=>h('option',{value:k},t)));a.value=value;
    a.addEventListener('change',()=>fn(a.value));return h('label',{class:'wo-field'},h('span',{},label),a);
  }
  const vals=xs=>xs.map(x=>[x,x]);
  const actions=(...children)=>h('div',{class:'wo-actions'},...children);
  const status=t=>h('div',{class:'wo-status',role:'status'},t);
  function addPicker(add,g='전신'){
    const options=catalog.filter(x=>g==='전신'||x.group===g);
    const pick=h('select',{'aria-label':'가이드 운동 선택'},h('option',{value:''},'목록에서 선택'),...options.map(x=>h('option',{value:x.id},x.name)));
    const custom=h('input',{type:'text',placeholder:'예: 레그 프레스',maxlength:70,'aria-label':'직접 입력할 운동 이름'});
    const warn=status('');
    function insert(ex){const message=add(ex);if(message)warn.textContent=message;}
    return h('div',{class:'wo-add'},
      h('div',{class:'wo-addline'},pick,btn('목록 운동 추가',()=>{const e=options.find(x=>x.id===pick.value);if(e)insert(e);else warn.textContent='운동을 먼저 선택해줘.';})),
      h('div',{class:'wo-addline'},custom,btn('직접 추가',()=>{const name=trim(custom.value);if(name)insert({name,group:g==='전신'?'기타':g});else warn.textContent='운동 이름을 적어줘.';})),warn);
  }
  function routineRow(ex,i){
    return h('section',{class:'wo-ex'},h('div',{class:'wo-rowhead'},h('strong',{},ex.name),h('span',{class:'wo-muted'},ex.group),btn('빼기',()=>{routine.exercises.splice(i,1);drawRoutine();},'wo-btn wo-small')),
      h('div',{class:'wo-fields wo-four'},inp('세트',ex.sets,v=>ex.sets=v,{type:'number',min:1,max:30,inputmode:'numeric'}),inp('목표 횟수',ex.reps,v=>ex.reps=v,{type:'number',min:1,max:500,inputmode:'numeric'}),inp('목표 무게 (kg)',ex.kg,v=>ex.kg=v,{type:'number',step:'any',min:0,max:2000,inputmode:'decimal',placeholder:'맨몸은 비워두기'}),inp('휴식 (초)',ex.rest,v=>ex.rest=v,{type:'number',min:0,max:1200,inputmode:'numeric'})));
  }
  function logFromRoutine(r){
    start(r);
  }
  function saveRoutine(){guard(()=>{
    if(!trim(routine.name)||!routine.exercises.length){rMessage='루틴 이름을 적고 운동을 하나 이상 넣어줘.';drawRoutine();return;}
    routine={...routine,name:trim(routine.name),exercises:routine.exercises.map(cleanEx)};
    const i=data.routines.findIndex(r=>r.id===routine.id);
    if(i<0&&data.routines.length>=200){rMessage='루틴은 최대 200개까지 저장할 수 있어.';drawRoutine();return;}
    if(i<0)data.routines.unshift(clone(routine));else data.routines[i]=clone(routine);
    rMessage=save()?'루틴 저장했어.':'현재 화면에만 저장됐어. 백업을 받아줘.';drawRoutine();weekly.linked(routine);
  });}
  function drawRoutine(){
    const edit=h('div',{class:'wo-fields'},inp('루틴 이름',routine.name,v=>routine.name=v,{maxlength:70,placeholder:'예: 월요일 등·이두'}),select('묶을 부위',vals(groups),routine.group,v=>{routine.group=v;drawRoutine();}),select('휴식 프리셋',Object.entries(modes).map(([k,v])=>[k,v.label]),routine.mode,v=>{routine.mode=v;drawRoutine();}));
    const preset=actions(text('wo-muted','새 운동 휴식 '+modes[routine.mode].rest+'초'),btn('전체 적용',()=>{for(const e of routine.exercises)e.rest=modes[routine.mode].rest;drawRoutine();},'wo-btn wo-small'));
    const savedList=h('div',{class:'wo-stack'},...data.routines.map(r=>h('div',{class:'wo-saved'},h('div',{},h('strong',{},r.name),text('wo-muted',r.group+' · '+r.exercises.length+'개 운동')),actions(btn('기록 시작',()=>logFromRoutine(r),'wo-btn wo-primary'),btn('수정',()=>{routine=clone(r);rMessage='';drawRoutine();}),btn('삭제',()=>guard(()=>{if(confirm('이 루틴을 삭제할까? 기존 기록은 남아.')){data.routines=data.routines.filter(x=>x.id!==r.id);if(routine.id===r.id)routine=freshRoutine();save();rMessage='루틴을 삭제했어.';drawRoutine();}}))))));
    routinePanel.replaceChildren(h('div',{class:'wo-wrap'},h('h2',{},'내 루틴'),...(warning()?[warning()]:[]),
      box(data.routines.some(r=>r.id===routine.id)?'저장한 루틴 수정':'새 루틴',edit,preset,...routine.exercises.map(routineRow),addPicker(ex=>{if(routine.exercises.length>=60)return '운동은 루틴당 60개까지 넣을 수 있어.';routine.exercises.push({...ex,sets:3,reps:10,kg:'',rest:modes[routine.mode].rest});drawRoutine();},routine.group),
      actions(btn('루틴 저장',saveRoutine,'wo-btn wo-primary'),btn('이 루틴 기록하기',()=>{if(!trim(routine.name)||!routine.exercises.length){rMessage='루틴 이름과 운동을 먼저 넣어줘.';drawRoutine();return;}logFromRoutine({...routine,name:trim(routine.name),exercises:routine.exercises.map(cleanEx)});}),btn('새로 쓰기',()=>{routine=freshRoutine();rMessage='';drawRoutine();})),status(rMessage)),
      box('저장한 루틴',data.routines.length?savedList:text('wo-muted','아직 저장한 루틴이 없어.'))));
  }
  function restCount(sec){
    if(timerId)clearInterval(timerId);
    timerEnd=Date.now()+sec*1000;
    function tick(){const c=logPanel.querySelector('[data-workout-timer]');const left=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));if(c)c.textContent=left?'휴식 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'휴식 끝';
      if(!left){clearInterval(timerId);timerId=null;timerEnd=0;}}
    tick();if(timerEnd)timerId=setInterval(tick,250);
  }
  function logRow(ex,i){
    const timerBtn=btn(ex.rest>0?'휴식 '+ex.rest+'초 시작':'휴식 없음',()=>{if(ex.rest)restCount(ex.rest);},'wo-btn wo-small');timerBtn.disabled=!ex.rest;
    return h('section',{class:'wo-ex'},h('div',{class:'wo-rowhead'},h('strong',{},ex.name),h('span',{class:'wo-muted'},ex.group),btn('빼기',()=>{log.exercises.splice(i,1);drawLog();},'wo-btn wo-small')),
      ...(ex.target?[text('wo-muted','세트당 목표: '+ex.target)]:[]),
      h('div',{class:'wo-stack'},...ex.sets.map((s,j)=>h('div',{class:'wo-set'},h('strong',{},(j+1)+'세트'),inp('실제 횟수',s.reps,v=>s.reps=v,{type:'number',min:0,max:500,inputmode:'numeric'}),inp('실제 무게 (kg)',s.kg,v=>{s.kg=v;s.copied=false;},{type:'number',min:0,max:2000,step:'any',inputmode:'decimal'}),btn('빼기',()=>{ex.sets.splice(j,1);drawLog();},'wo-btn wo-small')))),
      actions(btn('세트 추가',()=>{if(ex.sets.length<30){const prev=ex.sets.at(-1);ex.sets.push({reps:'',kg:prev?.kg??'',copied:true});drawLog();}},'wo-btn wo-small'),timerBtn));
  }
  function saveLog(){guard(()=>{
    const exercises=log.exercises.map(e=>cleanLogEx({...e,sets:e.sets.filter(s=>s.reps!==''||(!s.copied&&s.kg!==''))})).filter(e=>e.sets.length);
    if(!exercises.length){lMessage='완료한 세트의 실제 횟수나 무게를 하나 이상 적어줘.';drawLog();return;}
    if(!log.date){lMessage='기록 날짜를 선택해줘.';drawLog();return;}
    const item={...log,date:day(log.date),name:trim(log.name)||'운동 기록',exercises,note:trim(log.note,500)};
    const i=data.logs.findIndex(d=>d.id===item.id);
    if(i<0&&data.logs.length>=3000){lMessage='기록 한도에 도달했어. 백업 후 불필요한 기록을 지워줘.';drawLog();return;}
    if(i<0)data.logs.unshift(clone(item));else data.logs[i]=clone(item);
    log=clone(item);lMessage=save()?'운동 기록 저장했어.':'현재 화면에만 저장됐어. 백업을 받아줘.';drawLog();
  });}
  function backup(){
    const url=URL.createObjectURL(new Blob([JSON.stringify({format:key,...data},null,2)],{type:'application/json'}));const a=h('a',{href:url,download:'운동한컷-백업-'+today()+'.json'});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function restore(e){
    const file=e.target.files?.[0];if(!file)return;
    try{
      if(file.size>8*1024*1024)throw new Error();
      const d=JSON.parse(await file.text());if(d.format!==key||!Array.isArray(d.routines)||!Array.isArray(d.logs))throw new Error();
      if(!confirm('백업을 불러오면 현재 루틴, 운동 기록, 주간 계획을 모두 백업 내용으로 교체해요. 합치지 않으며 진행 중인 운동도 종료돼요. 먼저 현재 데이터를 백업했나요? 계속할까요?')){e.target.value='';return;}
      guard(()=>{weekly.reset();data=clean(d);routine=freshRoutine();log=freshLog();rMessage='';lMessage=save()?'백업을 불러왔어.':'백업을 열었지만 브라우저에는 저장되지 않았어.';
      stopSession();drawRoutine();drawLog();});e.target.value='';
    }catch(_){lMessage='이 사이트에서 만든 JSON 백업 파일을 선택해줘.';drawLog();}
  }
  function drawLog(){
    const filter=inp('날짜로 찾기',historyDate,v=>{historyDate=v;renderHistory();},{type:'date'});
    const history=h('div',{class:'wo-stack'});
    function renderHistory(){
      const recent=data.logs.filter(d=>!historyDate||d.date===historyDate).sort((a,b)=>b.date.localeCompare(a.date));
      history.replaceChildren(...(recent.length?recent.map(d=>h('div',{class:'wo-saved'},h('div',{},h('strong',{},d.name),text('wo-muted',d.date+' · '+d.exercises.filter(e=>e.sets.length).length+'개 운동 · '+d.exercises.reduce((n,x)=>n+x.sets.length,0)+'세트'),...d.exercises.filter(e=>e.sets.length).map(e=>text('wo-muted',e.name+'  '+e.sets.map(fmt).join(' / ')))),actions(btn('수정',()=>guard(()=>{if(session?.id===d.id)stopSession();log=clone(d);lMessage='이 날짜의 기록을 수정하는 중이야.';drawLog();logPanel.scrollIntoView({block:'start'});})),btn('오늘 다시 하기',()=>{log={...clone(d),id:uid(),date:today(),note:'',exercises:d.exercises.filter(e=>e.sets.length).map(e=>({...e,target:'지난 기록 참고',sets:e.sets.map(s=>({reps:'',kg:s.kg,copied:true}))}))};lMessage='지난 무게만 가져왔어. 오늘 실제 횟수를 적어줘.';drawLog();logPanel.scrollIntoView({block:'start'});}),btn('삭제',()=>guard(()=>{if(confirm('이 날짜의 운동 기록을 삭제할까?')){data.logs=data.logs.filter(q=>q.id!==d.id);if(log.id===d.id)log=freshLog();if(session?.id===d.id)stopSession();save();lMessage='기록을 삭제했어.';drawLog();}}))))):[text('wo-muted','이 날짜에 저장된 기록이 없어.')]));
    }
    renderHistory();
    const routineSelect=select('루틴 불러오기',[['','저장한 루틴 선택'],...data.routines.map(r=>[r.id,r.name])],'',v=>{const r=data.routines.find(x=>x.id===v);if(r)logFromRoutine(r);});
    const note=h('textarea',{maxlength:500,rows:2,placeholder:'컨디션이나 다음에 바꿀 점',oninput:e=>log.note=e.target.value},log.note);
    const timer=h('output',{class:'wo-timer','data-workout-timer':true,'aria-label':'휴식 타이머'},timerEnd>Date.now()?'휴식 중':'');
    logPanel.replaceChildren(h('div',{class:'wo-wrap'},h('h2',{},'운동 기록'),text('wo-lead','계획은 루틴에, 실제로 한 무게와 횟수는 여기에 남겨.'),...(warning()?[warning()]:[]),
      box(data.logs.some(x=>x.id===log.id)?'저장한 운동 기록 수정':'오늘 운동 적기',h('div',{class:'wo-fields'},inp('날짜',log.date,v=>log.date=v,{type:'date',required:true}),inp('기록 이름',log.name,v=>log.name=v,{maxlength:70,placeholder:'예: 등 운동'}),routineSelect),timer,...log.exercises.map(logRow),
      addPicker(ex=>{if(log.exercises.length>=60)return '운동은 기록당 60개까지 넣을 수 있어.';log.exercises.push({...ex,rest:90,target:'',sets:[{reps:'',kg:''}]});drawLog();}),
      h('label',{class:'wo-field'},h('span',{},'메모 (선택)'),note),actions(btn('운동 기록 저장',saveLog,'wo-btn wo-primary'),btn('새 기록',()=>{log=freshLog();lMessage='';drawLog();})),status(lMessage)),
      box('지난 기록',filter,history),
      box('내 브라우저에 저장',text('wo-muted','다른 기기와 자동으로 동기화되지 않아. 기기를 바꿀 땐 파일로 백업하고 불러와.'),actions(btn('JSON 백업 다운로드',backup),h('label',{class:'wo-btn wo-upload'},'백업 불러오기',h('input',{type:'file',accept:'application/json,.json',onchange:restore,'aria-label':'백업 파일 고르기'}))))));

    const wrap=logPanel.firstChild, editor=wrap.querySelector('.wo-card');
    wrap.querySelector('.wo-lead').replaceWith(status(lMessage),h('details',{open:!!log.name||!!log.exercises.length},h('summary',{},log.name?'기록 수정':'직접 기록하기'),editor));
  }
const home=$('today-panel');
const fmt=s=>(s.kg===''?'':s.kg+' kg × ')+(s.reps===''?'횟수 미입력':s.reps+'회');
const starter={name:'상체 기본 루틴',group:'상체',exercises:['row','push','curl'].map(id=>cleanEx(catalog.find(x=>x.id===id)))};
let session=null,deadline=0,selected=0;
try{session=JSON.parse(lastActive);if(session?.date!==today()||!session.plan?.length||!session.plan[session.index]||session.order?.length&&!data.logs.some(l=>l.id===session.id))session=null}catch{}
function persist(){try{const value=session?JSON.stringify(session):null;if(value===null)localStorage.removeItem(skey);else localStorage.setItem(skey,value);lastActive=value}catch{storageOkay=false}}
function stopSession(){session=null;deadline=0;persist()}
function start(r){guard(()=>{
 if(!r.exercises.length)return;
 if(session&&!confirm('진행 중인 운동을 마치고 시작할까요? 완료한 세트는 기록에 남아요.'))return;
 session={id:uid(),date:today(),name:r.name,plan:r.exercises.map(cleanEx),index:0};
 deadline=0;persist();showPage('today');refresh()
});}
function tickQuick(){
 const b=$('clock');if(!b)return;
 const sec=Math.ceil((deadline-Date.now())/1000);
 b.textContent=sec>0?'휴식 '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+'   ×':deadline?'휴식 끝 · 다시 시작':'휴식 '+b.dataset.seconds+'초';
}
setInterval(tickQuick,300);
const mainBtn=(t,f)=>btn(t,f,'go');
function refresh(){
 const now=new Date();
 document.querySelector('time').textContent=now.toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'});
 const week=h('div',{class:'week'});
 for(let i=0;i<7;i++){
 const d=new Date();d.setDate(now.getDate()-(now.getDay()+6)%7+i);
 const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,0),String(d.getDate()).padStart(2,0)].join('-');
 const b=btn('월화수목금토일'[i],()=>{historyDate=date;drawLog();showPage('log')},date===today()?'current':'');
 b.append(h('strong',{},d.getDate()));if(data.logs.some(l=>l.date===date))b.classList.add('marked');week.append(b)
 }
 const plans=data.routines.filter(r=>r.exercises.length);
 const p=data.weekly,d=splitCalendar.at(p,today());
 const linked=d&&!d.rest&&weekly.find(d);
 const top=p?weekly.front(p,d):week;
 if(!session&&d&&(d.rest||!linked)){
  const body=h('div',{class:'restBox'},h('h2',{},d.rest?'오늘은 휴식일':'오늘의 운동'),text('wo-muted',d.rest?'오늘은 쉬어 가세요. 운동 순번은 다음 운동일에 이어집니다.':splitCalendar.label(d)+' 루틴을 선택하거나 새로 만들어 주세요.'),mainBtn(d.rest?'주간 계획 보기':'루틴 연결하기',()=>weekly.open()));
  home.replaceChildren(...(warning()?[warning()]:[]),top,body);return
 }
 const r=linked||plans[selected]||plans[0]||starter;
 const list=session?.plan||r.exercises;
 const item=session&&data.logs.find(l=>l.id===session.id);
 const count=i=>item?.exercises[i]?.sets.length||0;
 const total=list.reduce((a,e)=>a+e.sets,0),done=list.reduce((a,e,i)=>a+count(i),0);
 const queue=h('div',{class:'queue'},h('div',{class:'split'},h('h3',{},session?'운동 순서':'오늘의 운동'),btn(session?done+' / '+total+'세트':'루틴 편집  ›',()=>{if(session){showPage('log');drawLog()}else{routine=clone(r);if(!routine.id){routine.id=uid();routine.mode='standard';routine.group='전신'}drawRoutine();showPage('routine')}},'link')));
 list.forEach((e,i)=>{
 const id=catalog.find(c=>c.name===e.name)?.id;
 const b=btn('',()=>session?guard(()=>{session.index=i;persist();refresh();scrollTo(0,0)}):start({...r,exercises:list.slice(i).concat(list.slice(0,i))}),'line');
 b.append(h('em',{},count(i)>=e.sets?'✓':String(i+1).padStart(2,'0')),h('div',{},h('strong',{},e.name),text('',(session?count(i)+' / ':'')+e.sets+'세트 · '+fmt(e))));
 if(count(i)>=e.sets)b.classList.add('done');
 if(session?.index===i)b.classList.add('here');
 queue.append(h('div',{class:'split row'},b,id?btn(id==='row'?'자세 비교':'자세 보기',()=>guideFor(id),'hint'):h('span',{},e.group)))
 });
 let card;
 if(!session){
 card=h('div',{class:'cover'},h('small',{},plans.length?'내 루틴':'추천 루틴'),h('h1',{},r.name),text('',list.length+'개 운동   ·   총 '+total+'세트'),mainBtn('▶　오늘 운동 시작',()=>start(r)));
 if(!linked&&plans.length>1)card.prepend(select('루틴 선택',plans.map((p,i)=>[i,p.name]),plans.indexOf(r),v=>{selected=+v;refresh()}));
 }else{
 const s=session,i=s.index,e=list[i],n=count(i);
 const prev=item?.exercises[i]?.sets.at(-1)||data.logs.filter(l=>l.id!==s.id&&l.date<=today()).sort((a,b)=>b.date.localeCompare(a.date)).flatMap(l=>l.exercises).find(x=>x.name===e.name&&x.sets.length)?.sets.at(-1);
 const input=(label,v,step,max)=>{
 const a=h('input',{type:'number',min:step===1?1:0,max,step:'any',inputmode:step===1?'numeric':'decimal',value:v,placeholder:'맨몸','aria-label':label});
 function inc(k){a.value=Math.max(+a.min,Math.min(max,Math.round((+a.value+k)*100)/100))}
 return h('div',{class:'number'},label,h('div',{},btn('−',()=>inc(-step),'step'),a,btn('+',()=>inc(step),'step')))
 };
 const kg=input('무게 (kg)',prev?.kg??e.kg,2.5,2000),reps=input('횟수',prev?.reps||e.reps,1,500);
 const last=s.order?.at(-1)??i;
 const seconds=list[last].rest;
 const clock=btn('',()=>{deadline=deadline>Date.now()?0:Date.now()+1000*seconds;tickQuick()},'hint');clock.id='clock';clock.dataset.seconds=seconds;
 const finish=()=>guard(()=>{if(!done){stopSession();refresh();return}stopSession();historyDate='';log=freshLog();drawLog();refresh();showPage('log')});
 function record(){guard(()=>{
 const k=kg.querySelector('input'),a=reps.querySelector('input');
 if(!k.reportValidity()||!a.reportValidity()||!Number.isInteger(+a.value)||+a.value<1)return alert('무게와 횟수를 확인해 주세요.');
 if(!item&&data.logs.length>=3000)return alert('기록 한도에 도달했어요. 백업 후 이전 기록을 정리해 주세요.');
 const l=item||{id:s.id,name:s.name,date:s.date,note:'',exercises:list.map(x=>cleanLogEx({...x,target:fmt(x),sets:[]}))};
 if(!item)data.logs.unshift(l);
 l.exercises[i].sets.push({kg:k.value===''?'':+k.value,reps:+a.value});
 deadline=0;(s.order??=[]).push(i);
 if(n+1>=e.sets){const j=list.findIndex((x,j)=>l.exercises[j].sets.length<x.sets);if(j>=0)s.index=j}
 save();persist();drawLog();refresh()
 });}
 const rest=done&&seconds?clock:'';
 card=h('div',{class:'live'},h('div',{class:'split'},h('small',{},s.name),btn('운동 마치기',finish,'link')),
 h('progress',{value:done,max:total}),h('h1',{},e.name),text('prev',prev?'직전  '+fmt(prev):'목표  '+fmt(e)),h('div',{class:'numbers'},kg,reps),
 n<e.sets?mainBtn((n+1)+' / '+e.sets+' 세트 완료',record):mainBtn(done===total?'기록 확인하기':'다음 운동',()=>{if(done===total)finish();else guard(()=>{s.index=list.findIndex((x,j)=>count(j)<x.sets);persist();refresh()})}),
 h('div',{class:'split'},rest,done?btn('마지막 세트 취소',()=>guard(()=>{s.index=last;s.order?.pop();deadline=0;persist();item.exercises[last].sets.pop();if(done===1)data.logs=data.logs.filter(x=>x.id!==s.id);save();drawLog();refresh()}),'link'):done?'저장 완료 ✓':''));
 }
 home.replaceChildren(...(warning()?[warning()]:[]),...(session?[]:[top]),h('div',{class:'layout'},card,h('div',{},queue,...(session?[]:[btn('＋  새 루틴 만들기',()=>{routine=freshRoutine();drawRoutine();showPage('routine')},'new')]))));tickQuick()
}
const weekly=installSplit({h,btn,text,select,actions,today,read:()=>data,save,guard,refresh,clone,catalog,create:(name,list)=>{
 routine={...freshRoutine(),name,group:list.length===1?list[0].group:'전신',exercises:list.map(cleanEx)};
 weekly.bind(routine.id);rMessage='루틴을 저장한 다음 주간 분할도 저장해 주세요.';drawRoutine();showPage('routine')
}});
window.openWeekly=()=>weekly.open();
window.refreshToday=refresh;
let renderedDate=today();
function checkDate(){
 if(renderedDate!==today()){
 renderedDate=today();if(session&&session.date!==renderedDate)guard(()=>{stopSession();refresh()},{quiet:true});else refresh()
 }
}
document.addEventListener('visibilitychange',checkDate);setInterval(checkDate,30000);
if(location.hash==='#split')weekly.open();
drawRoutine();drawLog();refresh();if(!['guide','routine','log','row','split'].includes(location.hash.slice(1)))showPage('today');


})();