// Series, read from titles like "Heir of Fire (Throne of Glass, #3)"
const seriesOf=t=>{const m=String(t).match(/\(([^()]+?),?\s+#(\d+(?:\.\d+)?)([^()]*)\)\s*$/);return m?{name:m[1].trim(),no:+m[2],label:m[2]+(m[3].match(/^-[\d.]+/)||[""])[0]}:null};
// "Prison Healer" and "The Prison Healer" are the same series
const seriesKey=n=>String(n).toLowerCase().replace(/^(the|a|an)\s+/,"").replace(/\s+(series|trilogy|duology|saga)$/,"").replace(/[^\p{L}\p{N}*]+/gu," ").trim();
function allSeries(){
  const o={};
  Object.values(books).forEach(b=>{const s=seriesOf(b.title);if(!s)return;const g=(o[seriesKey(s.name)]=o[seriesKey(s.name)]||{name:s.name,L:[]});if(s.name.length>g.name.length)g.name=s.name;g.L.push({...b,no:s.no,label:s.label})});
  return Object.entries(o).map(([key,{name,L}])=>{
    L.sort((a,b)=>a.no-b.no);
    const read=L.filter(b=>b.shelf=="read").length,now=L.find(b=>b.shelf=="currently-reading"),next=L.find(b=>b.shelf=="to-read");
    // whole-number volumes below the highest one that are not in the library
    const have=new Set(L.map(b=>Math.floor(b.no))),gaps=[];for(let n=1;n<Math.floor(L[L.length-1].no);n++)if(!have.has(n))gaps.push(n);
    const state=now?"reading":read==L.length?"done":read?"started":"waiting";
    return {key,name,L,read,now,next,gaps,state};
  });
}
// each series keeps its own colour, picked from its name
const SERIES_COLOURS=["#8c2f39","#2f5d4a","#2d4a6b","#7a4a12","#5b3a68","#1f5c66","#8a3b1f","#43427a","#7d2a5a","#4d5a23"];
const seriesColour=n=>SERIES_COLOURS[[...seriesKey(n)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)%SERIES_COLOURS.length];
const shortTitle=t=>t.replace(/\s*\([^()]*\)\s*$/,"");
let serFilter="all",serSort="size";
function seriesDetails(s){
  const read=s.L.filter(b=>b.shelf=="read"),rated=s.L.filter(b=>rat(b.rating)),
    pages=read.reduce((n,b)=>n+num(b.pages)*(1+(b.rereads||[]).length),0),
    dates=s.L.flatMap(b=>[b.shelf=="read"?b.dateRead:"",...(b.rereads||[])]).filter(Boolean).map(String).sort(),
    avg=rated.length?rated.reduce((n,b)=>n+rat(b.rating),0)/rated.length:0,
    rereads=s.L.reduce((n,b)=>n+(b.rereads||[]).length,0);
  const authors={};s.L.forEach(b=>authors[b.author]=(authors[b.author]||0)+1);
  return {...s,pages,avg,rereads,first:dates[0]||"",last:dates[dates.length-1]||"",author:Object.keys(authors).sort((a,b)=>authors[b]-authors[a])[0]||""};
}
const monthYear=d=>d?new Date(d.slice(0,7)+"-15").toLocaleDateString("en-GB",{month:"short",year:"numeric"}):"";
// favourites are always your own choice, never guessed from ratings
const favPick=(label,list,chosen,attr)=>list.length?`<label class="favpick${list.some(b=>b.id==chosen)?" on":""}">♥ ${label}<select ${attr}><option value="">Choose one</option>${list.map(b=>`<option value="${esc(b.id)}"${b.id==chosen?" selected":""}>${esc(shortTitle(b.title))}</option>`).join("")}</select></label>`:"";
// a series can have several favourites (older saves held just one)
const seriesFavs=key=>[].concat(challenge.seriesFav?.[key]||[]);
const favChips=s=>{const L=s.L.filter(b=>b.shelf!="to-read"),on=seriesFavs(s.key);
  return s.L.length>1&&L.length?`<div class="favchips"><span>♥ Your favourites, pick as many as you like</span>${L.map(b=>`<button type="button" data-serfav="${esc(s.key)}" data-book="${esc(b.id)}" aria-pressed="${on.includes(b.id)}">${esc(shortTitle(b.title))}</button>`).join("")}</div>`:""};
document.addEventListener("click",async e=>{const el=e.target.closest?.("[data-serfav]");if(!el||!ready)return;
 const {serfav:key,book}=el.dataset,list=seriesFavs(key),next=list.includes(book)?list.filter(i=>i!=book):[...list,book];
 challenge={...challenge,seriesFav:{...challenge.seriesFav,[key]:next}};try{await store.settings()}catch(x){banner("Could not save your favourite.")}render()});
document.addEventListener("change",async e=>{const key=e.target.dataset?.yearfav;if(!key||!ready)return;
 const value=e.target.value;e.target.blur();
 challenge={...challenge,yearFav:{...challenge.yearFav,[key]:value}};try{await store.settings()}catch(x){banner("Could not save your favourite.")}render()});
function seriesCard(s){
  const vols=[...s.L.map(b=>({no:b.no,html:`<button class="v ${b.shelf}" data-open="${esc(b.id)}" data-tip="${esc(shortTitle(b.title))}" aria-label="${esc(b.title)}">${spine({...b,title:shortTitle(b.title)},true)}<small>${esc(b.label)}${rat(b.rating)?stars(b.rating)+`<b>${rat(b.rating)}</b>`:""}</small></button>`})),
    ...s.gaps.map(n=>({no:n,html:`<span class="v gap" data-tip="Volume ${n} is not in your library"><span class="cover"><b>?</b></span><small>${n}</small></span>`}))].sort((a,b)=>a.no-b.no).map(c=>c.html).join("");
  const badge={done:"Complete",reading:"Reading now",started:"In progress",waiting:"On the pile"}[s.state];
  const next=s.now?"Now reading "+shortTitle(s.now.title):s.next?"Up next: "+shortTitle(s.next.title):"";
  const facts=[[s.pages?fmt(s.pages):"","pages read"],[s.avg?stars(s.avg)+" "+s.avg.toFixed(2).replace(/\.?0+$/,""):"","average rating"],
    [monthYear(s.first),"started"],[s.state=="done"?monthYear(s.last):"","finished"],[s.rereads||"","rereads"]]
    .filter(f=>f[0]).map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join("");
  return `<article class="card ser ${s.state}" style="--sc:${seriesColour(s.name)}">
    <header><div><h3>${esc(s.name)}</h3><p>${esc(s.author)}</p></div><span class="seal">${badge}</span></header>
    <div class="vols">${vols}</div>
    <div class="prog"><div class="bar"><i style="width:${s.read/s.L.length*100}%"></i></div><span>${s.read} of ${s.L.length} read</span></div>
    ${facts?`<dl>${facts}</dl>`:""}
    ${favChips(s)}
    ${next?`<p class="next">${esc(next)}</p>`:""}
  </article>`;
}
function drawSeries(){
  const all=allSeries().map(seriesDetails),progress=s=>s.state=="reading"||s.state=="started";
  $("sertiles").innerHTML=tile(all.length,"series in your library")+tile(all.filter(progress).length,"in progress")+tile(all.filter(s=>s.state=="done").length,"all read")+tile(fmt(all.reduce((n,s)=>n+s.pages,0)),"pages read in series");
  const keep={all:()=>true,progress,done:s=>s.state=="done",waiting:s=>s.state=="waiting"},
    by={size:(a,b)=>b.L.length-a.L.length,rating:(a,b)=>b.avg-a.avg,recent:(a,b)=>b.last.localeCompare(a.last),name:()=>0};
  const list=all.filter(keep[serFilter]).sort((a,b)=>by[serSort](a,b)||a.name.localeCompare(b.name));
  document.querySelectorAll("[data-serf]").forEach(el=>el.setAttribute("aria-pressed",el.dataset.serf==serFilter));
  $("serlist").innerHTML=list.map(seriesCard).join("")||`<div class="card"><p class="s">${all.length?"No series here yet.":'Books with a series in the title, like "(Throne of Glass, #1)", show up here.'}</p></div>`;
}
document.addEventListener("click",e=>{const f=e.target.closest?.("[data-serf]");if(f){serFilter=f.dataset.serf;drawSeries()}});
document.addEventListener("change",e=>{if(e.target.id=="sersort"){serSort=e.target.value;drawSeries()}});
