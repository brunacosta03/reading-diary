// Reading pace, Strava style. Only sessions with a time count.
const timedSessions=()=>Object.values(sessions).filter(s=>s.minutes>0&&s.pages>0).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);
const perHour=L=>{const m=L.reduce((a,s)=>a+s.minutes,0);return m?L.reduce((a,s)=>a+s.pages,0)/m*60:0};
const clock=min=>min>=60?`${Math.floor(min/60)}h ${String(Math.round(min%60)).padStart(2,"0")}m`:`${Math.round(min)}m`;
// minutes per page, written like a running pace (1:15 /page)
const split=ph=>{const sec=Math.round(3600/ph);return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`};
const paceText=s=>s.minutes>0&&s.pages>0?` · ${fmt(s.pages/s.minutes*60)} pages/h`:"";
function drawPace(){
  const L=timedSessions();
  if(!L.length){$("pace").innerHTML='<p class="s">Add the minutes to a session, or use the timer, and your pace shows up here.</p>';return}
  const d30=iso(ago(29)),d60=iso(ago(59)),d7=iso(ago(new Date().getDay()));
  const now=perHour(L.filter(s=>s.date>=d30)),before=perHour(L.filter(s=>s.date>=d60&&s.date<d30)),all=perHour(L),main=now||all;
  const diff=now&&before?Math.round((now/before-1)*100):null;
  const top=(f)=>L.reduce((a,s)=>f(s)>f(a)?s:a),fast=top(s=>s.pages/s.minutes),long=top(s=>s.minutes),big=top(s=>s.pages);
  const day=d=>new Date(d+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const pr=(label,value,s)=>`<div class="pr"><div class="s">${label}</div><b>${value}</b><div class="s">${esc(s.title)} · ${day(s.date)}</div></div>`;
  const stat=(n,label)=>`<div><div class="n">${n}</div><div class="s">${label}</div></div>`;
  const week=L.filter(s=>s.date>=d7);
  $("pace").innerHTML=`<div class="pacetop">${stat(fmt(main),"pages per hour"+(now?", last 30 days":""))}${stat(split(main),"minutes per page")}${stat(clock(week.reduce((a,s)=>a+s.minutes,0)),"time read this week")}${stat(clock(L.reduce((a,s)=>a+s.minutes,0)),"total time read")}</div>
   ${diff===null?"":`<p class="trend">${diff>0?"▲":diff<0?"▼":"■"} ${diff==0?"Same pace as":Math.abs(diff)+"% "+(diff>0?"faster":"slower")+" than"} the 30 days before</p>`}
   ${L.length>1?bars(L.slice(-30).map(s=>({t:s.title+", "+day(s.date),l:day(s.date),v:Math.round(s.pages/s.minutes*60)})),Math.round(all),"Pages per hour in each session","var(--blue)").replace("dashed line: goal of","dashed line: your average,"):""}
   <h3>Personal records</h3><div class="prs">${pr("Fastest session",fmt(fast.pages/fast.minutes*60)+" pages/h",fast)}${pr("Longest session",clock(long.minutes),long)}${pr("Most pages in one session",fmt(big.pages)+" pages",big)}</div>`;
}
// pace while you fill in the form
document.addEventListener("input",e=>{if(!["ffrom","fto","fmin"].includes(e.target.id))return;const p=num($("fto").value)-num($("ffrom").value),m=num($("fmin").value);$("msg").textContent=p>0&&m>0?`Pace: ${fmt(p/m*60)} pages/h, ${split(p/m*60)} min per page`:""});
