'use strict';
window.workoutRowCompare=()=>{
   function n(tag,text,cls){const v=document.createElement(tag);if(text)v.textContent=text;if(cls)v.className=cls;return v;}
   const box=n('section','','row-compare');box.setAttribute('aria-label','원암 덤벨 로우 자세 비교');
   const h=n('h3','자세 비교 · 같은 한 번');
   const p=n('p','덤벨이 위에 왔을 때 어깨와 가슴을 봐. 왼쪽은 가슴이 바닥을 보고, 오른쪽은 당기는 쪽 어깨가 들리면서 몸통이 열려.');
   const labels=n('div','','compare-labels');labels.append(n('strong','왼쪽 · 몸통 고정'),n('strong','오른쪽 · 몸통 회전'));
   const v=n('video');v.controls=true;v.loop=true;v.playsInline=true;v.muted=true;v.preload='metadata';v.poster='media/row-compare.jpg';v.src='media/row-compare.mp4';v.setAttribute('aria-label','왼쪽 몸통 고정, 오른쪽 몸통 회전 비교 영상');
   const b=n('button','0.5배속 보기','act');b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{const slow=v.playbackRate!==.5;v.playbackRate=slow ? 0.5 : 1;b.setAttribute('aria-pressed',String(slow));b.textContent=slow?'1배속으로 돌아가기':'0.5배속 보기';v.play().catch(()=>{});};
   const meta=n('div','','compare-tools');meta.append(b,n('span','힉스필드 재현 · 몸통 움직임 비교용'));
   box.append(h,p,labels,v,meta);return box;
};
