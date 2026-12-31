/* 일정과 상영작은 구글 시트에서 읽어 옵니다. 시트에 한 줄을 적으면 홈페이지에 나타납니다.
   영화는 영화 신청 명단에서 확정한 것도 함께 나옵니다.
   시트가 '링크가 있는 모든 사용자 보기'로 공유되어 있어야 합니다. 학생 이름은 시트에 적지 마세요. */
{
const ID='1G6eUR7iZIwZcE3rMOBhr-_YM7k43PBrxh7eHt0Mu6wo';
const url=(tab,h='')=>`https://docs.google.com/spreadsheets/d/${ID}/gviz/tq?tqx=out:json${h}&headers=1&sheet=${encodeURIComponent(tab)}`;
const viaScript=tab=>new Promise((ok,no)=>{
 const k='fi'+Math.random().toString(36).slice(2),s=document.createElement('script');
 const end=f=>x=>{clearTimeout(t);delete window[k];s.remove();f(x)},t=setTimeout(()=>end(no)(Error('시간 초과')),7000);
 window[k]=end(ok);s.onerror=end(no);s.src=url(tab,';responseHandler:'+k);document.head.append(s);
});
const raw=tab=>fetch(url(tab)).then(r=>r.ok?r.text():Promise.reject(Error(r.status))).then(t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))).catch(()=>viaScript(tab));
const val=c=>{
 if(!c||c.v==null)return'';
 const m=/^Date\((\d+),(\d+),(\d+)/.exec(c.v);
 if(m)return new Date(+m[1],+m[2],+m[3]);
 return String(c.f??c.v).trim();
};
const day=v=>{
 if(v instanceof Date)return v;
 const m=/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(v||'');
 return m?new Date(+m[1],m[2]-1,+m[3]):null;
};
const rows=(tab,keys)=>raw(tab).then(j=>{
 if(j.status!=='ok')throw Error('시트를 읽지 못했습니다');
 return j.table.rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,val(r.c[i])]))).map(r=>({...r,date:day(r.date)})).filter(r=>r.date);
});
// 영화 신청 명단에서 상태를 "확정"으로 바꾼 영화. 신청한 사람 이름은 오지 않습니다
const picked=()=>typeof APPLY_URL==='string'&&APPLY_URL?fetch(APPLY_URL+'?q=movies').then(r=>r.json()).then(r=>(r.movies||[]).map(m=>({...m,date:day(m.date)})).filter(m=>m.date)):Promise.resolve([]);
const both=(a,b)=>Promise.allSettled([a,b]).then(x=>{const v=x.flatMap(y=>y.value||[]),k=m=>+m.date+m.title;return v.filter((m,i)=>v.findIndex(n=>k(n)===k(m))===i)});
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
window.FI={
 movies:()=>both(rows('영화',['date','time','title','director','year','kind','why','p1','p2','p3']),picked()).then(a=>a.filter(m=>m.title).map(m=>({...m,time:String(m.time).replace(/^[일월화수목금토]요일\s*/,'')})).sort((x,y)=>x.date-y.date)),
 plans:()=>rows('일정',['date','until','what','place','link']).then(a=>a.filter(p=>p.what).map(p=>({...p,until:day(p.until)})).sort((x,y)=>x.date-y.date)),
 today,
 when:d=>`${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`,
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),
 web:s=>/^https?:\/\//.test(s)?s:''
};
}
