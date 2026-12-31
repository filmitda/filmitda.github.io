const CHILD="<g transform=\"@T\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M-6-32V-3M6-32V-3\" stroke=\"#000\" stroke-width=\"5\" fill=\"none\"/><path d=\"M-11-1h8M4-1h8\" stroke=\"#000\" stroke-width=\"5.5\"/><path d=\"M-9-62l-10 24M9-62l10 24\" stroke=\"#000\" stroke-width=\"5\" fill=\"none\"/><path d=\"M-8-70h16l10 42h-36z\" fill=\"#f4692f\" stroke=\"#000\" stroke-width=\"2.6\"/><circle cx=\"0\" cy=\"-82\" r=\"14\" fill=\"#fff\" stroke=\"#000\" stroke-width=\"2.6\"/><path d=\"M-15-70v-12a15 16 0 0 1 30 0v12h-5l0-13q-13 0-17-6-1 5-3 6v13z\" fill=\"#000\"/><circle cx=\"-5\" cy=\"-79\" r=\"1.9\"/><circle cx=\"6\" cy=\"-79\" r=\"1.9\"/></g>",ADULT="<g transform=\"@T\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M-9-44L-10-3M9-44L10-3\" stroke=\"#000\" stroke-width=\"12\" fill=\"none\"/><path d=\"M-17-1h12M5-1h12\" stroke=\"#000\" stroke-width=\"6\"/><path d=\"M-17-78q17-7 34 0l3 38h-40z\" fill=\"@F\" stroke=\"#000\" stroke-width=\"2\"/><path d=\"M-17-76l-6 34M17-76l6 34\" stroke=\"#000\" stroke-width=\"7\" fill=\"none\"/><path d=\"M-17-76l-6 34M17-76l6 34\" stroke=\"@F\" stroke-width=\"3.6\" fill=\"none\"/><circle cy=\"-89\" r=\"9\" fill=\"#fff\" stroke=\"#000\" stroke-width=\"2\"/><path d=\"M-9.500-89a9.500 10 0 0 1 19 0q-9-5-19 0z\"/></g>",DOG="<g transform=\"@T\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M-30-30q-10-3-10-16\" stroke=\"#000\" stroke-width=\"5\" fill=\"none\"/><path d=\"M-31 0v-25q0-13 13-13h22q7 0 9-7l2-11 7 7h7l13 7q2 9-6 10l-10 1-3 8V0h-8v-17h-29V0z\" fill=\"#fff\" stroke=\"#000\" stroke-width=\"2.8\"/><path d=\"M15-56l-6 12 9 2z\" fill=\"#000\" stroke=\"#000\" stroke-width=\"1.5\"/><circle cx=\"26\" cy=\"-43\" r=\"2\"/><circle cx=\"41\" cy=\"-41\" r=\"2.6\"/></g>";
/* 필름잇다 영화 제작 가이드: 한 문서를 읽기 화면과 발표 화면으로 보여 줍니다 */
{
const $=i=>document.getElementById(i),S=[...document.querySelectorAll('.s')],B=document.body;
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let cur=Math.max(0,S.findIndex(s=>'#'+s.id===location.hash));
const present=()=>B.classList.contains('present');

function show(n,push=true){
 cur=Math.max(0,Math.min(S.length-1,n));
 S.forEach((s,i)=>s.classList.toggle('on',i===cur));
 $('num').textContent=(cur+1)+' / '+S.length;
 $('memo').textContent=S[cur].dataset.note;
 if(push)history.replaceState(null,'','#'+S[cur].id);
}
function mode(p,save){
 if(!p&&!present()&&save)return;
 if(p&&!present()){const y=S.findIndex(s=>s.getBoundingClientRect().bottom>140);if(save&&y>=0)cur=y}
 B.classList.toggle('present',p);B.classList.toggle('read',!p);
 $('memo').hidden=true;$('ovw').hidden=true;
 if(p)show(cur,!!save);else{if(document.fullscreenElement)document.exitFullscreen();if(cur)S[cur].scrollIntoView({behavior:'instant'})}
 if(save)store.set('filmitda-guide-mode',p);
}
// 타이머: T를 누르면 10분, 누를 때마다 멈추고 이어서, 두 번 누르면 처음으로
let left=600,tick=0;const T=$('tm'),paint=()=>{T.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');T.classList.toggle('end',left<=30)};
function timer(){
 if(T.hidden){T.hidden=false;left=600;paint()}
 if(tick){clearInterval(tick);tick=0}else tick=setInterval(()=>{if(left>0)left--;paint();if(!left){clearInterval(tick);tick=0}},1000);
}
T.onclick=timer;T.ondblclick=()=>{clearInterval(tick);tick=0;left=600;T.hidden=true};
function toc(){
 const o=$('ovw');
 if(!o.hidden){o.hidden=true;return}
 o.innerHTML='<h2>목차</h2><ol>'+S.map((s,i)=>`<li${i===cur?' class="cur"':''}><button type="button" data-i="${i}">${i+1}. ${s.dataset.title}</button></li>`).join('')+'</ol>';
 o.hidden=false;
}
$('ovw').onclick=e=>{const b=e.target.closest('[data-i]');if(b){show(+b.dataset.i);$('ovw').hidden=true}};
function key(k){
 if(k==='ArrowRight'||k===' '||k==='PageDown')show(cur+1);
 else if(k==='ArrowLeft'||k==='PageUp')show(cur-1);
 else if(k==='Home')show(0);else if(k==='End')show(S.length-1);
 else if(k==='f'||k==='F'||k==='ㄹ'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}
 else if(k==='n'||k==='N'||k==='ㅜ')$('memo').hidden=!$('memo').hidden;
 else if(k==='o'||k==='O'||k==='ㅐ')toc();
 else if(k==='t'||k==='T'||k==='ㅅ')timer();
 else if(k==='Escape')$('ovw').hidden=true;
 else if(k==='Read')mode(false,true);
 else return false;
 return true;
}
addEventListener('keydown',e=>{
 if(!present()||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.matches('input:not([type=checkbox])'))return;
 if(e.key===' '&&e.target.matches('button,a,input'))return;
 if(key(e.key))e.preventDefault();
});
document.querySelector('.ui').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){key(b.dataset.k);b.blur()}});
let x0=null;$('deck').addEventListener('touchstart',e=>x0=e.target.matches('input')?null:e.touches[0].clientX,{passive:true});
$('deck').addEventListener('touchend',e=>{if(!present()||x0===null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60)show(cur+(d<0?1:-1))});
$('go').onclick=()=>mode(true,true);
addEventListener('hashchange',()=>{const i=S.findIndex(s=>'#'+s.id===location.hash);if(i>=0){cur=i;if(present())show(i,false)}});

