// 영화 신청. 화면 넘기기와 보내기는 form.js, PDF는 pdf.js에 있습니다
{
let state=null;
const F=Steps({key:'filmitda-movie-apply',
 miss(i,first){if(first&&i===3&&!F.val('type'))return['어느 쪽인지 하나 골라 주세요.',F.S[3].querySelector('[name=type]')]},
 sum(){const{val}=F;return[[1,'신청한 사람',`${val('name')}, ${val('grade')}학년`],[2,`〈${val('title')}〉`,info()],[3,val('type'),val('why')],[4,'볼 포인트',points().map((x,n)=>`${n+1}. ${x}`).join('\n')]]},
 block:()=>!APPLY_URL||!state?.movie?'신청 받기를 준비하고 있습니다. 소개 글을 복사해 단톡방에 올려 주세요.':state.movie.open?'':state.movie.msg,
 async send(){
  const d={kind:'movie',files:[]};for(const n of['name','grade','title','director','year','len','rate','type','why','p1','p2','p3'])d[n]=F.val(n);
  try{d.files.push(await fileText(await moviePdf(d)))}catch(x){console.error(x)}
  text=intro();return d}});
const{$,val}=F;
const info=()=>[val('director')&&val('director')+' 감독',val('year')&&val('year').replace(/\D/g,'')+'년',val('len')&&val('len').replace(/\D/g,'')+'분',val('rate')].filter(Boolean).join(', ');
const points=()=>[val('p1'),val('p2'),val('p3')].filter(Boolean);
const intro=()=>[`[영화 보는 날] 〈${val('title')}〉`,info(),'',val('why'),'','볼 포인트',...points().map((x,n)=>`${n+1}. ${x}`)].join('\n');
let text='';

// 단톡방에 올릴 소개 글. 신청하기 전에도, 신청한 뒤에도 복사할 수 있습니다
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
 const s=b.closest('.st').dataset.s==F.LAST?intro():text;
 try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}
 b.nextElementSibling.textContent='복사했습니다. 단톡방에 붙여 넣으세요.'}));
F.f.addEventListener('click',e=>{if(!e.target.closest('[data-copy]'))document.querySelectorAll('.said').forEach(x=>x.textContent='')});

applyState().then(r=>{state=r;if(!r.movie)F.shut('신청 받기를 준비하고 있습니다. 지금은 소개 글을 만들어 복사할 수 있습니다.');else if(!r.movie.open)F.shut(r.movie.msg+' 소개 글은 만들어 복사할 수 있습니다.')}).catch(()=>{});
}
