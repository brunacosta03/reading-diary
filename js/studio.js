// The shared shell and the extra tools of every tab
const Y0=()=>String(new Date().getFullYear());
const plural=(n,w)=>`${fmt(n)} ${w}${n==1?"":"s"}`;
const mean=L=>L.length?L.reduce((a,v)=>a+v,0)/L.length:0;
const stars1=v=>v?v.toFixed(2).replace(/\.?0+$/,""):"";
const allS=()=>Object.entries(sessions).map(([id,s])=>({...s,id}));
const readBooks=()=>Object.values(books).filter(b=>b.shelf=="read");
const card=(title,body,extra="")=>`<div class="card ${extra}"><h2>${title}</h2>${body}</div>`;
const slot=(id,where,el)=>{let n=$(id);if(!n){n=document.createElement("div");n.id=id;el.insertAdjacentElement(where,n)}return n};

/* page banner: title, one true sentence and a fan of covers */
function banners(){
  const S=allS(),y=Y0(),done=reads(y).sort((a,b)=>String(b.when).localeCompare(a.when)),read=readBooks(),
    today=S.filter(s=>s.date==iso(ago(0))).reduce((a,s)=>a+s.pages,0),st=streaks(),series=allSeries(),
    cur=Object.values(books).filter(b=>b.shelf=="currently-reading"),top=[...read].filter(b=>rat(b.rating)==5).sort((a,b)=>String(b.dateRead).localeCompare(a.dateRead));
  const hour=new Date().getHours(),hello=hour<12?"Good morning":hour<19?"Good afternoon":"Good evening";
  const P={
    today:[`${hello}, Bruna`,new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}),[[today,"pages today"],[st.now,"day streak"],[total(y),"books in "+y],[cur.length,"on the go"]],[...cur,...done.filter(b=>!cur.some(c=>c.id==b.id))]],
    training:["Reading journal","Every session you have logged",[[S.length,"sessions"],[fmt(S.reduce((a,s)=>a+s.pages,0)),"pages logged"],[clock(S.reduce((a,s)=>a+num(s.minutes),0)),"time read"],[st.best,"best streak"]],done],
    goalstab:["Goals and trophies",`What ${y} is building up to`,[[total(y),"books"],[num(challenge[y]?.target)||"not set","book goal"],[goal,"pages a day"]],done],
    books:["Your library","Everything you own, finished or want",[[Object.keys(books).length,"books"],[read.length,"finished"],[Object.values(books).filter(b=>b.shelf=="to-read").length,"waiting"]],[...read].sort((a,b)=>String(b.dateRead).localeCompare(a.dateRead))],
    series:["Sagas and series","Where you are in every world",[[series.length,"series"],[series.filter(s=>s.state=="done").length,"complete"],[series.filter(s=>s.state=="reading"||s.state=="started").length,"open"],[fmt(series.map(seriesDetails).reduce((a,s)=>a+s.pages,0)),"pages"]],series.flatMap(s=>s.L.slice(0,1))],
    stats:["Insights","Your whole reading life",[[read.length,"books"],[stars1(mean(read.map(b=>rat(b.rating)).filter(Boolean)))||"0","average stars"],[new Set(read.map(b=>b.author)).size,"authors"],[fmt(Math.max(0,reads().reduce((a,r)=>a+num(r.pages),0))),"pages"],[total(y),"books in "+y]],top]
  };
  for(const [id,[title,sub,stats,covers]] of Object.entries(P)){
    const el=slot("ph-"+id,"afterbegin",$(id));el.className="phero";
    el.innerHTML=`<div class="ptext"><h2>${title}</h2><p>${esc(sub)}</p><dl>${stats.map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl></div><div class="pfan">${covers.slice(0,5).map(b=>books[b.id]?mini(books[b.id]):"").join("")}</div>`;
  }
}

