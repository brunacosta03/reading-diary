// Training, Strava style: activity cards, weeks, records, and a full history for each book
const longDay=d=>new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const sum=(L,k)=>L.reduce((a,s)=>a+num(s[k]),0);
const pph=s=>s.minutes>0&&s.pages>0?s.pages/s.minutes*60:0;
const byTime=(a,b)=>b.date.localeCompare(a.date)||b.at-a.at;
const statRow=rows=>`<div class="stats">${rows.filter(r=>r[0]!==""&&r[0]!=null).map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>`;
const weekStart=d=>{const x=new Date(d+"T12:00");x.setDate(x.getDate()-x.getDay());return iso(x)};
const groupBy=(L,key)=>L.reduce((o,s)=>((o[key(s)]=o[key(s)]||[]).push(s),o),{});
function streaks(){
  const days=[...activeDays()].sort();let best=0,run=0,prev="";
  for(const d of days){const y=new Date(d+"T12:00");y.setDate(y.getDate()-1);run=iso(y)==prev?run+1:1;prev=d;best=Math.max(best,run)}
  const set=new Set(days);let now=0;for(let k=set.has(iso(ago(0)))?0:1;set.has(iso(ago(k)));k++)now++;
  return {now,best};
}
// medals: your top three sessions for pages, time and speed
function medals(S){
  const out={},place=["🥇","🥈","🥉"];
  for(const [f,label] of [[s=>num(s.pages),"most pages"],[s=>num(s.minutes),"longest"],[pph,"fastest"]])
    S.filter(s=>f(s)>0).sort((a,b)=>f(b)-f(a)).slice(0,3).forEach((s,i)=>(out[s.id]=out[s.id]||[]).push(`${place[i]} ${["","2nd ","3rd "][i]}${label}`));
  return out;
}
const progress=(s,b)=>b?.pages&&s.to?`<div class="run" role="img" aria-label="From page ${s.from} to page ${s.to} of ${b.pages}"><i style="width:${Math.min(100,s.from/b.pages*100)}%"></i><em style="width:${Math.min(100,(s.to-s.from)/b.pages*100)}%"></em></div><div class="s">page ${s.from} to ${s.to} of ${b.pages}, ${Math.round(Math.min(1,s.to/b.pages)*100)}% of the book</div>`:"";
function activity(s,won){
  const b=books[s.book];
  return `<article class="act" style="--sc:${b?bookColour(b):"var(--c1)"}">
    <header>${b?mini(b):""}<div><h3>${esc(b?shortTitle(b.title):s.title||"Book")}</h3><p>${longDay(s.date)}${b?.author?" · "+esc(b.author):""}</p></div></header>
    ${statRow([[fmt(s.pages),"pages"],[s.minutes?clock(s.minutes):"","time"],[pph(s)?fmt(pph(s)):"","pages per hour"],[pph(s)?split(pph(s)):"","per page"]])}
    ${progress(s,b)}
    ${s.note?`<p class="note">${esc(s.note)}</p>`:""}
    ${won?`<p class="medals">${won.map(m=>`<span>${m}</span>`).join("")}</p>`:""}
    <div class="acts"><button class="p" data-act="${esc(s.id)}">Details</button><button data-edit="${esc(s.id)}">Edit</button><button data-del="${esc(s.id)}">Delete</button></div></article>`;
}
function openActivity(id){
  const s=sessions[id];if(!s)return;const b=books[s.book],all=Object.values(sessions),timed=all.filter(pph),
    mine=all.filter(x=>x.book==s.book).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at),day=all.filter(x=>x.date==s.date);
  const versus=(label,value,avg,show)=>{if(!value||!avg)return "";const d=Math.round((value/avg-1)*100);
    return `<div class="vs"><span>${label}</span><b>${show(value)}</b><small class="${d>=0?"up":"down"}">${d>0?"▲ "+d+"% above":d<0?"▼ "+-d+"% below":"■ equal to"} your average of ${show(avg)}</small></div>`};
  openQuick(`<h3>${esc(b?shortTitle(b.title):s.title||"Book")}</h3><p class="s">${longDay(s.date)}</p>
    ${statRow([[fmt(s.pages),"pages"],[s.minutes?clock(s.minutes):"","time"],[pph(s)?fmt(pph(s)):"","pages per hour"],[fmt(sum(day,"pages")),"pages that day"],[mine.findIndex(x=>x.id==id)+1,"session of "+mine.length]])}
    ${progress(s,b)}${s.note?`<p class="note">${esc(s.note)}</p>`:""}
    <h4>Against your usual session</h4>${versus("Pages",s.pages,sum(all,"pages")/all.length,v=>fmt(v))}${versus("Time",s.minutes,timed.length?sum(timed,"minutes")/timed.length:0,clock)}${versus("Speed",pph(s),perHour(timed),v=>fmt(v)+" pages/h")}
    ${mine.length>1?`<h4>Every session with this book</h4>${columns(mine.slice(-30).map(x=>({v:x.pages,tip:`${longDay(x.date)}: ${x.pages} pages`,on:x.id==id,l:""})))}`:""}
    <div class="quick"><button type="button" data-shut>Close</button></div>`);
}
const columns=L=>{const max=Math.max(1,...L.map(x=>x.v));return `<div class="cols">${L.map(x=>`<div class="${x.on?"on":""}" data-tip="${esc(x.tip)}"><i style="height:${x.v/max*90}px"></i>${x.l?`<span>${x.l}</span>`:""}</div>`).join("")}</div>`};
function strava(){
  const S=Object.values(sessions).sort(byTime),won=medals(S);
  if(S.length)$("feed").innerHTML=`<div class="acts-grid">${S.slice(0,feedMax).map(s=>activity(s,won[s.id])).join("")}</div>`;
  // this week against last week
  const thisW=weekStart(iso(ago(0))),lastW=weekStart(iso(ago(7))),W=groupBy(S,s=>weekStart(s.date)),A=W[thisW]||[],B=W[lastW]||[],st=streaks();
  const delta=(a,b,show)=>`<small class="${a>=b?"up":"down"}">${a==b?"same as":(a>b?"▲ "+show(a-b)+" more than":"▼ "+show(b-a)+" less than")} last week</small>`;
  const big=(label,a,b,show)=>`<div><span>${label}</span><b>${show(a)}</b>${delta(a,b,show)}</div>`;
  const weeks=[...Array(12)].map((_,i)=>{const start=weekStart(iso(ago((11-i)*7))),L=W[start]||[],d=new Date(start+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"});
    return {v:sum(L,"pages"),on:start==thisW,l:i%2?d:"",tip:`Week of ${d}: ${fmt(sum(L,"pages"))} pages, ${L.length} sessions, ${clock(sum(L,"minutes"))}`}});
  $("week").innerHTML=`<div class="bigs">${big("Pages",sum(A,"pages"),sum(B,"pages"),v=>fmt(v))}${big("Time",sum(A,"minutes"),sum(B,"minutes"),clock)}${big("Sessions",A.length,B.length,v=>v)}
    <div><span>Streak</span><b>${st.now} ${st.now==1?"day":"days"}</b><small>your best: ${st.best}</small></div></div><h4>Pages in the last 12 weeks</h4>${columns(weeks)}`;
  // records
  const days=Object.entries(groupBy(S,s=>s.date)).map(([d,L])=>[d,sum(L,"pages")]).sort((a,b)=>b[1]-a[1])[0],
    wk=Object.entries(W).map(([d,L])=>[d,sum(L,"pages")]).sort((a,b)=>b[1]-a[1])[0],
    top=f=>S.filter(s=>f(s)>0).sort((a,b)=>f(b)-f(a))[0],p=top(s=>num(s.pages)),t=top(s=>num(s.minutes)),v=top(pph),
    title=s=>esc(shortTitle((books[s.book]||s).title||"Book"));
  const record=(label,value,note,id)=>`<button type="button" class="record"${id?` data-act="${esc(id)}"`:" disabled"}><span>🏅 ${label}</span><b>${value}</b><small>${note}</small></button>`;
  $("records").innerHTML=S.length?`<div class="records">${p?record("Biggest session",fmt(p.pages)+" pages",title(p),p.id):""}${t?record("Longest session",clock(t.minutes),title(t),t.id):""}${v?record("Fastest session",fmt(pph(v))+" pages/h",title(v),v.id):""}
    ${days?record("Best day",fmt(days[1])+" pages",longDay(days[0])):""}${wk?record("Best week",fmt(wk[1])+" pages","from "+longDay(wk[0])):""}${record("Longest streak",st.best+" days","days in a row")}</div>`:'<p class="s">Log a session and your records show up here.</p>';
  // month by month and weekdays
  const M=Object.entries(groupBy(S,s=>s.date.slice(0,7))).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12);
  $("monthly").innerHTML=M.length?`<div class="scroll"><table><thead><tr><th>Month</th><th>Sessions</th><th>Days</th><th>Pages</th><th>Time</th><th>Pages per hour</th></tr></thead><tbody>${M.map(([m,L])=>`<tr><th>${monthYear(m+"-01")}</th><td>${L.length}</td><td>${new Set(L.map(s=>s.date)).size}</td><td>${fmt(sum(L,"pages"))}</td><td>${sum(L,"minutes")?clock(sum(L,"minutes")):""}</td><td>${perHour(L.filter(pph))?fmt(perHour(L.filter(pph))):""}</td></tr>`).join("")}</tbody></table></div>`:'<p class="s">Nothing logged yet.</p>';
  const wd=[0,1,2,3,4,5,6].map(d=>{const L=S.filter(s=>new Date(s.date+"T12:00").getDay()==d),n=sum(L,"pages"),name=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d];return {v:n,l:name,tip:`${name}: ${fmt(n)} pages in ${L.length} sessions`}});
  $("weekdays").innerHTML=columns(wd);
}
// the whole story of one book, inside its card
function bookHistory(){
  const b=books[openId];if(!b)return;
  const S=Object.values(sessions).filter(s=>s.book==b.id).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at),timed=S.filter(pph),days=new Set(S.map(s=>s.date)).size,
    series=seriesOf(b.title),siblings=series?Object.values(books).filter(x=>x.id!=b.id&&seriesOf(x.title)&&seriesKey(seriesOf(x.title).name)==seriesKey(series.name)).sort((x,y)=>seriesOf(x.title).no-seriesOf(y.title).no):[],
    others=Object.values(books).filter(x=>x.id!=b.id&&x.author==b.author&&!siblings.includes(x)).slice(0,8);
  const events=[[b.started,"Started"],...(b.shelf!="to-read"?[[b.dateRead,"Finished"]]:[]),...(b.rereads||[]).map((w,i)=>[String(w),"Reread "+(i+1)]),
    ...S.map(s=>[s.date,`${s.pages} pages${s.minutes?" in "+clock(s.minutes):""}${s.note?", “"+esc(s.note)+"”":""}`,s.id])].filter(e=>e[0]).sort((a,b)=>b[0].localeCompare(a[0]));
  const length=b.started&&b.dateRead&&b.dateRead>=b.started?Math.round((new Date(b.dateRead)-new Date(b.started))/864e5)+1:0;
  let line="";
  if(S.length>1){const top=b.pages||Math.max(...S.map(s=>s.to)),x=i=>6+i*308/(S.length-1),y=v=>100-Math.min(1,v/top)*90;
    line=`<h4>Your way through the pages</h4><svg class="way" viewBox="0 0 320 108" role="img" aria-label="Page reached after each session"><polygon points="6,100 ${S.map((s,i)=>x(i)+","+y(s.to)).join(" ")} 314,100"/><polyline points="${S.map((s,i)=>x(i)+","+y(s.to)).join(" ")}"/>${S.map((s,i)=>`<circle cx="${x(i)}" cy="${y(s.to)}" r="4" data-tip="${longDay(s.date)}: page ${s.to}"/>`).join("")}</svg>`}
  $("dlg").querySelector(".quick:last-child").insertAdjacentHTML("beforebegin",`<section class="history">
    <h4>This book in numbers</h4>${statRow([[b.pages?fmt(b.pages):"","pages long"],[length||"",length==1?"day start to finish":"days start to finish"],[days||"","days with sessions"],[S.length||"","sessions"],[sum(S,"minutes")?clock(sum(S,"minutes")):"","time read"],[timed.length?fmt(perHour(timed)):"","pages per hour"],[S.length?fmt(sum(S,"pages")/S.length):"","pages per session"],[(b.rereads||[]).length||"","rereads"]])||'<p class="s">Set the dates or log sessions to fill this in.</p>'}
    ${line}
    ${events.length?`<h4>Timeline</h4><ol class="timeline">${events.map(([d,text,id])=>`<li class="${id?"":"mark"}"><time>${d.length==10?dayLabel(d):monthYear(d+"-01")}</time>${id?`<button type="button" data-act="${esc(id)}">${text}</button>`:`<b>${text}</b>`}</li>`).join("")}</ol>`:""}
    ${siblings.length?`<h4>Also in ${esc(series.name)}</h4>${ledge(siblings,"")}`:""}
    ${others.length?`<h4>More by ${esc(b.author)}</h4>${ledge(others,"")}`:""}</section>`);
}
const plainDrawBook=drawBook;
drawBook=function(){plainDrawBook();bookHistory()};
document.addEventListener("click",e=>{const t=e.target.closest?.("[data-act]");if(t){if($("dlg").open)$("dlg").close();openActivity(t.dataset.act);return}
  // editing from a detail view, or jumping to another book
  if(e.target.closest?.("#quickdlg [data-edit]"))$("quickdlg").close()});
