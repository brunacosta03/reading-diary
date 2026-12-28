// Running total month by month, one line per year
let yoyMode="books";
function drawYears(){
  const now=new Date(),cur=String(now.getFullYear());
  const years=[...new Set(reads().map(r=>(r.when||"").slice(0,4)).filter(Boolean).concat(cur))].sort().reverse().slice(0,3);
  const series=years.map(y=>{
    let total=0;const L=reads(y),last=y==cur?now.getMonth():11;
    const v=[...Array(last+1)].map((_,m)=>total+=L.filter(r=>+r.when.slice(5,7)==m+1).reduce((a,r)=>a+(yoyMode=="books"?1:r.pages||0),0));
    v[last]=Math.max(0,v[last]+(yoyMode=="books"?num(challenge[y]?.extra):pagesFix(y)));
    return {y,v};
  });
  const W=innerWidth<640?340:960,H=220,max=Math.max(1,...series.flatMap(s=>s.v)),x=m=>8+m*(W-16)/11,Y=v=>190-v/max*170;
  const colors=["var(--acc)","var(--blue)","var(--brass)"];
  const lines=series.map((s,i)=>`<polyline points="${s.v.map((v,m)=>x(m)+","+Y(v)).join(" ")}" fill="none" stroke="${colors[i]}" stroke-width="${i?2:3.5}" stroke-linejoin="round"/>`+
    s.v.map((v,m)=>`<circle cx="${x(m)}" cy="${Y(v)}" r="${i?3:4}" fill="${colors[i]}" data-tip="${monthName(m)} ${s.y}: ${fmt(v)} ${yoyMode}"/>`).join("")).join("");
  const m=now.getMonth();
  $("yoy").innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Running total of ${yoyMode} by year">${lines}<line x1="0" x2="${W}" y1="190" y2="190" stroke="var(--line)"/>${[...Array(12)].map((_,k)=>`<text x="${x(k)}" y="208" text-anchor="middle">${"JFMAMJJASOND"[k]}</text>`).join("")}</svg>
    <div class="legend">${series.map((s,i)=>`<span><i style="background:${colors[i]}"></i>${s.y}: <b>${fmt(s.v[s.v.length-1])}</b></span>`).join("")}</div>
    ${series.length>1?`<p class="s mid">By the end of ${monthName(m)}: ${series.map(q=>`${fmt(q.v[m])} ${yoyMode} in ${q.y}`).join(", ")}.</p>`:""}`;
}
document.addEventListener("click",e=>{const v=e.target.dataset?.yoy;if(!v)return;yoyMode=v;for(const b of $("yoymode").children)b.setAttribute("aria-pressed",b.dataset.yoy==v);drawYears()});
