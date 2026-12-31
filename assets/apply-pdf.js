// 입부원서를 출력용 A4 PDF로 만듭니다. 화면과 같은 글꼴과 색을 씁니다.
// 캔버스에 그린 뒤 PDF에 넣는 방식이라 어느 휴대폰에서 내도 같은 모양으로 나옵니다.
// 좌표는 A4를 1240×1754로 보고 적고, 실제로는 K배 크게 그립니다(약 240dpi).
async function applyPdf(d,files,when=new Date){
 const W=1240,H=1754,K=1.6,L=100,R=W-L,BOT=H-128,SKY='#d3e2f6',ORG='#f4692f',SOFT='#4a4f57',LINE='#c9ced6';
 const D='"Black Han Sans","IBM Plex Sans KR","Noto Sans KR",sans-serif',B='"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
 const text=JSON.stringify(d)+'가나다';
 try{await Promise.race([Promise.all([`400 24px ${D}`,`400 24px ${B}`,`500 24px ${B}`,`700 24px ${B}`].map(f=>document.fonts.load(f,text+'입부원서필름잇다쪽순위'))),new Promise(r=>setTimeout(r,6000))])}catch{}
 const who=`${d.grade}학년${d.cls?` ${d.cls}반`:''}${d.no?` ${d.no}번`:''}`;
 // 한 장을 조금 넘칠 때만 줄 간격을 살짝 조입니다
 const draw=([FS,LH,GAP,HS,HH])=>{
 const pages=[];let c,y;
 const page=()=>{const v=document.createElement('canvas');v.width=W*K;v.height=H*K;c=v.getContext('2d');c.scale(K,K);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.textBaseline='alphabetic';pages.push(v);y=112};
 const put=(s,x,yy,f,col='#000',al='left')=>{c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,yy)};
 const box=(x,yy,w,h,col)=>{c.fillStyle=col;c.fillRect(x,yy,w,h)};
 const cut=s=>typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('ko').segment(s)].map(x=>x.segment):Array.from(s);
 // 띄어쓰기에서 줄을 바꾸고, 한 낱말이 줄보다 길면 글자에서 바꿉니다
 const wrap=(s,f,w)=>{c.font=f;const out=[];for(const p of String(s).split('\n')){let l='';for(const t of p.split(/( +)/)){if(c.measureText(l+t).width<=w){l+=t;continue}
   if(l.trim())out.push(l.trimEnd());l='';if(!t.trim())continue;
   for(const g of cut(t)){if(l&&c.measureText(l+g).width>w){out.push(l);l=''}l+=g}}
  out.push(l.trimEnd())}return out};
 const need=h=>{if(y+h>BOT){page()}};
 const BODY=`400 ${FS}px ${B}`;
 const para=(s,f=BODY,col='#000')=>{for(const l of wrap(s,f,R-L)){need(LH);put(l,L,y+28,f,col);y+=LH}};
 const head=(s,keep=LH*2)=>{need(GAP+48+keep);y+=GAP;put(s,L,y+30,`400 ${HS}px ${D}`);y+=HH};
 const tag=(s,x,yy,col,f=`700 24px ${B}`)=>{c.font=f;const w=c.measureText(s).width+32;box(x,yy,w,46,col);put(s,x+16,yy+32,f);return x+w+10};
 const rest=(s)=>s?para(s):para('쓰지 않음',BODY,SOFT);

 page();y=84;
 // 필름 띠: 다섯 파트 가운데 고른 자리에 불이 들어옵니다
 const FH=138;box(L,y,R-L,FH,'#000');c.fillStyle='#fff';for(let x=L+11;x<R-12;x+=26){c.fillRect(x,y+9,12,8);c.fillRect(x,y+FH-17,12,8)}
 const P=['연출','촬영','조명','음향','편집'],G=12,FW=(R-L-G*6)/5;
 P.forEach((p,i)=>{const x=L+G+i*(FW+G),a=p===d.p1,b=p===d.p2;box(x,y+27,FW,FH-54,a?ORG:b?SKY:'#2e2e2e');const on=a||b;
  put(p,x+FW/2,y+(on?66:81),`400 32px ${D}`,on?'#000':'#8f8f8f','center');if(on)put(a?'1순위':'2순위',x+FW/2,y+95,`700 20px ${B}`,'#000','center')});
 y+=FH+104;
 put('입부원서',L-4,y,`400 92px ${D}`);
 put('필름잇다',R,y-34,`400 34px ${D}`,'#000','right');
 put(`${when.getFullYear()}년 ${when.getMonth()+1}월 ${when.getDate()}일`,R,y,`400 23px ${B}`,SOFT,'right');
 y+=38;box(L,y,R-L,4,'#000');y+=4;

 // 인적 사항
 const MID=L+(R-L)/2+10;
 const cell=(k,v,x,w)=>{put(k,x,y+38,`500 20px ${B}`,SOFT);let z=31;do c.font=`700 ${--z}px ${B}`;while(z>21&&c.measureText(v).width>w);const l=wrap(v,`700 ${z}px ${B}`,w).slice(0,2);l.forEach((t,i)=>put(t,x,y+(l.length>1?64+i*25:78),`700 ${z}px ${B}`))};
 cell('이름',d.name,L,MID-L-40);cell('학년, 반, 번호',who,MID,R-MID);y+=100;box(L,y,R-L,1.5,LINE);
 cell('휴대폰',d.tel,L,MID-L-40);cell('구글 계정',d.mail,MID,R-MID);y+=100;box(L,y,R-L,1.5,LINE);y+=12;

 head('왜 필름잇다에 오고 싶나요?');rest(d.why);
 head(`왜 ${d.p1} 파트인가요?`);rest(d.p1why);
 head('해 본 적이 있나요?',60);
 {let x=L;for(const s of d.done){c.font=`700 24px ${B}`;if(x>L&&x+c.measureText(s).width+32>R){x=L;y+=56}need(56);x=tag(s,x,y,SKY)}y+=58;if(d.doneText)para(d.doneText)}
 head('좋아하는 작품');para(d.fav,`700 27px ${B}`);rest(d.favWhy);
 head('무엇을 만들어 보고 싶나요?');rest(d.make);
 head('평일 오후 5시부터 8시, 올 수 있나요?',130);
 {const w=(R-L-40)/5;Object.entries(d.days).forEach(([k,v],i)=>{const x=L+i*(w+10);box(x,y,w,96,v==='가능'?ORG:v==='일부만'?SKY:'#fff');if(v!=='가능'&&v!=='일부만'){c.strokeStyle='#000';c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,94)}put(k,x+w/2,y+44,`400 32px ${D}`,'#000','center');put(v,x+w/2,y+78,`500 22px ${B}`,'#000','center')});y+=108;if(d.busy)para(d.busy)}
 if(d.links||files.length){head('보여 주고 싶은 작품');if(d.links)para(d.links);files.forEach(n=>para('올린 파일: '+n))}

 pages.forEach((v,i)=>{c=v.getContext('2d');box(L,H-98,R-L,1.5,'#000');put(`필름잇다 입부원서, ${d.name}`,L,H-62,`400 20px ${B}`,SOFT);put(`${i+1} / ${pages.length}`,R,H-62,`400 20px ${B}`,SOFT,'right')});

 return pages};
 let pages=draw([25,42,26,33,52]);if(pages.length>1)for(const s of[[25,40,22,32,49],[24,37,17,31,46]]){const t=draw(s);if(t.length<pages.length){pages=t;break}}

 // PDF로 묶기: 한 쪽에 그림 한 장
 const enc=new TextEncoder,out=[],at=[];let n=0;const w=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);n+=b.length};
 const obj=(i,s)=>{at[i]=n;w(`${i} 0 obj\n${s}\nendobj\n`)},N=pages.length;
 w('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>`${4+i*3} 0 R`).join(' ')}]>>`);
 const hex='FEFF'+[...`필름잇다 입부원서 ${d.name}`].flatMap(ch=>ch.split('')).map(u=>u.charCodeAt(0).toString(16).padStart(4,'0')).join('').toUpperCase();
 obj(3,`<</Title<${hex}>>>`);
 for(let i=0;i<N;i++){const v=pages[i],j=await new Promise((y,x)=>v.toBlob(b=>b?b.arrayBuffer().then(a=>y(new Uint8Array(a)),x):x(new Error('그림을 만들지 못함')),'image/jpeg',.9)),p=4+i*3,q='q 595.28 0 0 841.89 0 0 cm /I Do Q';
  obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
  obj(p+1,`<</Length ${q.length}>>\nstream\n${q}\nendstream`);
  at[p+2]=n;w(`${p+2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${v.width}/Height ${v.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);w(j);w('\nendstream\nendobj\n');v.width=v.height=0}
 const x=n,T=3+N*3;w(`xref\n0 ${T+1}\n0000000000 65535 f \n${Array.from({length:T},(_,i)=>String(at[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${T+1}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`);
 return new File(out,`입부원서_${d.name}_${who}.pdf`,{type:'application/pdf'});
}
