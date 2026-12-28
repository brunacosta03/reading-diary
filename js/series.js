// Series, read from titles like "Heir of Fire (Throne of Glass, #3)"
const seriesOf=t=>{const m=String(t).match(/\(([^()]+?),?\s+#(\d+(?:\.\d+)?)([^()]*)\)\s*$/);return m?{name:m[1].trim(),no:+m[2],label:m[2]+(m[3].match(/^-[\d.]+/)||[""])[0]}:null};
function allSeries(){
  const o={};
  Object.values(books).forEach(b=>{const s=seriesOf(b.title);if(s)(o[s.name]=o[s.name]||[]).push({...b,no:s.no,label:s.label})});
  return Object.entries(o).map(([name,L])=>{
    L.sort((a,b)=>a.no-b.no);
    const read=L.filter(b=>b.shelf=="read").length,now=L.find(b=>b.shelf=="currently-reading"),next=L.find(b=>b.shelf=="to-read");
    // whole-number volumes below the highest one that are not in the library
    const have=new Set(L.map(b=>Math.floor(b.no))),gaps=[];for(let n=1;n<Math.floor(L[L.length-1].no);n++)if(!have.has(n))gaps.push(n);
    const state=now?"reading":read==L.length?"done":read?"started":"waiting";
    return {name,L,read,now,next,gaps,state};
  });
}
function drawSeries(){
  const all=allSeries(),order={reading:0,started:1,waiting:2,done:3};
  all.sort((a,b)=>order[a.state]-order[b.state]||b.L.length-a.L.length||a.name.localeCompare(b.name));
  $("sertiles").innerHTML=tile(all.length,"series in your library")+tile(all.filter(s=>s.state=="reading"||s.state=="started").length,"in progress")+tile(all.filter(s=>s.state=="done").length,"all read")+tile(all.filter(s=>s.state=="waiting").length,"not started");
  const short=t=>t.replace(/\s*\([^()]*\)\s*$/,"");
  $("serlist").innerHTML=all.map(s=>{
    const chips=[...s.L.map(b=>({no:b.no,html:`<button class="vol ${b.shelf}" data-open="${esc(b.id)}" data-tip="${esc(short(b.title))}" aria-label="${esc(b.title)}">${esc(b.label)}</button>`})),
      ...s.gaps.map(n=>({no:n,html:`<span class="vol gap" data-tip="Volume ${n} is not in your library">${n}</span>`}))].sort((a,b)=>a.no-b.no).map(c=>c.html).join("");
    const line=s.now?"Reading "+short(s.now.title):s.next?"Up next: "+short(s.next.title):s.state=="done"?"All read":"";
    return `<div class="card ser"><h3>${esc(s.name)}</h3><div class="s">${s.read} of ${s.L.length} in your library read</div><div class="bar"><i style="width:${s.read/s.L.length*100}%"></i></div><div class="vols">${chips}</div><div class="s">${esc(line)}</div></div>`;
  }).join("")||'<div class="card"><p class="s">Books with a series in the title, like "(Throne of Glass, #1)", show up here.</p></div>';
}
