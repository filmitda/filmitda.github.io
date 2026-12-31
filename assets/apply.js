// 입부원서 화면. 받는 주소는 script/apply.gs 를 웹 앱으로 배포한 뒤 나오는 https://script.google.com/…/exec 입니다.
// 비어 있으면 화면은 둘러볼 수 있지만 원서는 나가지 않습니다.
const APPLY_URL='https://script.google.com/macros/s/AKfycbwrJxa9JcURl5XNqxrjhmo7AqqWVVRPUsWKtgu5fK2DMR4Zn-kiD-9qOxZ3NjL8eyNKZw/exec';
{
const f=document.getElementById('f'),$=i=>document.getElementById(i),S=[...f.querySelectorAll('.st')],E=f.elements,LAST=S.length-2,DONE=S.length-1,DAYS=[...'월화수목금'],KEY='filmitda-apply';
let at=0,files=[],open=null,busy=false,fix=false,id=(crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
const val=n=>(E[n]?.value||'').trim(),done=()=>[...f.querySelectorAll('[name=done]:checked')].map(x=>x.value);

// 쓰던 내용은 이 창을 닫을 때까지만 남깁니다. 학교 컴퓨터에 원서가 남지 않게 합니다
const SKIP=['agree','site'];
const save=()=>{try{const o={};for(const x of E)if(x.name&&!SKIP.includes(x.name)&&x.type!=='file')if(/radio|checkbox/.test(x.type)){if(x.checked)(o[x.name]??=[]).push(x.value)}else o[x.name]=x.value;sessionStorage.setItem(KEY,JSON.stringify({id,o}))}catch{}};
try{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');if(s){id=s.id;for(const x of E)if(x.name in s.o)if(/radio|checkbox/.test(x.type))x.checked=s.o[x.name].includes(x.value);else x.value=s.o[x.name]}}catch{}
f.addEventListener('input',save);f.addEventListener('change',save);

// 답이 빠졌으면 [알림 글, 표시할 칸]
function miss(i){
 const s=S[i],e=[...s.querySelectorAll('[data-need]')].find(x=>!x.value.trim());
 if(i===3&&!val('p1'))return['1순위 파트를 하나 골라 주세요.',s.querySelector('[name=p1]')];
 if(e)return[(e.closest('label').querySelector('span').firstChild.textContent.trim())+(e.tagName==='SELECT'?'을 골라 주세요.':' 칸을 채워 주세요.'),e];
 if(i===1){if(val('tel').replace(/\D/g,'').length<9)return['휴대폰 번호를 다시 확인해 주세요.',E.tel];if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('mail')))return['구글 계정을 이메일 주소로 적어 주세요.',E.mail]}
 if(i===4&&!done().length)return['하나 이상 골라 주세요. 처음이면 "아직 없습니다"를 고르세요.',s.querySelector('[name=done]')];
 if(i===7){const d=DAYS.find(d=>!val('d'+d));if(d)return[d+'요일에 올 수 있는지 골라 주세요.',s.querySelector(`[name=d${d}]`)]}
 return null}
const say=(i,t)=>{const e=S[i].querySelector('.err');if(e)e.textContent=t||''};
function show(i,push=true){
 at=i;S.forEach((s,k)=>s.classList.toggle('on',k===i));
 const F=$('film');F.hidden=!i||i===DONE;[...F.children].forEach((x,k)=>x.className=k+1<i?'on':k+1===i?'now':'');F.setAttribute('aria-label',i===LAST?'마지막 확인':`여덟 가지 질문 중 ${i}번째`);
 S[i].querySelectorAll('[data-go="1"]').forEach(b=>{if(i&&i<LAST)b.textContent=fix?'확인으로 돌아가기':'다음'});
 if(i===LAST){fix=false;sum()}
 if(push)history.pushState({i},'');
 scrollTo({top:0,behavior:'instant'});S[i].querySelector('h1,h2').focus({preventScroll:true})}
function next(){
 const m=at&&at<LAST&&miss(at);f.querySelectorAll('.bad,.miss').forEach(x=>x.classList.remove('bad','miss'));
 if(m){say(at,m[0]);const e=m[1];if(/^d./.test(e.name))e.closest('fieldset').classList.add('miss');else if(!/radio|checkbox/.test(e.type))e.classList.add('bad');e.focus();return}
 say(at);const to=fix?LAST:at+1;fix=false;show(to)}
history.replaceState({i:0},'');
addEventListener('popstate',e=>{if(at!==DONE&&!busy)show(Math.min(e.state?.i??0,LAST),false)});
f.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){if(+g.dataset.go>0)next();else history.back()}const t=e.target.closest('[data-to]');if(t){fix=true;show(+t.dataset.to)}});
// 답을 고치면 알림을 지웁니다
f.addEventListener('input',e=>{say(at);e.target.classList.remove('bad');e.target.closest('.miss')?.classList.remove('miss')});
// 엔터로 다음 칸 대신 다음 질문으로
f.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input:not([type=file])')){e.preventDefault();if(at<LAST)next()}});
// "아직 없습니다"와 다른 것은 함께 고를 수 없습니다
f.addEventListener('change',e=>{const x=e.target;if(x.name!=='done'||!x.checked)return;const no=x.value==='아직 없습니다';f.querySelectorAll('[name=done]').forEach(y=>{if(y!==x&&(no||y.value==='아직 없습니다'))y.checked=false});save()});

