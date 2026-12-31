// 입부원서와 영화 신청서를 출력용 A4 PDF로 만듭니다. 화면과 같은 글꼴과 색을 씁니다.
// 캔버스에 그린 뒤 PDF에 넣는 방식이라 어느 휴대폰에서 내도 같은 모양으로 나옵니다.
// 좌표는 A4를 1240×1754로 보고 적고, 실제로는 K배 크게 그립니다(약 240dpi).
const PAPER={W:1240,H:1754,K:1.6,L:100,R:1140,SKY:'#d3e2f6',ORG:'#f4692f',SOFT:'#4a4f57',LINE:'#c9ced6',
 D:'"Black Han Sans","IBM Plex Sans KR","Noto Sans KR",sans-serif',B:'"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif'};
async function makePdf({text,title,foot,file,body}){
 const{W,H,K,L,R,D,B,SOFT}=PAPER,BOT=H-128;
 try{await Promise.race([Promise.all([`400 24px ${D}`,`400 24px ${B}`,`500 24px ${B}`,`700 24px ${B}`].map(f=>document.fonts.load(f,text+title+foot+'가나다'+body))),new Promise(r=>setTimeout(r,6000))])}catch{}
 const draw=([FS,LH,GAP,HS,HH])=>{
 const pages=[];let c;
 const p={y:0,LH,BODY:`400 ${FS}px ${B}`,
  page(){const v=document.createElement('canvas');v.width=W*K;v.height=H*K;c=v.getContext('2d');c.scale(K,K);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.textBaseline='alphabetic';pages.push(v);p.y=112},
  put(s,x,y,f,col='#000',al='left'){c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y)},
  box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)},
  edge(x,y,w,h){c.strokeStyle='#000';c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,h-2)},
  wide(s,f){c.font=f;return c.measureText(s).width},
  // 띄어쓰기에서 줄을 바꾸고, 한 낱말이 줄보다 길면 글자에서 바꿉니다
  wrap(s,f,w){c.font=f;const out=[],cut=s=>typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('ko').segment(s)].map(x=>x.segment):Array.from(s);
   for(const q of String(s).split('\n')){let l='';for(const t of q.split(/( +)/)){if(c.measureText(l+t).width<=w){l+=t;continue}
     if(l.trim())out.push(l.trimEnd());l='';if(!t.trim())continue;
     for(const g of cut(t)){if(l&&c.measureText(l+g).width>w){out.push(l);l=''}l+=g}}
    out.push(l.trimEnd())}return out},
  need(h){if(p.y+h>BOT)p.page()},
  para(s,f=p.BODY,col='#000',x=L){for(const l of p.wrap(s,f,R-x)){p.need(LH);p.put(l,x,p.y+28,f,col);p.y+=LH}},
  rest(s){s?p.para(s):p.para('쓰지 않음',p.BODY,SOFT)},
  head(s,keep=LH*2){p.need(GAP+48+keep);p.y+=GAP;p.put(s,L,p.y+30,`400 ${HS}px ${D}`);p.y+=HH},
  tag(s,x,y,col,f=`700 24px ${B}`){const w=p.wide(s,f)+32;p.box(x,y,w,46,col);p.put(s,x+16,y+32,f);return x+w+10},
  // 필름 띠. 칸마다 [글자, 색, 작은 글자]
  film(cells,fh=138){const{y}=p,G=12,n=cells.length,w=(R-L-G*(n+1))/n;p.box(L,y,R-L,fh,'#000');for(let x=L+11;x<R-12;x+=26){p.box(x,y+9,12,8,'#fff');p.box(x,y+fh-17,12,8,'#fff')}
   cells.forEach(([t,col,sm],i)=>{const x=L+G+i*(w+G);p.box(x,y+27,w,fh-54,col||'#2e2e2e');p.put(t,x+w/2,y+(sm?66:81),`400 32px ${D}`,col?'#000':'#8f8f8f','center');if(sm)p.put(sm,x+w/2,y+95,`700 20px ${B}`,'#000','center')});p.y+=fh},
  // 이름표가 붙은 칸. 글이 길면 작게, 그래도 길면 두 줄로
  cell(k,v,x,w){p.put(k,x,p.y+38,`500 20px ${B}`,SOFT);let z=31;while(--z>20&&p.wide(v,`700 ${z}px ${B}`)>w);const f=`700 ${z}px ${B}`,l=p.wrap(v,f,w).slice(0,2);l.forEach((t,i)=>p.put(t,x,p.y+(l.length>1?64+i*25:78),f))},
  row(...cells){const n=cells.length,w=(R-L)/n;cells.forEach(([k,v],i)=>p.cell(k,v,L+i*(w+10),w-40));p.y+=100;p.box(L,p.y,R-L,1.5,PAPER.LINE)},
  top(t,when){p.put(t,L-4,p.y,`400 92px ${D}`);p.put('필름잇다',R,p.y-34,`400 34px ${D}`,'#000','right');p.put(`${when.getFullYear()}년 ${when.getMonth()+1}월 ${when.getDate()}일`,R,p.y,`400 23px ${B}`,SOFT,'right');p.y+=38;p.box(L,p.y,R-L,4,'#000');p.y+=4}};
 p.page();p.y=84;body(p);
 pages.forEach((v,i)=>{c=v.getContext('2d');p.box(L,H-98,R-L,1.5,'#000');p.put(foot,L,H-62,`400 20px ${B}`,SOFT);p.put(`${i+1} / ${pages.length}`,R,H-62,`400 20px ${B}`,SOFT,'right')});
 return pages};
 // 한 장을 조금 넘칠 때만 줄 간격을 살짝 조입니다
 let pages=draw([25,42,26,33,52]);if(pages.length>1)for(const s of[[25,40,22,32,49],[24,37,17,31,46]]){const t=draw(s);if(t.length<pages.length){pages=t;break}}

 // PDF로 묶기: 한 쪽에 그림 한 장
 const enc=new TextEncoder,out=[],at=[];let n=0;const w=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);n+=b.length};
 const obj=(i,s)=>{at[i]=n;w(`${i} 0 obj\n${s}\nendobj\n`)},N=pages.length;
 w('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>`${4+i*3} 0 R`).join(' ')}]>>`);
 const hex='FEFF'+[...title].flatMap(ch=>ch.split('')).map(u=>u.charCodeAt(0).toString(16).padStart(4,'0')).join('').toUpperCase();
 obj(3,`<</Title<${hex}>>>`);
 for(let i=0;i<N;i++){const v=pages[i],j=await new Promise((y,x)=>v.toBlob(b=>b?b.arrayBuffer().then(a=>y(new Uint8Array(a)),x):x(new Error('그림을 만들지 못함')),'image/jpeg',.9)),p=4+i*3,q='q 595.28 0 0 841.89 0 0 cm /I Do Q';
  obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
  obj(p+1,`<</Length ${q.length}>>\nstream\n${q}\nendstream`);
  at[p+2]=n;w(`${p+2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${v.width}/Height ${v.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);w(j);w('\nendstream\nendobj\n');v.width=v.height=0}
 const x=n,T=3+N*3;w(`xref\n0 ${T+1}\n0000000000 65535 f \n${Array.from({length:T},(_,i)=>String(at[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${T+1}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`);
 return new File(out,file,{type:'application/pdf'});
}

function applyPdf(d,files,when=new Date){
 const{L,R,D,B,SKY,ORG}=PAPER,who=`${d.grade}학년${d.cls?` ${d.cls}반`:''}${d.no?` ${d.no}번`:''}`;
 return makePdf({text:JSON.stringify(d),title:`필름잇다 입부원서 ${d.name}`,foot:`필름잇다 입부원서, ${d.name}`,file:`입부원서_${d.name}_${who}.pdf`,body(p){
  // 다섯 파트 가운데 고른 자리에 불이 들어옵니다
  p.film(['연출','촬영','조명','음향','편집'].map(x=>x===d.p1?[x,ORG,'1순위']:x===d.p2?[x,SKY,'2순위']:[x]));p.y+=104;
  p.top('입부원서',when);
  p.row(['이름',d.name],['학년, 반, 번호',who]);p.row(['휴대폰',d.tel],['구글 계정',d.mail]);if(d.addr)p.row(['집주소',d.addr]);p.y+=12;
  p.head('왜 필름잇다에 오고 싶나요?');p.rest(d.why);
  p.head(`왜 ${d.p1} 파트인가요?`);p.rest(d.p1why);
  p.head('해 본 적이 있나요?',60);
  {let x=L;for(const s of d.done){if(x>L&&x+p.wide(s,`700 24px ${B}`)+32>R){x=L;p.y+=56}p.need(56);x=p.tag(s,x,p.y,SKY)}p.y+=58;if(d.doneText)p.para(d.doneText)}
  p.head('좋아하는 작품');p.para(d.fav,`700 27px ${B}`);p.rest(d.favWhy);
  p.head('무엇을 만들어 보고 싶나요?');p.rest(d.make);
  p.head('평일 오후 5시부터 8시, 올 수 있나요?',130);
  {const w=(R-L-40)/5;Object.entries(d.days).forEach(([k,v],i)=>{const x=L+i*(w+10),y=p.y;p.box(x,y,w,96,v==='가능'?ORG:v==='일부만'?SKY:'#fff');if(v!=='가능'&&v!=='일부만')p.edge(x,y,w,96);p.put(k,x+w/2,y+44,`400 32px ${D}`,'#000','center');p.put(v,x+w/2,y+78,`500 22px ${B}`,'#000','center')});p.y+=108;if(d.busy)p.para(d.busy)}
  if(d.links||files.length){p.head('보여 주고 싶은 작품');if(d.links)p.para(d.links);files.forEach(n=>p.para('올린 파일: '+n))}
 }});
}

function moviePdf(d,when=new Date){
 const{L,R,D,B,SKY,ORG,SOFT}=PAPER,day=`${when.getFullYear()}-${String(when.getMonth()+1).padStart(2,'0')}-${String(when.getDate()).padStart(2,'0')}`;
 return makePdf({text:JSON.stringify(d),title:`필름잇다 영화 보는 날 ${d.title}`,foot:`필름잇다 영화 신청, ${d.name}`,file:`${day} ${d.title.replace(/[\/\\:*?"<>|]/g,' ')}_${d.name}.pdf`,body(p){
  p.film([['좋아하는 영화',d.type==='좋아하는 영화'&&ORG],['입시 영화',d.type==='입시 영화'&&ORG]]);p.y+=104;
  p.top('영화 보는 날',when);p.y+=34;
  {let z=84;while(z>48&&p.wide(d.title,`400 ${z}px ${D}`)>R-L)z-=4;const f=`400 ${z}px ${D}`;for(const l of p.wrap(d.title,f,R-L)){p.y+=z*1.16;p.put(l,L,p.y,f)}p.y+=30}
  const A=[['감독',d.director],['개봉',d.year&&d.year.replace(/\D/g,'')+'년'],['상영 시간',d.len&&d.len.replace(/\D/g,'')+'분'],['관람 등급',d.rate]].map(([k,v])=>[k,v||'쓰지 않음']);
  p.box(L,p.y,R-L,1.5,PAPER.LINE);p.row(A[0],A[1]);p.row(A[2],A[3]);p.row(['신청한 사람',`${d.name}, ${d.grade}학년`]);p.y+=20;
  p.head('왜 골랐나요?');p.para(d.why);p.y+=14;
  p.head('볼 포인트');
  [d.p1,d.p2,d.p3].filter(Boolean).forEach((x,i)=>{p.need(p.LH+20);p.y+=8;const y=p.y;p.box(L,y,34,34,'#000');p.put(String(i+1),L+17,y+26,`700 22px ${B}`,'#fff','center');p.para(x,p.BODY,'#000',L+54);p.y+=6});
 }});
}