/* Today: memories and latest finishes */
function todayExtras(){
  const md=iso(new Date()).slice(5),near=r=>{if(String(r.when).length<10)return false;const d=Math.abs(new Date(Y0()+"-"+r.when.slice(5)+"T12:00")-new Date(Y0()+"-"+md+"T12:00"))/864e5;return d<=7&&r.when.slice(0,4)<Y0()};
  const past=reads().filter(near).sort((a,b)=>b.when.localeCompare(a.when)).slice(0,6),last=reads().filter(r=>r.when.length==10).sort((a,b)=>b.when.localeCompare(a.when)).slice(0,4);
  const row=(r,note)=>`<button type="button" class="memo" data-open="${esc(r.id)}">${spine(books[r.id]||r)}<span><b>${esc(shortTitle(r.title))}</b><small>${note}</small>${rat(r.rating)?stars(r.rating):""}</span></button>`;
  slot("today-more","afterend",$("ph-today").parentElement.querySelector(".cta")).className="duo";
  $("today-more").innerHTML=card("Just finished",last.map(r=>row(r,dayLabel(r.when))).join("")||'<p class="s">Nothing finished yet.</p>')
    +card("Around this time before",past.map(r=>row(r,"Finished "+dayLabel(r.when))).join("")||'<p class="s">No books finished around this date in earlier years.</p>');
}

/* Goals: where the year is heading, and badges */
function goalExtras(){
  const y=Y0(),now=new Date(),doy=Math.max(1,Math.ceil((now-new Date(now.getFullYear(),0,1))/864e5)),left=Math.max(0,365-doy),
    n=total(y),done=reads(y),pages=Math.max(0,done.reduce((a,r)=>a+num(r.pages),0)+pagesFix(y)),
    mk=iso(now).slice(0,7),mpages=reads(mk).reduce((a,r)=>a+num(r.pages),0),mgoal=num(challenge.goals?.month?.pages??DEF.month.pages),
    mleft=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
  const tileF=(v,l,note)=>`<div><b>${v}</b><span>${l}</span><small>${note}</small></div>`;
  slot("goal-forecast","beforebegin",$("wall").closest(".card")).innerHTML=card("Where you are heading",`<div class="bigs">
    ${tileF(Math.round(n/doy*365),"books by 31 December",`at ${(n/doy*7).toFixed(1)} books a week`)}
    ${tileF(fmt(pages/doy*365),"pages by 31 December",`at ${fmt(pages/doy)} pages a day in finished books`)}
    ${tileF(mgoal>mpages?fmt((mgoal-mpages)/mleft):"Done","pages a day for this month",mgoal>mpages?`${fmt(mgoal-mpages)} left in ${plural(mleft,"day")}`:"monthly page goal reached")}
    ${tileF(left,"days left in "+y,"")}</div>`);
  const read=readBooks(),all=reads(),st=streaks(),S=allS(),day={};S.forEach(s=>day[s.date]=(day[s.date]||0)+s.pages);
  const done_=allSeries().filter(s=>s.state=="done"&&s.L.length>1).length,month=Math.max(0,...Object.values(all.reduce((o,r)=>(o[r.when.slice(0,7)]=(o[r.when.slice(0,7)]||0)+1,o),{})));
  const B=[["📚","Bookworm","books finished",all.length,[10,50,100,250,500]],["📖","Page turner","pages in finished books",all.reduce((a,r)=>a+num(r.pages),0),[5000,25000,50000,100000,250000]],
    ["🐉","Saga slayer","complete series",done_,[1,5,10,25,50]],["🧱","Brick lifter","books over 600 pages",read.filter(b=>b.pages>=600).length,[1,5,10,25,50]],
    ["🔥","On fire","day streak",st.best,[7,14,30,100,365]],["🌙","Marathon","pages in one day",Math.max(0,...Object.values(day)),[50,100,200,300,500]],
    ["⭐","True love","five star books",read.filter(b=>rat(b.rating)==5).length,[1,10,25,50,100]],["🔁","Old friends","rereads",all.filter(r=>r.again).length,[1,5,10,25,50]],
    ["🗓️","Big month","books in one month",month,[3,5,10,15,20]],["✍️","Explorer","different authors",new Set(read.map(b=>b.author)).size,[10,25,50,100,200]]];
  slot("goal-badges","afterend",$("goal-forecast")).innerHTML=card("Badges",`<div class="badges">${B.map(([icon,name,what,v,steps],i)=>{
    const lvl=steps.filter(s=>v>=s).length,next=steps[lvl],from=steps[lvl-1]||0;
    return `<div class="medal${lvl?"":" locked"}" style="--sc:var(--c${i%5+1})"><i>${icon}</i><b>${name}</b><em>${lvl?"Level "+lvl:"Locked"}</em><span>${fmt(v)} ${what}</span><div class="bar"><u style="width:${next?(v-from)/(next-from)*100:100}%"></u></div><small>${next?`${fmt(next-v)} to level ${lvl+1}`:"Top level"}</small></div>`}).join("")}</div>`);
}