// 체크와 한 문장은 이 기기에만 저장
const G=[...document.querySelectorAll('.gate input')],g=store.get('filmitda-guide',{});
G.forEach((c,i)=>{c.checked=!!g[i];c.onchange=()=>{g[i]=c.checked;store.set('filmitda-guide',g)}});
const Q=['q1','q2','q3'].map($),q=store.get('filmitda-line',[]);
const line=()=>{const v=Q.map(i=>i.value.trim());$('qo').textContent=v.some(Boolean)?v.filter(Boolean).join(' ')+(v[2]&&!/[.!?]$/.test(v[2])?'.':''):'세 칸을 채우면 한 문장이 됩니다.';store.set('filmitda-line',v)};
Q.forEach((i,n)=>{i.value=q[n]||'';i.oninput=line});line();

// 카메라 높이: 실제 원근 계산. 화면 가운데에 늘 아이의 몸이 오도록 카메라를 기울입니다
const C=(x,y,h)=>CHILD.replace('@T',`translate(${x} ${y}) scale(${h/98})`),A=(x,y,h,f)=>ADULT.replace('@T',`translate(${x} ${y}) scale(${h/100})`).replaceAll('@F',f),D=(x,y,h)=>DOG.replace('@T',`translate(${x} ${y}) scale(${h/56})`);
function cam(c){
 const F=172,kid=250,hor=92-F*(c-62)/kid,Y=(h,z)=>hor+F*(c-h)/z,X=(x,z)=>160+F*x/z,H=(h,z)=>F*h/z;
 let v=`<rect x="-80" width="480" height="180" fill="#fff"/><path d="M-80 ${Y(0,900)}H400V-60H-80z" fill="#d3e2f6"/>`;
 const wall=(s,f)=>{const a=110,b=900;return `<path d="M${X(s*190,a)} ${Y(0,a)}L${X(s*190,b)} ${Y(0,b)}V${Y(300,b)}L${X(s*190,a)} ${Y(300,a)}z" fill="${f}" stroke="#000" stroke-width="1.6"/>`+[100,200].map(h=>`<path d="M${X(s*190,a)} ${Y(h,a)}L${X(s*190,b)} ${Y(h,b)}" stroke="#000" stroke-width="1" opacity=".35"/>`).join('')};
 v+=wall(-1,'#d3e2f6')+wall(1,'#a9c3e6')+`<path d="M${X(-190,900)} ${Y(0,900)}H${X(190,900)}" stroke="#000" stroke-width="1.6"/>`;
 v+=D(X(60,620),Y(0,620),H(62,620))+A(X(-95,430),Y(0,430),H(168,430),'#fff')+C(X(0,kid),Y(0,kid),H(115,kid))+A(X(74,132),Y(0,132),H(174,132),'#a9c3e6');
 $('view').innerHTML=v;
 const k=.92,y=h=>186-h*k;
 $('side').innerHTML=`<rect width="300" height="200" fill="#fff"/><path d="M0 186H300" stroke="#000" stroke-width="2"/>`+A(272,186,174*k,'#a9c3e6')+C(206,186,115*k)+`<path d="M78 ${y(c)}L206 ${y(62)}" stroke="#f4692f" stroke-width="2.5" stroke-dasharray="7 5"/><path d="M52 ${y(c)}V${y(c*.45)}M52 ${y(c*.45)}L30 186M52 ${y(c*.45)}L74 186M52 ${y(c*.45)}V186" stroke="#000" stroke-width="4" stroke-linecap="round" fill="none"/><g transform="rotate(${Math.atan2(y(62)-y(c),128)*57.3} 52 ${y(c)})"><rect x="30" y="${y(c)-12}" width="36" height="24" rx="3"/><rect x="64" y="${y(c)-8}" width="14" height="16" fill="#f4692f" stroke="#000" stroke-width="2"/></g>`;
 $('cho').textContent=c+'cm';
 $('cht').textContent=c>135?'아이를 내려다봅니다. 바닥이 넓게 보이고, 관객은 아이를 지켜보는 어른이 됩니다.':c>85?'아이와 눈높이가 같습니다. 가까운 어른은 얼굴이 화면 밖으로 나가고, 골목은 길고 커 보입니다.':'아이를 올려다봅니다. 아이가 크고 씩씩해 보이지만, 아이가 보는 세상과는 멀어집니다.';
}
const R=$('ch');R.oninput=()=>cam(+R.value);
document.querySelectorAll('.tick button').forEach(b=>b.onclick=()=>{R.value=b.dataset.h;cam(+R.value)});
cam(160);

const saved=store.get('filmitda-guide-mode',null);
if(saved??(innerWidth>=1000&&innerWidth/innerHeight>1.2))mode(true);
}
