// 입부원서. 화면 넘기기와 보내기는 form.js, PDF는 pdf.js에 있습니다
{
const DAYS=[...'월화수목금'];
let files=[],open=null,pdf=null;
const done=()=>[...document.querySelectorAll('[name=done]:checked')].map(x=>x.value);
const F=Steps({key:'filmitda-apply',
 miss(i,first){const{E,S,val}=F,s=S[i];
  if(first)return i===3&&!val('p1')?['1순위 파트를 하나 골라 주세요.',s.querySelector('[name=p1]')]:null;
  if(i===1){if(val('tel').replace(/\D/g,'').length<9)return['휴대폰 번호를 다시 확인해 주세요.',E.tel];if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('mail')))return['구글 계정을 이메일 주소로 적어 주세요.',E.mail]}
  if(i===4&&!done().length)return['하나 이상 골라 주세요. 처음이면 "아직 없습니다"를 고르세요.',s.querySelector('[name=done]')];
  if(i===7){const d=DAYS.find(d=>!val('d'+d));if(d)return[d+'요일에 올 수 있는지 골라 주세요.',s.querySelector(`[name=d${d}]`)]}},
 sum(){const{val}=F;return[[1,'나',[`${val('name')}, ${val('grade')}학년${val('cls')?` ${val('cls')}반`:''}${val('no')?` ${val('no')}번`:''}`,val('tel'),val('mail'),val('addr')].filter(Boolean).join('\n')],[2,'오고 싶은 이유',val('why')],[3,`하고 싶은 파트: ${val('p1')}${val('p2')?`, 2순위 ${val('p2')}`:''}`,val('p1why')],[4,'해 본 것',done().join(', ')+(val('doneText')?'\n'+val('doneText'):'')],[5,`좋아하는 작품: ${val('fav')}`,val('favWhy')],[6,'만들어 보고 싶은 것',val('make')],[7,'평일 오후 5시부터 8시',DAYS.map(d=>`${d} ${val('d'+d)}`).join(', ')+(val('busy')?'\n'+val('busy'):'')],[8,'보여 줄 작품',[val('links'),...files.map(x=>x.name)].filter(Boolean).join('\n')||'없음']]},
 block:()=>!APPLY_URL||open?.open===false?open?.msg||'아직 원서를 받지 않습니다. 쓴 내용은 전송되지 않았습니다.':'',
 async send(){
  const d={agree:true,done:done(),days:Object.fromEntries(DAYS.map(d=>[d,F.val('d'+d)])),files:await Promise.all(files.map(fileText))};
  for(const n of['name','grade','cls','no','tel','mail','addr','why','p1','p1why','p2','doneText','fav','favWhy','make','busy','links'])d[n]=F.val(n);
  // 출력용 PDF를 맨 앞에 붙입니다. 만들지 못해도 원서는 냅니다
  pdf=null;try{pdf=await applyPdf(d,files.map(x=>x.name));d.files.unshift(await fileText(pdf))}catch(x){console.error(x)}
  return d},
 sent(r){const l=(r.lost||[]).filter(n=>n!==pdf?.name);if(l.length){F.$('lost').hidden=false;F.$('lost').textContent=`원서는 받았지만 파일을 저장하지 못했습니다: ${l.join(', ')}. 면접 때 직접 보여 주세요.`}},
 clear(){files=[];drawFiles()}});
const{f,$,say,save,shut}=F;

// "아직 없습니다"와 다른 것은 함께 고를 수 없습니다
f.addEventListener('change',e=>{const x=e.target;if(x.name!=='done'||!x.checked)return;const no=x.value==='아직 없습니다';f.querySelectorAll('[name=done]').forEach(y=>{if(y!==x&&(no||y.value==='아직 없습니다'))y.checked=false});save()});

const MB=1048576,OK=/\.(jpe?g|png|heic|webp|gif|pdf|docx|pptx|hwpx?|txt|mp4|mov)$/i;
function drawFiles(){$('fl').replaceChildren(...files.map((x,k)=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='빼기';b.setAttribute('aria-label',x.name+' 빼기');b.onclick=()=>{files.splice(k,1);drawFiles()};l.append(x.name,b);return l}))}
$('files').addEventListener('change',e=>{let t='';for(const x of e.target.files){if(!OK.test(x.name))t=`${x.name} 파일은 받을 수 없는 형식입니다.`;else if(files.length>=2)t='파일은 2개까지 올릴 수 있습니다.';else if(files.reduce((a,y)=>a+y.size,x.size)>7*MB)t='파일을 모두 더해 7MB까지 올릴 수 있습니다. 큰 영상은 링크로 적어 주세요.';else files.push(x)}say(8,t);e.target.value='';drawFiles()});

if(!APPLY_URL)shut('아직 원서를 받지 않습니다. 어떤 질문이 있는지 미리 볼 수 있습니다.');
else applyState().then(r=>{open=r;if(!r.open)shut(r.msg+' 어떤 질문이 있는지 미리 볼 수 있습니다.');
 // 앱스 스크립트가 예전 버전이면 집주소를 저장하지 못하므로 묻지 않습니다
 if(!(r.v>=2))F.E.addr?.closest('label').remove()}).catch(()=>{});
}
