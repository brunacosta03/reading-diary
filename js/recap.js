// Book recap and session recap
const text=(label,v)=>`<div class="row"><div><div class="s">${label}</div><b>${esc(v)}</b></div></div>`;
const monthName=k=>new Date(2000,k,1).toLocaleDateString("en-GB",{month:"short"});
function yearPick(id,list){
 const sel=$(id),now=String(new Date().getFullYear()),years=[...new Set([now,...list])].sort().reverse(),y=years.includes(sel.value)?sel.value:now;
 if(document.activeElement!=sel){sel.innerHTML=years.map(v=>`<option>${esc(v)}</option>`).join("");sel.value=y}return y}
function recap(S,B){
 const y=yearPick("ryear",reads().map(r=>r.when.slice(0,4)));
 const done=reads(y).sort((a,b)=>a.when.localeCompare(b.when));
 const sized=done.filter(b=>b.pages>0).sort((a,b)=>a.pages-b.pages), total=sized.reduce((a,b)=>a+b.pages,0), noPages=done.length-sized.length;
 const rated=done.filter(b=>b.rating), au={};done.forEach(b=>b.author&&(au[b.author]=(au[b.author]||0)+1));
 const total_=done.length+num(challenge[y]?.extra);
 $("rch").innerHTML=challengeCard(y);
 if(document.activeElement!=$("cgoal"))$("cgoal").value=challenge[y]?.target||"";
 if(document.activeElement!=$("ccount"))$("ccount").value=total_;
 $("rbig").innerHTML=`<div class="n">${total_}</div><div>${total_==1?"book":"books"} finished in ${y}. ${total_>done.length?`Details below cover the ${done.length} in your import: `:""}${fmt(Math.max(0,total+pagesFix(y)))} pages${noPages?` (${noPages} without a page count)`:""}</div>`;
 $("rtiles").innerHTML=tile(sized.length?fmt(total/sized.length):"0","average book length")+tile(done.filter(b=>b.pages>=500).length,"books over 500 pages")+tile(done.filter(b=>b.rating==5).length,"five star reads")+tile(rated.length?(rated.reduce((a,b)=>a+b.rating,0)/rated.length).toFixed(1):"0","average rating");
 const M=[...Array(12)].map((_,k)=>({t:monthName(k),list:done.filter(r=>+r.when.slice(5,7)==k+1)}));M.forEach(m=>m.v=m.list.length);
 $("rmonths").innerHTML=M.map(m=>`<div class="mrow"><span class="s">${m.t}</span><div class="strip">${m.list.map(r=>`<button class="book" data-open="${esc(r.id)}" data-tip="${esc(r.title)}${r.again?" (reread)":""}" aria-label="${esc(r.title)}">${spine(r)}</button>`).join("")}</div><b>${m.v}</b></div>`).join("");
 const top10=Object.entries(au).sort((a,b)=>b[1]-a[1]).slice(0,10);
 $("rauthors").innerHTML=top10.map(a=>`<div class="au"><span>${esc(a[0])}</span><div class="bar"><i style="width:${a[1]/top10[0][1]*100}%"></i></div><span class="s">${a[1]} ${a[1]==1?"read":"reads"}</span></div>`).join("")||'<p class="s">No authors yet.</p>';
 const H=[],add=(label,b,extra)=>b&&H.push(`<div class="row">${spine(b)}<div><div class="s">${label}</div><b>${esc(b.title)}</b><div class="s">${esc(b.author)}${extra?" · "+esc(extra):""}</div></div></div>`);
 const big=sized[sized.length-1],small=sized[0];
 add("Longest book",big,big&&big.pages+" pages");add("Shortest book",small,small&&small.pages+" pages");
 add("First finish of the year",done[0]);add("Latest finish",done[done.length-1]);
 const fav=rated.slice().sort((a,b)=>b.rating-a.rating)[0];add("Top rated",fav,fav&&rat(fav.rating)+" ★");
 const top=Object.entries(au).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>1)H.push(text("Most read author",`${top[0]} (${top[1]} books)`));
 const bm=M.reduce((a,m)=>m.v>a.v?m:a,M[0]);if(bm.v)H.push(text("Month with most finishes",`${bm.t} (${bm.v})`));
 $("rhigh").innerHTML=H.join("")||'<p class="s">Nothing for this year yet.</p>';
 const undated=B.filter(b=>b.shelf=="read"&&!b.dateRead).length;
 $("rbooks").innerHTML=(done.map(b=>`<div class="row">${spine(b)}<div><b>${esc(b.title)}</b><div class="s">${esc(b.author)}${b.pages?" · "+b.pages+" pages":""}${b.again?" · reread":""}</div></div></div>`).join("")||'<p class="s">No finished books with a date in this year.</p>')+(undated?`<p class="s">${undated} read books have no "Date Read" in Goodreads, so they are not in any year.</p>`:"");
 sessionRecap(S);
}
function sessionRecap(S){
 const y=yearPick("syear",S.map(s=>s.date.slice(0,4)));
 const Y=S.filter(s=>s.date.startsWith(y)), day={};Y.forEach(s=>day[s.date]=(day[s.date]||0)+s.pages);
 const days=Object.keys(day).sort();let best=0,run=0,prev=null;
 for(const d of days){const t=Date.parse(d+"T12:00Z");run=prev!==null&&Math.round((t-prev)/864e5)==1?run+1:1;prev=t;best=Math.max(best,run)}
 const logged=Y.reduce((a,s)=>a+s.pages,0), mins=Y.reduce((a,s)=>a+(s.minutes||0),0);
 $("sbig").innerHTML=`<div class="n">${fmt(logged)}</div><div>${Y.length?`pages logged in ${y}`:`pages logged in ${y}. Your sessions will show up here as you log them.`}</div>`;
 $("sestiles").innerHTML=tile(Y.length,"sessions")+tile(days.length,"days with reading")+tile(best,"longest streak (days)")+tile(fmt(days.length?logged/days.length:0),"pages per reading day")+(mins?tile((mins/60).toFixed(1),"hours timed")+tile(fmt(perHour(Y.filter(s=>s.minutes>0&&s.pages>0))),"pages per hour"):"");
 const M=[...Array(12)].map((_,k)=>({t:monthName(k),l:monthName(k),v:Y.filter(s=>+s.date.slice(5,7)==k+1).reduce((a,s)=>a+s.pages,0)}));
 $("smonths").innerHTML=bars(M,0,"Pages logged each month","var(--blue)");
 const H=[],long=Y.slice().sort((a,b)=>b.pages-a.pages)[0],bd=days.reduce((a,d)=>!a||day[d]>day[a]?d:a,null);
 const when=d=>new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"long"});
 if(bd)H.push(text("Biggest reading day",`${when(bd)} (${day[bd]} pages)`));
 if(long)H.push(text("Longest session",`${long.pages} pages of ${long.title}, ${when(long.date)}`));
 const by={};Y.forEach(s=>by[s.title]=(by[s.title]||0)+s.pages);const tb=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
 if(tb)H.push(text("Most logged book",`${tb[0]} (${tb[1]} pages)`));
 $("shigh").innerHTML=H.join("")||'<p class="s">Nothing logged for this year yet.</p>';
}
