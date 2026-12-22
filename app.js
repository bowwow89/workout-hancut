'use strict';
const rows=[["shrug","승모근","덤벨 슈러그","Dumbbell Shrug","덤벨","윗승모근","어깨를 위로, 팔은 그대로.","팔을 몸 옆에 편하게 두고 시선은 정면. 어깨를 귀 쪽으로 곧게 올린 뒤 천천히 내려.","목을 움직이지 않고 어깨만 올라갈 수 있는 범위. 위에서 잠깐 멈춘 뒤 시작 위치까지 내려.","팔꿈치를 굽혀 덤벨을 들어 올리거나 어깨를 뒤로 돌리지 않기.","dj2Gm628kas","Muscle & Strength","https://www.muscleandstrength.com/exercises/dumbbell-shrugs.html"],["push","가슴","푸시업","Push-up","맨몸","가슴 · 삼두 · 앞어깨","가슴과 골반이 같이 움직여야 해.","손을 어깨보다 약간 넓게 놓고, 배에 힘을 줘 몸통을 일자로 유지해.","허리가 처지지 않는 깊이까지만 가슴을 내리고, 바닥을 밀어 돌아와.","엉덩이가 먼저 올라가면 높은 벤치나 벽에서 시작하기.","WDIpL0pjun0","NASM"],["row","등","원암 덤벨 로우","One-arm Dumbbell Row","덤벨 · 벤치","광배근 · 등 중앙","덤벨보다 팔꿈치를 뒤로 보낸다고 생각해.","벤치에 한 손을 지지하고 등을 편 채 몸통이 돌아가지 않게 잡아.","아래에서 팔이 자연스럽게 펴지는 지점부터, 팔꿈치가 몸통 옆으로 오는 지점까지.","덤벨을 높이 올리려고 상체를 비틀거나 어깨를 으쓱하지 않기.","ZRSGpBUVcNw","PureGym","https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/"],["raise","어깨","덤벨 레터럴 레이즈","Dumbbell Lateral Raise","덤벨","옆어깨","손보다 팔꿈치가 바깥으로 간다고 생각해.","팔꿈치를 살짝 굽힌 채 팔을 몸보다 약간 앞쪽에서 옆으로 들어.","반동 없이 올릴 수 있는 범위, 보통 어깨 높이 부근까지만. 불편하면 더 낮게.","어깨를 귀 쪽으로 끌어올리거나 몸을 흔들지 않기.","XPPfnSEATJA","NASM"],["curl","팔","덤벨 컬","Dumbbell Curl","덤벨","이두근","팔꿈치를 옆구리 가까이에 두고 접어.","손목을 꺾지 말고, 몸통을 세운 채 팔꿈치만 천천히 굽혀.","아래에서 팔을 편안하게 펴고 팔꿈치가 앞으로 밀리기 전까지 올려.","허리를 젖히면서 덤벨을 던지듯 올리지 않기.","vimeo:756794078","Muscle & Strength","https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675"],["squat","하체","고블릿 스쿼트","Goblet Squat","덤벨 또는 케틀벨","앞허벅지 · 엉덩이","발바닥 전체로 바닥을 밀어.","중량은 가슴 가까이. 무릎이 발끝과 같은 방향을 보게 엉덩이를 내려.","뒤꿈치가 뜨거나 허리 자세가 무너지기 전까지. 깊이는 각자 달라.","무릎이 안으로 모이거나 발뒤꿈치가 들리는 깊이까지 억지로 내려가지 않기.","nfX7IFK9UNI","NASM"],["bridge","둔근","글루트 브리지","Glute Bridge","맨몸 · 매트","엉덩이","허리가 아니라 엉덩이로 골반을 들어.","누워서 무릎을 굽히고 발을 바닥에 둬. 갈비뼈를 들지 않고 발로 바닥을 눌러.","옆에서 봤을 때 어깨·엉덩이·무릎이 대략 일직선이 되는 지점까지.","높이를 욕심내 허리를 뒤로 꺾지 않기.","Z3cY3d3BBo4","NASM"],["deadbug","코어","데드버그","Dead Bug","맨몸 · 매트","복부 · 몸통 안정","팔과 다리를 내릴 때 허리가 뜨지 않게.","누워서 팔은 위로, 무릎은 들어 올려. 숨을 내쉬며 반대쪽 팔과 다리를 천천히 뻗어.","허리 자세가 변하기 직전까지만. 어렵다면 무릎을 굽힌 채 뒤꿈치만 바닥에 톡.","팔이나 발을 바닥에 닿게 하려고 허리를 과하게 띄우지 않기.","bxn9FBrt4-A","NASM"]];
const custom = {shrug:'media/shrug.mp4'}; // Optional local media entries, keyed by exercise id.
window.workoutCatalog = rows.map(([id,group,name])=>({id,group,name}));
const groups=['전체','승모근','가슴','등','어깨','팔','하체','둔근','코어'];
const $=(x)=>document.getElementById(x);
const el=(name,attrs={},...kids)=>{const e=document.createElement(name);for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);e.append(...kids);return e;};
const state={group:'전체',query:'',id:'row'};
const matches=()=>rows.filter(r=>(state.group==='전체'||r[1]===state.group)&&[r[1],r[2],r[3],r[4],r[5]].join(' ').toLowerCase().includes(state.query.toLowerCase().trim()));
function filters(){ $('filters').replaceChildren(...groups.map(x=>{const b=el('button',{class:'pill',type:'button','aria-pressed':String(x===state.group)},x);b.onclick=()=>{state.group=x;state.query='';$('search').value='';sync(true);filters();$('filters').querySelector('[aria-pressed=true]').focus();};return b;}));}
function sync(update=true,keepFocus=false){const items=matches();if(!items.some(r=>r[0]===state.id))state.id=items[0]?.[0]??'';$('list').replaceChildren(...items.map(r=>{const b=el('button',{type:'button',class:'pick','aria-current':String(r[0]===state.id),'data-id':r[0]},r[2],el('span',{},r[1]));b.onclick=()=>{state.id=r[0];sync(true,true);if(matchMedia('(max-width: 720px)').matches)$('detail').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};return b;}));if(!items.length)$('list').append(el('div',{class:'sub'},'검색 결과 없음'));if(update)render(items.find(r=>r[0]===state.id));if(keepFocus)$('list').querySelector('[aria-current=true]')?.focus({preventScroll:true});}
const embed=(id)=>id.startsWith('vimeo:')?'https://player.vimeo.com/video/'+id.slice(6)+'?autoplay=1&dnt=1':'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
const watch=(id)=>id.startsWith('vimeo:')?'https://vimeo.com/'+id.slice(6):'https://www.youtube.com/watch?v='+id;
const out=(url,label)=>el('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label);
function render(r){const d=$('detail');if(!r){d.replaceChildren(el('p',{class:'notice'},'다른 운동 이름이나 부위를 검색해봐.'));return;}
const [id,group,name,en,gear,muscle,focus,how,range,avoid,vid,publisher,source]=r;
const h=el('header',{class:'head'},el('div',{class:'over'},group+' · '+gear),el('h2',{},name),el('p',{class:'sub'},en+' · '+muscle));
const player=el('div',{class:'player'});
const tools=el('div',{class:'tools'});let local=Boolean(custom[id]);
const choose=()=>{const b=el('button',{type:'button'},local?'짧은 시범 재생':'시범 영상 재생');player.replaceChildren(el('div',{class:local?'poster local':'poster'},b,el('span',{},local?'힉스필드 동작 모델 · 실제 시범도 제공':publisher+' 시범')));b.onclick=()=>{if(local){const v=el('video',{src:custom[id],controls:'',playsinline:'',loop:'',preload:'metadata','aria-label':name+' 힉스필드 시범'});v.addEventListener('error',()=>{player.replaceChildren(el('p',{class:'notice'},'짧은 시범을 열지 못했어. 실제 시범을 선택해줘.'));});player.replaceChildren(v);v.play().catch(()=>{});}else{player.replaceChildren(el('iframe',{src:embed(vid),title:name+' 실제 시범',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:'',referrerpolicy:'strict-origin-when-cross-origin'}));}};};
function controls(){tools.replaceChildren();if(custom[id]){for(const [mode,label] of [[true,'힉스필드 시범'],[false,'실제 시범']]){const b=el('button',{type:'button',class:'act'+(mode===local?' active':''),'aria-pressed':String(mode===local)},label);b.onclick=()=>{local=mode;choose();controls();tools.querySelector('[aria-pressed=true]')?.focus();};tools.append(b);}}tools.append(out(watch(vid),'실제 시범 원본 열기'));}
choose();controls();const copy=el('div',{class:'details'},el('p',{class:'focus'},focus),el('dl',{class:'notes'},...([['동작 요령',how],['가동범위',range],['이건 피하기',avoid]].map(([k,v])=>el('div',{},el('dt',{},k),el('dd',{},v))))),el('p',{class:'source'},'참고: ',out(source||watch(vid),source&&id==='row'?'ACE 자세 가이드':source&&id==='curl'?'Mayo Clinic 자세 가이드':publisher)));
const demo=el('details',{},el('summary',{},'시범 영상 보기'),player);
d.replaceChildren(h,window.workoutMuscleMap(id));
if(id==='row')d.append(window.workoutRowCompare());
d.append(demo,tools,copy);
demo.open=id!=='row';}
function guideFor(id){
 state.group='전체';state.id=id;state.query='';$('search').value='';filters();sync();showPage('guide');
 if(matchMedia('(max-width:720px)').matches)$('detail').scrollIntoView()
}
$('search').addEventListener('input',e=>{state.query=e.target.value;sync();});filters();sync();

function showPage(view, {top=true}={}) {
  if(!['today','guide','routine','log','split'].includes(view))view='guide';
  for(const k of ['today','guide','routine','log','split'])$(k+'-panel').hidden=k!==view;
  for(const b of document.querySelectorAll('[data-view]')) {
    const active=b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
  }
  if(view!=='guide'){$('detail').querySelectorAll('video').forEach(v=>v.pause());
    const iframe=$('detail').querySelector('iframe');if(iframe)render(rows.find(r=>r[0]===state.id));}
  if(top)window.scrollTo(0,0);
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{if(b.dataset.view==='split')return window.openWeekly();showPage(b.dataset.view);if(b.dataset.view==='today')window.refreshToday?.()};
window.addEventListener('workout:show-log',()=>showPage('log'));
function openLink(){
  const value=location.hash.slice(1);if(value==='split'&&window.openWeekly)return window.openWeekly();
  if(['today','guide','routine','log','split'].includes(value))showPage(value,{top:false});
  if(value==='row'){
    showPage('guide',{top:false});state.group='등';state.id='row';state.query='';
    $('search').value='';filters();sync();
  }
}
window.addEventListener('hashchange',openLink);openLink();
