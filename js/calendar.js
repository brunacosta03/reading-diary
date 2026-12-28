// Reading calendar: two columns per month (days 1-15 and the rest), filled from the bottom up
let calYear=String(new Date().getFullYear());
// titles finished on each day (rereads only have a month, so they are not placed)
const finishedByDay=()=>{const o={};reads().forEach(r=>{if((r.when||"").length==10)(o[r.when]=o[r.when]||[]).push(r.title)});return o};
// every day between the start and finish date of a book
const readingByDay=()=>{const o={};Object.values(books).forEach(b=>{const a=b.started,z=b.dateRead;if(!a||!z||z.length!=10||a>z)return;for(const d=new Date(a+"T12:00");iso(d)<=z;d.setDate(d.getDate()+1))(o[iso(d)]=o[iso(d)]||[]).push(b.title)});return o};
const pagesByDay=()=>{const o={};Object.values(sessions).forEach(s=>o[s.date]=(o[s.date]||0)+s.pages);return o};
// days marked by hand, for reading that was never logged
const markedDays=()=>new Set(challenge.days||[]);
// every day with any reading: logged, finished, between start and finish, or marked
const activeDays=()=>new Set([...Object.entries(pagesByDay()).filter(e=>e[1]>0).map(e=>e[0]),...Object.keys(finishedByDay()),...Object.keys(readingByDay()),...markedDays()]);
async function markDays(read){
  const from=$("mfrom").value,to=$("mto").value;
  if(!ready||!from||!to||from>to){$("mmsg").textContent="Choose a start date that is not after the end date.";return}
  const set=markedDays();
  for(const d=new Date(from+"T12:00");iso(d)<=to;d.setDate(d.getDate()+1))read?set.add(iso(d)):set.delete(iso(d));
  challenge={...challenge,days:[...set].sort()};
  try{await store.settings();render()}catch(x){oops("mmsg",x)}
}
document.addEventListener("click",e=>{if(e.target.dataset?.mark)markDays(e.target.dataset.mark=="yes")});
function drawCalendar(){
  const pages=pagesByDay(),done=finishedByDay(),span=readingByDay(),marked=markedDays(),now=new Date(),today=iso(now);
  const years=[...new Set([String(now.getFullYear()),...Object.keys(pages),...Object.keys(done),...Object.keys(span),...marked].map(d=>d.slice(0,4)))].sort().reverse();
  if(!years.includes(calYear))calYear=years[0];
  const all=[];for(const d=new Date(+calYear,0,1,12);d.getFullYear()==+calYear;d.setDate(d.getDate()+1))all.push(iso(d));
  const active=d=>pages[d]>0||!!done[d]||!!span[d]||marked.has(d);
  let best=[],run=[];for(const d of all){if(active(d)){run.push(d);if(run.length>best.length)best=[...run]}else run=[]}
  const inBest=new Set(best.length>1?best:[]);
  let cells="";
  for(let m=0;m<12;m++){
    const len=new Date(+calYear,m+1,0).getDate(),half=Math.floor(len/2);
    for(let n=1;n<=len;n++){
      const d=`${calYear}-${String(m+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`,second=n>half;
      const x=(m*2+(second?1:0))*20,y=(15-(second?n-half-1:n-1))*15;
      const kind=done[d]?"fin":inBest.has(d)?"best":pages[d]>0||span[d]||marked.has(d)?"read":d>today?"next":"none";
      const tip=new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})+(pages[d]?`: ${pages[d]} pages`:"")+(done[d]?` · finished ${done[d].join(", ")}`:span[d]?` · reading ${span[d].join(", ")}`:"");
      cells+=`<rect class="c-${kind}" x="${x}" y="${y}" width="17" height="12" rx="3" data-day="${d}" data-tip="${esc(tip)}"/>`;
    }
    cells+=`<text x="${m*40+18.5}" y="254" text-anchor="middle">${"JFMAMJJASOND"[m]}</text>`;
  }
  const count=all.filter(active).length;
  if($("heat").querySelector("details[open]")&&$("heat").contains(document.activeElement)&&document.activeElement.type=="date")return;
  const end=calYear==today.slice(0,4)?today:calYear+"-12-31";
  const books_=reads(calYear).length,undated=books_-all.reduce((n,d)=>n+(done[d]||[]).length,0);
  const key=[["best","Best streak"],["read","Days read"],["fin","Finished a book"],["none","No reading"]].map(k=>`<span><i class="c-${k[0]}"></i>${k[1]}</span>`).join("");
  $("heat").innerHTML=`<div class="calgrid"><div class="calside">
     <select id="calyear" aria-label="Calendar year">${years.map(y=>`<option${y==calYear?" selected":""}>${y}</option>`).join("")}</select>
     <div class="calstats">
       <div><div class="n">${count}</div><div class="s">${count==1?"day":"days"} read ${calYear==today.slice(0,4)?"so far":"in "+calYear}</div></div>
       <div><div class="n">${inBest.size}</div><div class="s">days in your best streak</div></div>
       <div><div class="n">${books_}</div><div class="s">books finished${undated>0?`, ${undated} without a day`:""}</div></div>
     </div>
     <div class="legend">${key}</div>
   </div><div class="calmain">
     <svg class="cal" viewBox="0 0 477 258" role="img" aria-label="Reading calendar for ${calYear}">${cells}</svg>
     <div class="s" id="dayinfo">Select a square to see that day.</div>
     <details class="mark"><summary>Add days you read</summary><div class="form"><label class="wide">From<input type="date" id="mfrom" value="${calYear}-01-01"></label><label class="wide">To<input type="date" id="mto" value="${end}"></label><button type="button" class="p wide" data-mark="yes">Mark as read</button><button type="button" class="wide" data-mark="no">Remove marks</button></div><div class="s" id="mmsg" role="status"></div></details>
   </div></div>`;
}
document.addEventListener("change",e=>{if(e.target.id=="calyear"){calYear=e.target.value;drawCalendar()}});
