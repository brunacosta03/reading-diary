// Draws Today, Books and Stats
function render(){
 const S=Object.entries(sessions).map(([id,s])=>({...s,id})), B=Object.values(books);
 const day={};S.forEach(s=>day[s.date]=(day[s.date]||0)+s.pages);
 const act=activeDays();let streak=0,i=act.has(iso(ago(0)))?0:1;while(act.has(iso(ago(i)))){streak++;i++}
 let week=0;const dow=new Date().getDay();for(let j=0;j<=dow;j++)week+=day[iso(ago(j))]||0;
 const timed=S.filter(s=>s.minutes>0), mins=timed.reduce((a,s)=>a+s.minutes,0), pph=mins?timed.reduce((a,s)=>a+s.pages,0)/mins*60:0;
 const today=day[iso(ago(0))]||0;
 $("tiles").innerHTML=tile(total(String(new Date().getFullYear())),"books read this year")+tile(streak,streak==1?"day streak":"day streak")+tile(fmt(Math.max(0,week+fixOf("week","pages"))),"pages this week")+tile(pph?fmt(pph):"0","pages per hour");
 if(document.activeElement!=$("goal"))$("goal").value=goal;
 $("ch").innerHTML=challengeCard(String(new Date().getFullYear()));
 drawGoals();
 const last=[...Array(range)].map((_,k)=>{const d=ago(range-1-k);return{t:d.toLocaleDateString("en-GB"),l:d.getDate()+"/"+(d.getMonth()+1),v:day[iso(d)]||0}});
 $("daily").innerHTML=bars(last,goal,"Pages per day");
 drawCalendar();
 drawPace();
 drawSeries();
 drawYears();
 S.sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
 $("ring").innerHTML=`<div class="ringrow">${ring(today/goal,"Daily goal progress")}<div><div class="n">${today}</div><div class="s">of ${goal} pages today${today>=goal?". Goal reached":""}</div></div></div><div class="week">${[0,1,2,3,4,5,6].map(k=>{const v=k<=dow&&act.has(iso(ago(dow-k)));return `<span><i class="${v?"on":""} ${k==dow?"now2":""}"></i>${"SMTWTFS"[k]}</span>`}).join("")}</div>`;
 const reading=B.filter(b=>b.shelf=="currently-reading"),lastAt=b=>Math.max(0,...S.filter(s=>s.book==b.id).map(s=>s.at));reading.sort((a,b)=>lastAt(b)-lastAt(a));const cur=reading[0];
 $("now").innerHTML=cur?`<div class="now">${spine(cur,1)}<div><h3>${esc(cur.title)}</h3><div class="s">${esc(cur.author)}</div><div class="bar"><i style="width:${cur.pages?Math.min(100,num(cur.current)/cur.pages*100):0}%"></i></div><div class="s">page ${num(cur.current)}${cur.pages?` of ${cur.pages}, ${Math.max(0,cur.pages-num(cur.current))} to go`:""}${pph&&cur.pages?`, about ${((cur.pages-num(cur.current))/pph).toFixed(1)} h left`:""}</div><div class="quick">${[10,25,50].map(n=>`<button data-quick="${n}" data-id="${esc(cur.id)}">+${n} pages</button>`).join("")}<button class="p" data-open="${esc(cur.id)}">Open book</button><button data-finish="${esc(cur.id)}">✓ I finished it</button></div></div></div>`:'<p class="s">Nothing on the go. Add the book you are reading with the button below.</p>';
 $("feed").innerHTML=S.slice(0,feedMax).map(s=>{const b=books[s.book]||{title:s.title||"Book"};return `<div class="row">${spine(b)}<div><b>${esc(b.title)}</b><div>${num(s.pages)} pages${s.minutes?" in "+clock(num(s.minutes))+paceText(s):""}</div><div class="s">${new Date(s.date+"T12:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}${s.note?" · "+esc(s.note):""}</div></div><div class="acts"><button data-edit="${esc(s.id)}">Edit</button><button data-del="${esc(s.id)}">Delete</button></div></div>`}).join("")||'<p class="s">No sessions yet. Add a book and log your first one.</p>';
 $("feedmore").hidden=S.length<=15;$("feedmore").textContent=feedMax>15?"Show recent only":`Show all ${S.length} sessions`;
 const sel=$("fbook"),keep=sel.value,rank={"currently-reading":0,"to-read":1,read:2};
 if(document.activeElement!=sel){sel.innerHTML='<option value="">Choose a book</option>'+B.slice().sort((a,b)=>rank[a.shelf]-rank[b.shelf]||a.title.localeCompare(b.title)).map(b=>`<option value="${esc(b.id)}">${b.shelf=="currently-reading"?"Reading: ":""}${esc(b.title)}</option>`).join("");sel.value=books[keep]?keep:""}
 const q=$("q").value.toLowerCase(),sh=$("shelf").value;
 const tf=$("tagfilter");if(document.activeElement!=tf){const v=tf.value;tf.innerHTML='<option value="">Any tag</option>'+allTags().map(t=>`<option>${esc(t)}</option>`).join("");tf.value=allTags().includes(v)?v:""}
 const F=B.filter(b=>(!sh||b.shelf==sh)&&(!tf.value||(b.tags||[]).includes(tf.value))&&(b.title+" "+b.author).toLowerCase().includes(q)).sort((a,b)=>rank[a.shelf]-rank[b.shelf]||(b.dateRead||"").localeCompare(a.dateRead||""));
 $("list").innerHTML=F.slice(0,60).map(b=>`<button class="book" data-open="${esc(b.id)}">${spine(b,1)}<span class="t">${esc(b.title)}</span><span class="s">${b.shelf=="currently-reading"?(b.pages?Math.round(num(b.current)/b.pages*100)+"% read":"Reading"):b.shelf=="read"?(b.rating?stars(b.rating)+(b.rating%1?" "+b.rating:""):"Read, not rated"):"To read"}</span></button>`).join("")+(F.length>60?`<p class="s full">Showing 60 of ${F.length}. Search to find the rest.</p>`:"")||'<p class="s full">No books here.</p>';
 const read=B.filter(b=>b.shelf=="read"), yr=String(new Date().getFullYear()), rated=read.filter(b=>b.rating);
 $("stiles").innerHTML=tile(read.length,"books read")+tile(total(yr),"read in "+yr)+tile(fmt(Math.max(0,read.reduce((a,b)=>a+(b.pages||0),0)+Object.keys(challenge.fix||{}).filter(k=>k.length==4).reduce((a,k)=>a+pagesFix(k),0))),"pages in books read")+tile(rated.length?(rated.reduce((a,b)=>a+b.rating,0)/rated.length).toFixed(2):"0","average rating");
 const M=[...Array(12)].map((_,k)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-11+k);const key=iso(d).slice(0,7),l=d.toLocaleDateString("en-GB",{month:"short"});return{t:l+" "+d.getFullYear(),l,v:S.filter(s=>s.date.startsWith(key)).reduce((a,s)=>a+s.pages,0)}});
 $("months").innerHTML=bars(M,0,"Pages per month","var(--blue)");
 const count=(f)=>{const o={};reads().forEach(b=>{const k=f(b);if(k)o[k]=(o[k]||0)+1});return o};
 $("years").innerHTML=hbars(Object.entries(count(r=>(r.when||"").slice(0,4))).sort().reverse().slice(0,8));
 const R=count(b=>b.rating);$("ratings").innerHTML=hbars(rated.length?[...new Set([5,4.5,4,3.5,3,2.5,2,1.5,1,0.5,...Object.keys(R).map(Number)])].sort((a,b)=>b-a).map(n=>[n,R[n]||0,stars(n)+(n%1?" "+n:"")]):[]);
 $("authors").innerHTML=hbars(Object.entries(count(b=>b.author)).sort((a,b)=>b[1]-a[1]).slice(0,8));
 recap(S,B);
 flair(S,B);
 strava();
 studio();
 if(openId&&$("dlg").open)drawBook();
}
