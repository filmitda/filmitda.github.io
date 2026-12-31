// 한 화면에 질문 하나씩 보여 주는 신청서. 입부원서(apply.js)와 영화 신청(movie-apply.js)이 함께 씁니다.
// o.key 임시 저장 이름, o.miss(i) 빠진 답을 [알림, 칸]으로, o.sum() 확인 화면의 [번호, 질문, 답] 목록,
// o.block() 지금 낼 수 없는 까닭, o.send(id) 보내기, o.sent(r) 받은 뒤, o.clear() 비우기
function Steps(o){
 const f=document.getElementById('f'),$=i=>document.getElementById(i),S=[...f.querySelectorAll('.st')],E=f.elements,LAST=S.length-2,DONE=S.length-1,B=$('send'),LABEL=B.textContent;
 let at=0,busy=false,fix=false,id=(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
 const val=n=>(E[n]?.value||'').trim();

 // 쓰던 내용은 이 창을 닫을 때까지만 남깁니다. 학교 컴퓨터에 남지 않게 합니다
 const SKIP=['agree','site'];
 const save=()=>{try{const v={};for(const x of E)if(x.name&&!SKIP.includes(x.name)&&x.type!=='file')if(/radio|checkbox/.test(x.type)){if(x.checked)(v[x.name]??=[]).push(x.value)}else v[x.name]=x.value;sessionStorage.setItem(o.key,JSON.stringify({id,o:v}))}catch{}};
 try{const s=JSON.parse(sessionStorage.getItem(o.key)||'null');if(s){id=s.id;for(const x of E)if(x.name in s.o)if(/radio|checkbox/.test(x.type))x.checked=s.o[x.name].includes(x.value);else x.value=s.o[x.name]}}catch{}
 f.addEventListener('input',save);f.addEventListener('change',save);

 // 꼭 써야 하는 칸(data-need)이 비었는지 먼저 봅니다
 const miss=i=>{const m=o.miss?.(i,true);if(m)return m;
  const e=[...S[i].querySelectorAll('[data-need]')].find(x=>!x.value.trim());
  if(e)return[(e.dataset.need||e.closest('label').querySelector('span').firstChild.textContent.trim())+(e.tagName==='SELECT'?'을 골라 주세요.':' 칸을 채워 주세요.'),e];
  return o.miss?.(i,false)||null};
 const say=(i,t)=>{const e=S[i].querySelector('.err');if(e)e.textContent=t||''};
 function show(i,push=true){
  at=i;S.forEach((s,k)=>s.classList.toggle('on',k===i));
  const F=$('film');F.hidden=!i||i===DONE;[...F.children].forEach((x,k)=>x.className=k+1<i?'on':k+1===i?'now':'');F.setAttribute('aria-label',i===LAST?'마지막 확인':`질문 ${LAST-1}개 중 ${i}번째`);
  S[i].querySelectorAll('[data-go="1"]').forEach(b=>{if(i&&i<LAST)b.textContent=fix?'확인으로 돌아가기':'다음'});
  if(i===LAST){fix=false;sum()}
  if(push)history.pushState({i},'');
  scrollTo({top:0,behavior:'instant'});S[i].querySelector('h1,h2').focus({preventScroll:true})}
 function next(){
  const m=at&&at<LAST&&miss(at);f.querySelectorAll('.bad,.miss').forEach(x=>x.classList.remove('bad','miss'));
  if(m){say(at,m[0]);const e=m[1];if(e.type==='radio'&&e.closest('.week'))e.closest('fieldset').classList.add('miss');else if(!/radio|checkbox/.test(e.type))e.classList.add('bad');e.focus();return}
  say(at);const to=fix?LAST:at+1;fix=false;show(to)}
 history.replaceState({i:0},'');
 addEventListener('popstate',e=>{if(at!==DONE&&!busy)show(Math.min(e.state?.i??0,LAST),false)});
 f.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){if(+g.dataset.go>0)next();else history.back()}const t=e.target.closest('[data-to]');if(t){fix=true;show(+t.dataset.to)}});
 // 답을 고치면 알림을 지웁니다
 f.addEventListener('input',e=>{say(at);e.target.classList.remove('bad');e.target.closest('.miss')?.classList.remove('miss')});
 // 엔터로 다음 칸 대신 다음 질문으로
 f.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input:not([type=file])')){e.preventDefault();if(at<LAST)next()}});
 const sum=()=>$('sum').replaceChildren(...o.sum().map(([i,q,a])=>{const v=document.createElement('div'),t=document.createElement('dt'),b=document.createElement('button'),d=document.createElement('dd');t.textContent=q;b.type='button';b.dataset.to=i;b.textContent='고치기';b.setAttribute('aria-label',q+' 고치기');d.textContent=a;v.append(t,b,d);return v}));

 f.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||at!==LAST)return;
  for(let i=1;i<LAST;i++){const m=miss(i);if(m){show(i);say(i,m[0]);return}}
  if(E.agree&&!E.agree.checked){say(LAST,'개인정보 수집 안내를 읽고 동의해 주세요.');E.agree.focus();return}
  const no=o.block();if(no){say(LAST,no);return}
  busy=true;say(LAST);B.disabled=true;B.textContent='보내는 중입니다';
  try{
   const d=await o.send(id),r=await(await fetch(APPLY_URL,{method:'POST',body:JSON.stringify({...d,id,site:val('site')})})).json();
   if(!r.ok)throw Object.assign(new Error,{msg:r.msg});
   try{sessionStorage.removeItem(o.key)}catch{}
   o.sent?.(r,d);f.reset();o.clear?.();show(DONE);
  }catch(x){say(LAST,x.msg||'보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 쓴 내용은 그대로 있습니다.')}
  busy=false;B.disabled=false;B.textContent=LABEL});
 const shut=t=>{$('shut').hidden=false;$('shut').textContent=t};
 return{f,$,E,S,val,say,save,shut,LAST};
}
// 파일을 글자로 바꿔 보냅니다
const fileText=x=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y({name:x.name,type:x.type,data:r.result.split(',')[1]||''});r.onerror=()=>n(r.error);r.readAsDataURL(x)});
// 지금 받는 중인지. v가 없으면 앱스 스크립트가 아직 예전 버전입니다
const applyState=()=>APPLY_URL?fetch(APPLY_URL).then(r=>r.json()):Promise.reject(Error('주소 없음'));
