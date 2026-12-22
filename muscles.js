'use strict';
(() => {
const M={
 shrug:{back:[{main:['traps'],other:['levator']}],label:'윗승모근',other:'견갑거근',cue:'목 뒤에서 어깨 꼭대기로 이어지는 쪽. 팔로 당기지 말고 어깨 자체를 위로 올려.'},
 push:{front:[{main:['pec'],other:['delts']}],back:[{main:[],other:['triceps']}],label:'대흉근',other:'삼두근 · 앞어깨',cue:'손으로 바닥을 밀어 가슴과 골반을 함께 올려. 어깨만 앞서지 않게.'},
 row:{back:[{main:['lats'],other:['midback','reardelt']}],label:'광배근',other:'등 중앙 · 뒤어깨',cue:'당기는 팔의 겨드랑이 뒤쪽에서 등 옆까지. 그쪽을 짧게 조인다는 느낌으로 팔꿈치를 골반 쪽으로 보내.'},
 raise:{front:[{main:['delts'],other:[]}],label:'옆어깨',other:'',cue:'어깨 옆 볼록한 부분. 목 쪽이 먼저 긴장하면 중량이나 높이를 줄여.'},
 curl:{front:[{main:['biceps'],other:['forearm']}],label:'이두근',other:'전완',cue:'팔 앞쪽이 접히는 느낌. 손목 꺾기보다 팔꿈치를 굽혀.'},
 squat:{front:[{main:['quads'],other:['adduct']}],back:[{main:['glutes'],other:[]}],label:'앞허벅지 · 엉덩이',other:'허벅지 안쪽',cue:'발바닥 전체로 밀면서 무릎과 엉덩이가 같이 펴지게 해.'},
 bridge:{back:[{main:['glutes'],other:['ham']}],label:'큰볼기근',other:'뒤허벅지',cue:'엉덩이를 조여 골반을 올려. 허리를 꺾어서 높이를 더 만들지 마.'},
 deadbug:{front:[{main:['abs'],other:['obliq']}],label:'복부',other:'옆구리',cue:'배를 단단히 유지한 채 반대쪽 팔·다리를 뻗어. 허리가 뜨기 전까지만.'}
};
const silhouette='M56 9c-11 0-17 7-17 17 0 8 3 13 8 16l-2 8-15 5c-9 3-13 10-15 21l-4 28-8 28c-2 7 1 13 6 12 4 0 7-6 9-11l11-27 6-25 2 30c-6 10-7 24-6 38l1 38 3 18-3 14c-1 4-1 8 4 8h8c4 0 5-3 5-8l2-27 5-41 5 41 2 27c0 5 1 8 5 8h8c5 0 5-4 4-8l-3-14 3-18 1-38c1-14 0-28-6-38l2-30 6 25 11 27c2 5 5 11 9 11 5 1 8-5 6-12l-8-28-4-28c-2-11-6-18-15-21l-15-5-2-8c5-3 8-8 8-16 0-10-6-17-17-17Z';
const zones={
front:{pec:'M34 61q10-7 20 2l-1 16q-10 6-20-1Zm44 0q-10-7-20 2l1 16q10 6 20-1Z',delts:'M33 55Q20 54 16 74l11 7 8-15ZM79 55q13-1 17 19l-11 7-8-15Z',biceps:'M26 81 17 77l-4 25 7 3Zm60 0 9-4 4 25-7 3Z',forearm:'m20 108-7-4-7 26 5 3Zm72 0 7-4 7 26-5 3Z',abs:'M49 83h14l4 28-11 14-11-14Z',obliq:'m37 82 9 2-4 29-6-5Zm38 0-9 2 4 29 6-5Z',quads:'M37 128q9-5 15 6l-5 41-11-2Zm38 0q-9-5-15 6l5 41 11-2Z',adduct:'m52 132 4-1-5 31-4 6Zm8 0-4-1 5 31 4 6Z'},
back:{traps:'M48 45q8 4 16 0l4 8 12 6-13 9-11 9-11-9-13-9 12-6Z',levator:'M44 42l-3 11 5 2 5-12Zm24 0 3 11-5 2-5-12Z',midback:'m47 69 9 9 9-9 4 11-13 9-13-9Z',lats:'M34 69q3 14 19 20l-5 21-10-7Zm44 0q-3 14-19 20l5 21 10-7Z',reardelt:'M32 56q-11-1-16 17l11 5 8-13Zm48 0q11-1 16 17l-11 5-8-13Z',triceps:'M27 82 17 77l-4 25 7 3Zm58 0 10-5 4 25-7 3Z',glutes:'M37 110q10-3 17 5v17q-11 5-20-3Zm38 0q-10-3-17 5v17q11 5 20-3Z',ham:'M37 135l15 1-5 35-9 2Zm38 0-15 1 5 35 9 2Z'}
};
function svgNode(n,attrs){const e=document.createElementNS('http://www.w3.org/2000/svg',n);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e;}
function figure(view, keys, label, row){
 const f=document.createElement('figure');const s=svgNode('svg',{viewBox:'0 0 112 230',role:'img','aria-label':view==='front'?'정면 근육 위치':'후면 근육 위치'});
 s.append(svgNode('path',{d:silhouette,fill:'#293631',stroke:'#526760','stroke-width':'1.15'}));
 const center=view==='front'?'M56 53v32m0 42v18M43 34q13 7 26 0':'M56 50v57m0 0v31M44 33q12 7 24 0';
 s.append(svgNode('path',{d:center,stroke:'#526760','stroke-width':'1',fill:'none'}));
 for(const [k,d] of Object.entries(zones[view])){
   const state=keys.main.includes(k)?'primary':keys.other.includes(k)?'secondary':'zone';
   s.append(svgNode('path',{d,class:'anatomy-'+state,stroke:'#192520','stroke-width':'1','stroke-linejoin':'round'}));
 }
 const c=document.createElement('figcaption');c.textContent=label;f.append(s,c);return f;
}
window.workoutMuscleMap=(id)=>{
 const m=M[id],box=document.createElement('section');
 if(!m)return box;
 box.className='muscle-map';box.setAttribute('aria-label','사용 근육');
 const figures=document.createElement('div');figures.className='muscle-figures';
 if(m.front)figures.append(figure('front',m.front[0],'정면',id==='row'));
 if(m.back)figures.append(figure('back',m.back[0],'후면',id==='row'));
 const words=document.createElement('div'),title=document.createElement('h3');title.textContent='어디에 집중할까?';words.append(title);
 for(const [className,tag,name] of [['primary','주로 쓰는 곳',m.label],['secondary','같이 쓰는 곳',m.other]]){if(!name)continue;const p=document.createElement('p');p.className='muscle-key';const dot=document.createElement('i');dot.className='anatomy-'+className;p.append(dot,tag+' · '+name);words.append(p);}
 const p=document.createElement('p');p.className='muscle-tip';p.textContent=m.cue;words.append(p);
 if(id==='row'){const n=document.createElement('small');n.textContent='위치는 양쪽으로 표시했지만, 한 번에 당기는 쪽이 중심이야.';words.append(n);}
 box.append(figures,words);return box;
};
})();