const MB=1048576,OK=/\.(jpe?g|png|heic|webp|gif|pdf|docx|pptx|hwpx?|txt|mp4|mov)$/i;
function drawFiles(){$('fl').replaceChildren(...files.map((x,k)=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='빼기';b.setAttribute('aria-label',x.name+' 빼기');b.onclick=()=>{files.splice(k,1);drawFiles()};l.append(x.name,b);return l}))}
$('files').addEventListener('change',e=>{let t='';for(const x of e.target.files){if(!OK.test(x.name))t=`${x.name} 파일은 받을 수 없는 형식입니다.`;else if(files.length>=2)t='파일은 2개까지 올릴 수 있습니다.';else if(files.reduce((a,y)=>a+y.size,x.size)>7*MB)t='파일을 모두 더해 7MB까지 올릴 수 있습니다. 큰 영상은 링크로 적어 주세요.';else files.push(x)}say(8,t);e.target.value='';drawFiles()});

function sum(){
 const R=[[1,'나',`${val('name')}, ${val('grade')}학년${val('cls')?` ${val('cls')}반`:''}${val('no')?` ${val('no')}번`:''}\n${val('tel')}\n${val('mail')}`],[2,'오고 싶은 이유',val('why')],[3,`하고 싶은 파트: ${val('p1')}${val('p2')?`, 2순위 ${val('p2')}`:''}`,val('p1why')],[4,'해 본 것',done().join(', ')+(val('doneText')?'\n'+val('doneText'):'')],[5,`좋아하는 작품: ${val('fav')}`,val('favWhy')],[6,'만들어 보고 싶은 것',val('make')],[7,'평일 오후 5시부터 8시',DAYS.map(d=>`${d} ${val('d'+d)}`).join(', ')+(val('busy')?'\n'+val('busy'):'')],[8,'보여 줄 작품',[val('links'),...files.map(x=>x.name)].filter(Boolean).join('\n')||'없음']];
 $('sum').replaceChildren(...R.map(([i,q,a])=>{const v=document.createElement('div'),t=document.createElement('dt'),b=document.createElement('button'),d=document.createElement('dd');t.textContent=q;b.type='button';b.dataset.to=i;b.textContent='고치기';b.setAttribute('aria-label',q+' 고치기');d.textContent=a;v.append(t,b,d);return v}))}

const b64=x=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y({name:x.name,type:x.type,data:r.result.split(',')[1]||''});r.onerror=()=>n(r.error);r.readAsDataURL(x)});
f.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||at!==LAST)return;
 for(let i=1;i<LAST;i++){const m=miss(i);if(m){show(i);say(i,m[0]);return}}
 if(!E.agree.checked){say(LAST,'개인정보 수집 안내를 읽고 동의해 주세요.');E.agree.focus();return}
 if(!APPLY_URL||open?.open===false){say(LAST,open?.msg||'아직 원서를 받지 않습니다. 쓴 내용은 전송되지 않았습니다.');return}
 busy=true;say(LAST);const B=$('send');B.disabled=true;B.textContent='보내는 중입니다';
 try{
  const d={id,site:val('site'),agree:true,done:done(),days:Object.fromEntries(DAYS.map(d=>[d,val('d'+d)])),files:await Promise.all(files.map(b64))};
  for(const n of['name','grade','cls','no','tel','mail','why','p1','p1why','p2','doneText','fav','favWhy','make','busy','links'])d[n]=val(n);
  // 출력용 PDF를 맨 앞에 붙입니다. 만들지 못해도 원서는 냅니다
  let pdf=null;try{pdf=await applyPdf(d,files.map(x=>x.name));d.files.unshift(await b64(pdf))}catch(x){console.error(x)}
  const r=await(await fetch(APPLY_URL,{method:'POST',body:JSON.stringify(d)})).json();
  if(!r.ok)throw Object.assign(new Error,{msg:r.msg});
  try{sessionStorage.removeItem(KEY)}catch{}
  f.reset();files=[];drawFiles();r.lost=(r.lost||[]).filter(n=>n!==pdf?.name);if(r.lost.length){$('lost').hidden=false;$('lost').textContent=`원서는 받았지만 파일을 저장하지 못했습니다: ${r.lost.join(', ')}. 면접 때 직접 보여 주세요.`}
  show(DONE);
 }catch(x){say(LAST,x.msg||'보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 쓴 내용은 그대로 있습니다.')}
 busy=false;B.disabled=false;B.textContent='원서 내기'});

const shut=t=>{$('shut').hidden=false;$('shut').textContent=t};
if(!APPLY_URL)shut('아직 원서를 받지 않습니다. 어떤 질문이 있는지 미리 볼 수 있습니다.');
else fetch(APPLY_URL).then(r=>r.json()).then(r=>{open=r;if(!r.open)shut(r.msg+' 어떤 질문이 있는지 미리 볼 수 있습니다.')}).catch(()=>{});
}
