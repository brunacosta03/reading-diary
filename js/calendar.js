// Reading calendar: two columns per month (days 1-15 and the rest), filled from the bottom up
let calYear=String(new Date().getFullYear());
// titles finished on each day (rereads only have a month, so they are not placed)
const finishedByDay=()=>{const o={};reads().forEach(r=>{if((r.when||"").length==10)(o[r.when]=o[r.when]||[]).push(r.title)});return o};
// every day between the start and finish date of a book
const readingByDay=()=>{const o={};Object.values(books).forEach(b=>{const a=b.started,z=b.dateRead;if(!a||!z||z.length!=10||a>z)return;for(const d=new Date(a+"T12:00");iso(d)<=z;d.setDate(d.getDate()+1))(o[iso(d)]=o[iso(d)]||[]).push(b.title)});return o};
const pagesByDay=()=>{const o={};Object.values(sessions).forEach(s=>o[s.date]=(o[s.date]||0)+s.pages);return o};
function drawCalendar(){
  const pages=pagesByDay(),done=finishedByDay(),span=readingByDay(),now=new Date(),today=iso(now);
  const years=[...new Set([String(now.getFullYear()),...Object.keys(pages),...Object.keys(done),...Object.keys(span)].map(d=>d.slice(0,4)))].sort().reverse();
  if(!years.includes(calYear))calYear=years[0];
  const all=[];for(const d=new Date(+calYear,0,1,12);d.getFullYear()==+calYear;d.setDate(d.getDate()+1))all.push(iso(d));
  const active=d=>pages[d]>0||!!done[d]||!!span[d];
  let best=[],run=[];for(const d of all){if(active(d)){run.push(d);if(run.length>best.length)best=[...run]}else run=[]}
  const inBest=new Set(best.length>1?best:[]);
  let cells="";
  for(let m=0;m<12;m++){
    const len=new Date(+calYear,m+1,0).getDate(),half=Math.floor(len/2);
    for(let n=1;n<=len;n++){
      const d=`${calYear}-${String(m+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`,second=n>half;
      const x=(m*2+(second?1:0))*15,y=(15-(second?n-half-1:n-1))*15;
      const kind=done[d]?"fin":inBest.has(d)?"best":pages[d]>0||span[d]?"read":d>today?"next":"none";
      const tip=new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})+(pages[d]?`: ${pages[d]} pages`:"")+(done[d]?` · finished ${done[d].join(", ")}`:span[d]?` · reading ${span[d].join(", ")}`:"");
      cells+=`<rect class="c-${kind}" x="${x}" y="${y}" width="12" height="12" rx="2.5" data-day="${d}" data-tip="${esc(tip)}"/>`;
    }
    cells+=`<text x="${m*30+13}" y="254" text-anchor="middle">${"JFMAMJJASOND"[m]}</text>`;
  }
  const count=all.filter(active).length;
  $("heat").innerHTML=`<div class="calhead"><div><div class="s">You've read</div><div class="n">${count} ${count==1?"day":"days"}</div><div class="s">${calYear==today.slice(0,4)?"so far this year":"in "+calYear}</div></div>
   <select id="calyear" aria-label="Calendar year">${years.map(y=>`<option${y==calYear?" selected":""}>${y}</option>`).join("")}</select></div>
   <svg class="cal" viewBox="0 0 357 258" role="img" aria-label="Reading calendar for ${calYear}">${cells}</svg>`;
  $("legend").innerHTML=[["best",`Best streak${inBest.size?` (${inBest.size} days)`:""}`],["read","Days read"],["fin","Finished a book"],["none","No reading"]].map(k=>`<span><i class="c-${k[0]}"></i>${k[1]}</span>`).join("");
}
document.addEventListener("change",e=>{if(e.target.id=="calyear"){calYear=e.target.value;drawCalendar()}});
