// The colourful, personal layer of every page: covers, a colour per book, small facts.
const bookColour=b=>seriesColour(seriesOf(b.title)?.name||b.author||b.title);
const dayLabel=(d,year=true)=>d?new Date(String(d).slice(0,10)+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",...(year?{year:"numeric"}:{})}):"";
const mini=b=>`<button class="mini" data-open="${esc(b.id)}" data-tip="${esc(shortTitle(b.title))} · ${esc(b.author)}" aria-label="${esc(b.title)}">${spine({...b,title:shortTitle(b.title)},true)}</button>`;
const ledge=(list,empty)=>list.length?`<div class="ledge">${list.map(mini).join("")}</div>`:`<p class="s">${empty}</p>`;
const facts=rows=>{const L=rows.filter(r=>r[0]);return L.length?`<dl class="facts">${L.map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl>`:""};
// a highlight: cover, colour and a line about why it is there
const feature=(label,b,note,rating)=>b?`<div class="feat" style="--sc:${bookColour(b)}">${books[b.id]?mini(books[b.id]):""}<div><span>${label}</span><b>${esc(shortTitle(b.title))}</b><small>${esc(note||b.author||"")}</small>${rat(rating)?`${stars(rating)} <small class="inl">${rat(rating)}</small>`:""}</div></div>`:"";
const plate=(label,value,note,i)=>`<div class="feat plain" style="--sc:var(--c${i})"><div><span>${label}</span><b>${esc(value)}</b>${note?`<small>${esc(note)}</small>`:""}</div></div>`;

function flair(S,B){
  const year=String(new Date().getFullYear()),done=reads(year).sort((a,b)=>b.when.localeCompare(a.when)),read=B.filter(b=>b.shelf=="read");
  flairFavs();flairToday(S,B);flairGoals(S,done);flairBooks(B);flairStats(read);flairRecap();flairSessions(S);
  document.querySelectorAll("#feed [data-edit]").forEach(el=>{const s=sessions[el.dataset.edit],b=s&&books[s.book];if(b)el.closest(".row").style.setProperty("--sc",bookColour(b))});
}
function flairFavs(){
  const L=favourites(),html=L.length?`<div class="ledge">${L.map(mini).join("")}</div>`:`<p class="s">No favourites yet. Import a fresh Goodreads CSV and your favorites shelf comes with it, or open a book and press the heart.</p>`;
  for(const id of ["favs","favs2"]){$(id).innerHTML=html;$(id+"count").textContent=L.length?`${L.length} ${L.length==1?"book":"books"}`:""}
}
function flairToday(S,B){
  const reading=B.filter(b=>b.shelf=="currently-reading"),lastAt=b=>Math.max(0,...S.filter(s=>s.book==b.id).map(s=>s.at)),cur=reading.sort((a,b)=>lastAt(b)-lastAt(a))[0],hero=$("now").closest(".card");
  hero.style.setProperty("--sc",cur?bookColour(cur):"var(--c1)");
  if(cur){
    const mine=S.filter(s=>s.book==cur.id),mins=mine.reduce((n,s)=>n+num(s.minutes),0),days=new Set(mine.map(s=>s.date)).size,
      recent=mine.filter(s=>s.date>=iso(ago(13))),perDay=recent.reduce((n,s)=>n+s.pages,0)/Math.max(1,new Set(recent.map(s=>s.date)).size),
      left=num(cur.pages)-num(cur.current),eta=perDay&&left>0?new Date(Date.now()+Math.ceil(left/perDay)*864e5):null,series=seriesOf(cur.title);
    $("now").insertAdjacentHTML("beforeend",(series?`<p class="tag">${esc(series.name)}, book ${esc(series.label)}</p>`:"")+facts([[cur.pages?Math.min(100,Math.round(num(cur.current)/cur.pages*100))+"%":"","completed"],[dayLabel(cur.started,false),"started"],[days||"","days with it"],[mins?clock(mins):"","time spent"],[eta?dayLabel(iso(eta),false):"","likely finish"]]));
  }
  const pile=B.filter(b=>b.shelf=="to-read");
  $("pile").innerHTML=ledge(pile.slice(0,10),"Nothing waiting. Add to-read books on Goodreads and import again.");
  $("pilecount").textContent=pile.length?`${pile.length} waiting`:"";
}
function flairGoals(S,done){
  const sel=$("apbook"),keep=sel.value,rank={"currently-reading":0,read:1,"to-read":2};
  if(document.activeElement!=sel){sel.innerHTML=Object.values(books).sort((a,b)=>rank[a.shelf]-rank[b.shelf]||(b.dateRead||"").localeCompare(a.dateRead||"")).map(b=>`<option value="${esc(b.id)}">${b.shelf=="currently-reading"?"Reading: ":""}${esc(b.title)}</option>`).join("");if(books[keep])sel.value=keep}
  if(!$("apdate").value)$("apdate").value=iso(ago(1));
  $("wall").innerHTML=ledge(done.slice(0,18),"Your finished books of the year will line up here.");
  $("wallcount").textContent=done.length?`latest ${Math.min(18,done.length)} of ${done.length}`:"";
  const day={};S.forEach(s=>day[s.date]=(day[s.date]||0)+s.pages);
  const month=iso(new Date()).slice(0,7),hit=Object.keys(day).filter(d=>d.startsWith(month)&&day[d]>=goal).length,best=Math.max(0,...Object.values(day));
  $("goalfacts").innerHTML=facts([[hit,"days on goal this month"],[Object.keys(day).filter(d=>day[d]>=goal).length,"days on goal in total"],[best?fmt(best):"","best day, in pages"]]);
}
function flairBooks(B){
  const count=f=>B.filter(f).length;
  $("btiles").innerHTML=tile(count(b=>b.shelf=="currently-reading"),"on the nightstand")+tile(count(b=>b.shelf=="to-read"),"waiting to be read")+tile(count(b=>b.shelf=="read"),"finished")+tile(count(isFav),"favourites");
  document.querySelectorAll("#list .book").forEach(el=>{const b=books[el.dataset.open];if(b)el.style.setProperty("--sc",bookColour(b))});
}
function flairStats(read){
  const loved=read.filter(b=>rat(b.rating)==5).sort((a,b)=>(b.dateRead||"").localeCompare(a.dateRead||""));
  // every quarter step has its own column
  const rated=read.filter(b=>rat(b.rating)),steps=[...Array(20)].map((_,i)=>(i+1)/4),n=steps.map(v=>rated.filter(b=>rat(b.rating)==v).length),max=Math.max(1,...n),
    name=v=>(Math.floor(v)||"")+["","¼","½","¾"][v%1*4];
  $("ratings").innerHTML=rated.length?`<div class="rcols">${steps.map((v,i)=>`<div class="rcol${v%1?"":" whole"}" data-tip="${v} stars: ${n[i]} ${n[i]==1?"book":"books"}"><b>${n[i]||""}</b><i style="height:${n[i]/max*120}px"></i><span>${name(v)}</span></div>`).join("")}</div><p class="s">Stars, in quarter steps. ${rated.length} rated books.</p>`:'<p class="s">No ratings yet.</p>';
  $("loved").innerHTML=ledge(loved.slice(0,18),"Give a book five stars and it moves in here.");
  $("lovedcount").textContent=loved.length?`${loved.length} books`:"";
  const by={};reads().forEach(r=>{if(r.author)(by[r.author]=by[r.author]||[]).push(r)});
  $("authors").innerHTML=`<div class="authors">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).slice(0,6).map(([name,L],i)=>{
    const unique=[...new Map(L.map(r=>[r.id,r])).values()],rated=unique.filter(b=>rat(b.rating)),avg=rated.length?rated.reduce((n,b)=>n+rat(b.rating),0)/rated.length:0,
      top=[...unique].sort((a,b)=>rat(b.rating)-rat(a.rating)).slice(0,4);
    return `<div class="author" style="--sc:${seriesColour(name)}"><header><span>${i+1}</span><div><h3>${esc(name)}</h3><p>${L.length} reads${avg?` ${stars(avg)} ${avg.toFixed(2).replace(/\.?0+$/,"")}`:""}</p></div></header>${ledge(top,"")}</div>`}).join("")}</div>`;
}
function flairRecap(){
  const y=$("ryear").value,done=reads(y).sort((a,b)=>a.when.localeCompare(b.when));
  const best=[...new Map([...done].sort((a,b)=>rat(b.rating)-rat(a.rating)).map(r=>[r.id,r])).values()];
  $("rfan").innerHTML=best.slice(0,5).map(mini).join("");
  if(!done.length)return;
  const sized=done.filter(b=>b.pages>0).sort((a,b)=>a.pages-b.pages),au={},months={};
  done.forEach(b=>{if(b.author)au[b.author]=(au[b.author]||0)+1;const m=+b.when.slice(5,7)-1;if(m>=0)months[m]=(months[m]||0)+1});
  const top=Object.entries(au).sort((a,b)=>b[1]-a[1])[0],busy=Object.entries(months).sort((a,b)=>b[1]-a[1])[0],big=sized[sized.length-1],small=sized[0],first=done[0],last=done[done.length-1];
  const chosen=best.find(b=>b.id==challenge.yearFav?.[y]);
  $("rhigh").innerHTML=(chosen?feature("Your favourite of the year",chosen,chosen.author,chosen.rating):"")+`<div class="feat pick">${favPick(chosen?"Change your pick":"Your favourite of the year",[...best].sort((a,b)=>a.title.localeCompare(b.title)),chosen?.id,`data-yearfav="${esc(y)}"`)}</div>`
    +feature("The doorstopper",big,big&&`${fmt(big.pages)} pages`)+feature("The quick one",small,small&&`${fmt(small.pages)} pages`)
    +feature("Opened the year",first,first&&dayLabel(first.when,false))+feature("Latest finish",last,last&&dayLabel(last.when,false))
    +(top&&top[1]>1?plate("Author of the year",top[0],`${top[1]} books`,2):"")+(busy?plate("Busiest month",monthName(+busy[0]),`${busy[1]} finished`,3):"")
    +(big?plate("All your pages, stacked",`${(Math.max(0,sized.reduce((n,b)=>n+b.pages,0)+pagesFix(y))/2*0.1/1000).toFixed(2)} m tall`,"at about 0.1 mm a sheet",4):"");
}
function flairSessions(S){
  const y=$("syear").value,Y=S.filter(s=>s.date.startsWith(y)),day={},by={};
  Y.forEach(s=>{day[s.date]=(day[s.date]||0)+s.pages;by[s.book]=(by[s.book]||0)+s.pages});
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
  $("sfan").innerHTML=top.slice(0,5).map(([id])=>books[id]?mini(books[id]):"").join("");
  if(!Y.length)return;
  const long=[...Y].sort((a,b)=>b.pages-a.pages)[0],bd=Object.keys(day).sort((a,b)=>day[b]-day[a])[0],wd=[0,0,0,0,0,0,0];
  Y.forEach(s=>wd[new Date(s.date+"T12:00").getDay()]+=s.pages);
  $("shigh").innerHTML=feature("Most logged book",books[top[0][0]],`${fmt(top[0][1])} pages logged`)+feature("Longest session",books[long.book],`${long.pages} pages, ${dayLabel(long.date,false)}`)
    +plate("Biggest reading day",dayLabel(bd,false),`${day[bd]} pages`,2)+plate("Favourite weekday",["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][wd.indexOf(Math.max(...wd))],`${fmt(Math.max(...wd))} pages`,3);
}