/* Books: three views, sorting, more filters */
const lib={view:["grid","list","table"].includes(ls.get("libview"))?ls.get("libview"):"grid",sort:"recent",rating:"",year:"",max:48};
function libTools(){
  if($("libtools"))return;
  $("list").insertAdjacentHTML("beforebegin",`<div id="libtools"><div class="form"><label>Sort by<select id="lsort"><option value="recent">Recently finished</option><option value="title">Title</option><option value="author">Author</option><option value="rating">Rating</option><option value="long">Longest</option><option value="short">Shortest</option></select></label>
    <label>Stars<select id="lrating"><option value="">Any</option><option value="5">5 only</option><option value="4">4 and up</option><option value="3">3 and up</option><option value="low">Under 3</option><option value="none">Not rated</option></select></label>
    <label>Year finished<select id="lyear"></select></label><div class="seg" id="lview">${["grid","list","table"].map(v=>`<button type="button" data-lview="${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join("")}</div></div><p class="s" id="lcount" role="status"></p></div>`);
}
function drawLibrary(){
  libTools();
  const q=$("q").value.toLowerCase(),sh=$("shelf").value,tag=$("tagfilter").value,years=[...new Set(reads().map(r=>r.when.slice(0,4)))].sort().reverse();
  if(document.activeElement!=$("lyear"))$("lyear").innerHTML='<option value="">Any</option>'+years.map(y=>`<option${y==lib.year?" selected":""}>${esc(y)}</option>`).join("");
  const inYear=lib.year?new Set(reads(lib.year).map(r=>r.id)):null,
    okR=b=>{const r=rat(b.rating);return !lib.rating||(lib.rating=="none"?!r&&b.shelf=="read":lib.rating=="low"?r&&r<3:r>=+lib.rating)},
    last=b=>[b.dateRead,...(b.rereads||[])].filter(Boolean).map(String).sort().pop()||"",rank={"currently-reading":0,read:1,"to-read":2};
  const by={recent:(a,b)=>rank[a.shelf]-rank[b.shelf]||last(b).localeCompare(last(a)),title:(a,b)=>a.title.localeCompare(b.title),author:(a,b)=>String(a.author).localeCompare(b.author),
    rating:(a,b)=>rat(b.rating)-rat(a.rating),long:(a,b)=>num(b.pages)-num(a.pages),short:(a,b)=>(num(a.pages)||1e9)-(num(b.pages)||1e9)};
  const F=Object.values(books).filter(b=>(!sh||b.shelf==sh)&&(!tag||(b.tags||[]).includes(tag))&&(b.title+" "+b.author).toLowerCase().includes(q)&&okR(b)&&(!inYear||inYear.has(b.id))).sort((a,b)=>by[lib.sort](a,b)||a.title.localeCompare(b.title)),L=F.slice(0,lib.max);
  const status=b=>b.shelf=="currently-reading"?(b.pages?Math.round(num(b.current)/b.pages*100)+"% read":"Reading"):b.shelf=="to-read"?"To read":rat(b.rating)?stars(b.rating)+" <em>"+rat(b.rating)+"</em>":"Not rated";
  const views={
    grid:()=>L.map(b=>`<button class="book" data-open="${esc(b.id)}" style="--sc:${bookColour(b)}">${spine(b,1)}<span class="t">${esc(shortTitle(b.title))}</span><span class="s">${status(b)}</span></button>`).join(""),
    list:()=>L.map(b=>{const s=seriesOf(b.title);return `<button class="lrow" data-open="${esc(b.id)}" style="--sc:${bookColour(b)}">${spine(b)}<span><b>${esc(shortTitle(b.title))}</b><small>${esc(b.author)}</small>${s?`<i>${esc(s.name)} #${esc(s.label)}</i>`:""}</span><span class="right">${status(b)}<small>${b.pages?num(b.pages)+" pages":""}${last(b)?" · "+dayLabel(last(b).length==10?last(b):last(b)+"-01"):""}</small></span></button>`}).join(""),
    table:()=>`<div class="scroll full"><table><thead><tr><th>Title</th><th>Author</th><th>Pages</th><th>Stars</th><th>Finished</th><th>Reads</th></tr></thead><tbody>${L.map(b=>`<tr><th><button class="link" data-open="${esc(b.id)}">${esc(shortTitle(b.title))}</button></th><td>${esc(b.author)}</td><td>${num(b.pages)||""}</td><td>${rat(b.rating)||""}</td><td>${b.dateRead?dayLabel(b.dateRead):""}</td><td>${b.shelf=="read"?1+(b.rereads||[]).length:""}</td></tr>`).join("")}</tbody></table></div>`};
  $("list").className="shelfgrid v-"+lib.view;
  $("list").innerHTML=(L.length?views[lib.view]():'<p class="s full">No books match. Clear a filter to see more.</p>')+(F.length>L.length?`<button type="button" class="full" id="lmore">Show more (${F.length-L.length} left)</button>`:"");
  $("lcount").textContent=`${plural(F.length,"book")}, ${fmt(F.reduce((a,b)=>a+num(b.pages),0))} pages`;
  document.querySelectorAll("[data-lview]").forEach(el=>el.setAttribute("aria-pressed",el.dataset.lview==lib.view));
}

/* Series: search, what to read next, favourites tucked away */
let serQuery="";const openFavs=new Set();
function seriesExtras(){
  if(!$("serq"))$("sersort").insertAdjacentHTML("beforebegin",'<input id="serq" type="search" placeholder="Find a series or author" aria-label="Find a series or author">');
  const next=allSeries().filter(s=>s.next&&s.read).slice(0,8);
  slot("ser-next","beforebegin",$("sertiles").nextElementSibling).innerHTML=next.length?card("Continue your series",`<div class="nexts">${next.map(s=>`<button type="button" class="memo" data-open="${esc(s.next.id)}">${spine(books[s.next.id])}<span><b>${esc(shortTitle(s.next.title))}</b><small>${esc(s.name)}, book ${esc(s.next.label)}</small><small>${s.read} of ${s.L.length} read</small></span></button>`).join("")}</div>`):"";
  filterSeries();
}
function filterSeries(){
  document.querySelectorAll("#serlist .ser").forEach(el=>{
    el.hidden=!el.querySelector("header").textContent.toLowerCase().includes(serQuery);
    const f=el.querySelector(".favchips");if(!f||f.closest("details"))return;
    const key=f.querySelector("[data-serfav]").dataset.serfav,d=document.createElement("details"),n=f.querySelectorAll('[aria-pressed="true"]').length;
    d.className="favfold";d.open=openFavs.has(key);d.innerHTML=`<summary>♥ ${n?plural(n,"favourite"):"Pick your favourites"}</summary>`;f.replaceWith(d);d.append(f);
    d.addEventListener("toggle",()=>d.open?openFavs.add(key):openFavs.delete(key));
  });
}
const plainDrawSeries=drawSeries;
drawSeries=function(){plainDrawSeries();filterSeries()};

/* Stats: a year by month grid, lengths and years side by side */
function statExtras(){
  const all=reads(),read=readBooks(),years=[...new Set(all.map(r=>r.when.slice(0,4)))].sort().reverse(),
    cell=(y,m)=>all.filter(r=>r.when.startsWith(y+"-"+String(m+1).padStart(2,"0"))).length,max=Math.max(1,...years.flatMap(y=>[...Array(12)].map((_,m)=>cell(y,m))));
  const heat=`<div class="scroll"><table class="heatm"><thead><tr><th>Year</th>${[...Array(12)].map((_,m)=>`<td>${monthName(m)}</td>`).join("")}<td>Total</td></tr></thead><tbody>${years.map(y=>`<tr><th>${esc(y)}</th>${[...Array(12)].map((_,m)=>{const n=cell(y,m);return `<td><span style="--p:${Math.round(n/max*100)}%" class="${n/max>.5?"hi":""}" data-tip="${monthName(m)} ${esc(y)}: ${plural(n,"book")}">${n||""}</span></td>`}).join("")}<td><b>${all.filter(r=>r.when.startsWith(y)).length}</b></td></tr>`).join("")}</tbody></table></div>`;
  const bins=[["under 200",0,199],["200 to 299",200,299],["300 to 399",300,399],["400 to 499",400,499],["500 to 599",500,599],["600 to 799",600,799],["800 and up",800,1e9]].map(([l,a,b])=>({l,L:read.filter(x=>x.pages>0&&x.pages>=a&&x.pages<=b)}));
  const lengths=columns(bins.map(b=>({v:b.L.length,l:b.l,tip:`${b.l} pages: ${plural(b.L.length,"book")}`})))
    +`<p class="s">Average rating by length: ${bins.filter(b=>b.L.some(x=>rat(x.rating))).map(b=>`${b.l} <b>${stars1(mean(b.L.map(x=>rat(x.rating)).filter(Boolean)))}</b>`).join(", ")}</p>`;
  const perYear=`<div class="scroll"><table><thead><tr><th>Year</th><th>Books</th><th>Pages</th><th>Average length</th><th>Average stars</th><th>Five stars</th><th>Authors</th></tr></thead><tbody>${years.map(y=>{const L=reads(y),p=L.filter(r=>r.pages>0);return `<tr><th>${esc(y)}</th><td>${L.length}</td><td>${fmt(Math.max(0,p.reduce((a,r)=>a+r.pages,0)+pagesFix(y)))}</td><td>${fmt(mean(p.map(r=>r.pages)))}</td><td>${stars1(mean(L.map(r=>rat(r.rating)).filter(Boolean)))}</td><td>${L.filter(r=>rat(r.rating)==5).length}</td><td>${new Set(L.map(r=>r.author)).size}</td></tr>`}).join("")}</tbody></table></div>`;
  const span=read.filter(b=>b.started&&b.dateRead>=b.started).map(b=>({b,d:Math.round((new Date(b.dateRead)-new Date(b.started))/864e5)+1})).sort((a,b)=>a.d-b.d);
  const byP=read.filter(b=>b.pages>0).sort((a,b)=>b.pages-a.pages);
  const recs=feature("Longest book ever",byP[0],byP[0]&&fmt(byP[0].pages)+" pages")+feature("Shortest book ever",byP.at(-1),byP.at(-1)&&fmt(byP.at(-1).pages)+" pages")
    +(span.length?feature("Devoured fastest",span[0].b,plural(span[0].d,"day"))+feature("Longest companion",span.at(-1).b,plural(span.at(-1).d,"day")):"");
  slot("stat-more","beforebegin",$("yoy").closest(".card")).innerHTML=years.length?card("Every month you have read",heat)+card("Year by year",perYear)+card("How long your books are",lengths)+card("All time records",`<div class="hl">${recs}</div>`):"";
}

/* recaps: a poster to save and share */
function poster(year,kind){
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d"),css=getComputedStyle(document.documentElement),col=n=>css.getPropertyValue("--c"+n).trim()||"#8c2f39";
  const text=(t,px,py,size,color="#2a2119",font="Fraunces, serif",weight=600,align="left",maxW=920)=>{x.fillStyle=color;x.font=`${weight} ${size}px ${font}`;x.textAlign=align;let s=String(t);while(x.measureText(s).width>maxW&&s.length>4)s=s.slice(0,-2)+"…";x.fillText(s,px,py)};
  const box=(px,py,w,h,color)=>{x.fillStyle=color;x.beginPath();x.roundRect(px,py,w,h,18);x.fill()};
  x.fillStyle="#f6efdf";x.fillRect(0,0,1080,1350);box(0,0,1080,420,col(1));
  const sess=kind=="sessions",done=reads(year),S=allS().filter(s=>s.date.startsWith(year)),
    pages=sess?S.reduce((a,s)=>a+s.pages,0):Math.max(0,done.reduce((a,r)=>a+num(r.pages),0)+pagesFix(year));
  text(sess?`My ${year} in reading sessions`:`My ${year} in books`,80,110,48,"#fff8ea");
  text(fmt(sess?pages:total(year)),80,300,190,"#fff8ea");text(sess?"pages logged":"books finished",80,370,40,"#f0d9a8","Figtree, sans-serif",400);
  const rated=done.map(r=>rat(r.rating)).filter(Boolean),mins=S.reduce((a,s)=>a+num(s.minutes),0);
  (sess?[[S.length,"sessions"],[new Set(S.map(s=>s.date)).size,"days read"],[mins?clock(mins):"0","time read"]]:[[fmt(pages),"pages"],[stars1(mean(rated))||"0","average stars"],[rated.filter(v=>v==5).length,"five stars"]])
    .forEach(([v,l],i)=>{const px=80+i*313;box(px,460,294,170,col(i+2));text(v,px+147,550,62,"#fff8ea",undefined,600,"center",270);text(l,px+147,600,28,"#fff8ea","Figtree, sans-serif",400,"center")});
  const M=[...Array(12)].map((_,m)=>{const k=year+"-"+String(m+1).padStart(2,"0");return sess?S.filter(s=>s.date.startsWith(k)).reduce((a,s)=>a+s.pages,0):done.filter(r=>r.when.startsWith(k)).length}),max=Math.max(1,...M);
  text(sess?"Pages each month":"Books each month",80,710,36);
  M.forEach((v,m)=>{const px=80+m*78,h=Math.max(6,v/max*190);box(px,940-h,58,h,v==max?col(1):col(3));if(v)text(fmt(v),px+29,928-h,22,"#2a2119","Figtree, sans-serif",600,"center",76);text(monthName(m)[0],px+29,976,24,"#6f6252","Figtree, sans-serif",400,"center")});
  const by={};(sess?S:done).forEach(e=>{const id=sess?e.book:e.id;by[id]=(by[id]||0)+(sess?e.pages:rat(e.rating))});
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).filter(([id])=>books[id]).slice(0,5);
  text(sess?"Where the pages went":"Best rated",80,1045,36);
  top.forEach(([id,v],i)=>{const b=books[id],py=1100+i*48;box(80,py-26,14,32,col(i%5+1));text(shortTitle(b.title),112,py,30,"#2a2119",undefined,600,"left",700);text(sess?fmt(v)+" pages":rat(b.rating)+" ★",1000,py,28,"#6f6252","Figtree, sans-serif",400,"right",200)});
  const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=`reading-${sess?"sessions":"books"}-${year}.png`;a.click();
}
function recapExtras(){
  for(const [sec,id,kind] of [["recap","ryear","books"],["srecap","syear","sessions"]])if(!$("post-"+kind))$(sec).querySelector(".big").insertAdjacentHTML("afterend",`<button type="button" class="poster" id="post-${kind}" data-poster="${kind}" data-year="${id}">⬇ Save this year as an image</button>`);
  const y=$("syear").value,day={};allS().filter(s=>s.date.startsWith(y)).forEach(s=>day[s.date]=(day[s.date]||0)+s.pages);
  const first=new Date(+y,0,1),max=Math.max(1,...Object.values(day)),cells=[...Array(first.getDay()).fill(null)];
  for(let d=new Date(+y,0,1,12);d.getFullYear()==+y;d.setDate(d.getDate()+1))cells.push(iso(d));
  slot("sess-year","beforebegin",$("shigh").closest(".card")).innerHTML=card("Every logged day",`<div class="scroll"><div class="yeargrid">${cells.map(d=>d?`<span style="--p:${day[d]?25+Math.round(day[d]/max*75):0}%" data-tip="${dayLabel(d,false)}: ${plural(day[d]||0,"page")}"></span>`:"<i></i>").join("")}</div></div><p class="s">Darker means more pages.</p>`);
}

/* shell: search, quick log, settings menu */
function shell(){
  if($("finder"))return;
  const side=document.querySelector(".side"),menu=document.createElement("details");menu.className="settings";menu.innerHTML="<summary>⚙ Settings</summary><div></div>";
  menu.lastChild.append(...side.children);side.innerHTML='<button type="button" id="findbtn">🔍 Search <kbd>Ctrl K</kbd></button>';side.append(menu);
  document.body.insertAdjacentHTML("beforeend",'<dialog id="finder" aria-label="Search"><input id="fq" type="search" placeholder="Search a book, author or page" aria-label="Search"><div id="fres"></div></dialog><button type="button" id="fab">+ Log reading</button>');
}
function find(){
  const q=$("fq").value.trim().toLowerCase(),tabs=[...document.querySelectorAll("nav [data-tab]")].filter(t=>q&&t.textContent.toLowerCase().includes(q)),
    L=Object.values(books).filter(b=>q?(b.title+" "+b.author).toLowerCase().includes(q):b.shelf=="currently-reading").slice(0,8);
  $("fres").innerHTML=tabs.map(t=>`<button type="button" class="memo" data-go="${t.dataset.tab}"><span><b>Go to ${esc(t.textContent)}</b></span></button>`).join("")
    +L.map(b=>`<button type="button" class="memo" data-found="${esc(b.id)}">${spine(b)}<span><b>${esc(shortTitle(b.title))}</b><small>${esc(b.author)}</small></span></button>`).join("")||`<p class="s">${q?"Nothing matches.":"Start typing."}</p>`;
}
const openFinder=()=>{if(document.querySelector("dialog[open]"))return;$("fq").value="";find();$("finder").showModal();$("fq").focus()};
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=="k"){e.preventDefault();openFinder()}
  else if(e.key=="Enter"&&e.target.id=="fq"){e.preventDefault();$("fres").querySelector("button")?.click()}
});
document.addEventListener("click",e=>{
  const t=e.target.closest?.("button");
  if(!e.target.closest?.(".settings"))document.querySelector(".settings")?.removeAttribute("open");
  if(e.target.id=="finder")$("finder").close();
  if(!t)return;
  if(t.id=="findbtn")openFinder();
  else if(t.dataset.go){$("finder").close();document.querySelector(`nav [data-tab=${t.dataset.go}]`).click()}
  else if(t.dataset.found){$("finder").close();const open=document.createElement("button");open.dataset.open=t.dataset.found;open.hidden=true;document.body.append(open);open.click();open.remove()}
  else if(t.id=="fab"){document.querySelector("nav [data-tab=today]").click();const cur=Object.values(books).find(b=>b.shelf=="currently-reading");
    if(cur){$("fbook").value=cur.id;$("ffrom").value=num(cur.current)}$("log").closest(".card").scrollIntoView({behavior:"smooth",block:"center"});$("fto").focus({preventScroll:true})}
  else if(t.dataset.lview){lib.view=t.dataset.lview;ls.set("libview",lib.view);drawLibrary()}
  else if(t.id=="lmore"){lib.max+=48;drawLibrary()}
  else if(t.dataset.poster)poster($(t.dataset.year).value,t.dataset.poster);
});
document.addEventListener("input",e=>{
  if(e.target.id=="fq")find();
  else if(e.target.id=="serq"){serQuery=e.target.value.toLowerCase();filterSeries()}
});
document.addEventListener("change",e=>{const k={lsort:"sort",lrating:"rating",lyear:"year"}[e.target.id];if(k){lib[k]=e.target.value;lib.max=48;drawLibrary()}});
function studio(){shell();banners();todayExtras();goalExtras();drawLibrary();seriesExtras();statExtras();recapExtras();applyProfile()}
