// Reading challenge and reading goals
const reads=(y="")=>Object.values(books).flatMap(b=>[...(b.shelf!="to-read"&&b.dateRead?[{...b,when:b.dateRead}]:[]),...(b.rereads||[]).map(w=>({...b,when:String(w),again:true}))]).filter(r=>r.when.startsWith(y));
const readIn=y=>reads(y).length;
const total=y=>readIn(y)+num(challenge[y]?.extra);
function challengeCard(y){
 const g=num(challenge[y]?.target),n=total(y),now=new Date(),cur=String(now.getFullYear());
 const badge=`<div class="badge">${g&&n>=g?"<em>Completed</em>":""}<strong>${esc(y)}</strong>Reading<br>challenge</div>`;
 if(!g)return `<div class="ch">${badge}<div><h2>${esc(y)} reading challenge</h2><p>${n} books read. How many do you want to read in ${esc(y)}?</p><form class="yeargoal" data-yeargoal="${esc(y)}"><input type="number" min="1" inputmode="numeric" required placeholder="e.g. 100" aria-label="Books goal for ${esc(y)}"><button class="p">Set goal</button></form></div></div>`;
 const doy=Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),0,0))/864e5),days=new Date(now.getFullYear(),1,29).getMonth()==1?366:365;
 const d=n-Math.floor(g*doy/days),pace=y!=cur?"":d>0?`${d} ${d==1?"book":"books"} ahead of schedule`:d<0?`${-d} ${d==-1?"book":"books"} behind schedule`:"Right on schedule";
 return `<div class="ch">${badge}<div><h2>${esc(y)} reading challenge</h2><div>${n>=g?"Congrats! ":""}You have read <b>${n}</b> books of your goal of <b>${g}</b>.</div><div class="bar"><i style="width:${Math.min(100,n/g*100)}%"></i></div><div class="mid s">${Math.round(n/g*100)}%</div><div class="mid">${pace}</div><button class="full" data-challenge style="width:100%;margin-top:10px">View challenge</button></div></div>`}
document.addEventListener("click",e=>{if(e.target.closest("[data-challenge]"))document.querySelector("[data-tab=recap]").click()});
let period="year";
const DEF={year:{pages:20000},month:{books:5,pages:1700},week:{books:1,pages:400}};
const goalOf=k=>{const y=String(new Date().getFullYear());return k=="books"&&period=="year"?num(challenge[y]?.target):num(challenge.goals?.[period]?.[k]??DEF[period][k])};
const stack=(p,color)=>{const n=Math.round(Math.min(1,p)*8);return `<svg viewBox="0 0 120 112" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${[14,22,10,18,26,12,20,16][i]}" y="${98-i*13}" width="${[92,80,96,86,72,94,82,88][i]}" height="11" rx="3" fill="${i<n?color:"var(--line)"}"/>`).join("")}</svg>`};
// your own corrections (to match Fable, say) are kept as a difference, so new reading still adds to them
const periodKey=p=>p=="year"?String(new Date().getFullYear()):p=="month"?iso(new Date()).slice(0,7):iso(ago(new Date().getDay()));
const fixOf=(p,k)=>challenge.fix?.[periodKey(p)]?.[k]||0;
// a corrected yearly page count also shows in the recaps, the story and the charts
const pagesFix=y=>challenge.fix?.[y]?.pages||0;
let goalCounts={};
function drawGoals(){
 if($("goals").contains(document.activeElement))return;
 const now=new Date(),y=String(now.getFullYear()),dow=now.getDay(),week=[...Array(dow+1)].map((_,k)=>iso(ago(k)));
 const list=period=="year"?reads(y):period=="month"?reads(iso(now).slice(0,7)):reads().filter(r=>week.includes(r.when));
 const logged=Object.values(sessions).filter(s=>week.includes(s.date)).reduce((a,s)=>a+s.pages,0);
 const items=[["books",period=="year"?total(y):list.length,"Books finished","var(--acc)"],["pages",period=="week"?logged:list.reduce((a,r)=>a+(r.pages||0),0),period=="week"?"Pages logged":"Pages in finished books","var(--vio)"]];
 goalCounts={};
 $("goals").innerHTML=items.map(([k,computed,label,color])=>{const own=k=="books"&&period=="year",fix=own?num(challenge[y]?.extra):fixOf(period,k),
  v=own?computed:Math.max(0,computed+fix),g=goalOf(k),width=t=>`style="--w:${t.length+.3}ch"`;
  goalCounts[k]=own?computed-fix:computed;
  return `<div class="goal">${stack(g?v/g:0,color)}<div class="n"><input class="ginl vin" type="text" inputmode="numeric" data-val="${k}" value="${fmt(v)}" ${width(fmt(v))} aria-label="${label}, click to correct" title="Click to correct this number"> <span>of <input class="ginl" type="text" inputmode="numeric" data-goal="${k}" value="${g?fmt(g):""}" placeholder="set" ${width(g?fmt(g):"set")} aria-label="${label} goal, click to edit" title="Click to change your goal"></span></div><div class="s">${label}</div>${fix?`<button type="button" class="fixreset" data-unfix="${k}">Corrected by you (${fix>0?"+":""}${fmt(fix)}). Undo</button>`:""}</div>`}).join("")}
async function setFix(k,fix){
 const y=String(new Date().getFullYear());
 if(k=="books"&&period=="year")challenge={...challenge,[y]:{...challenge[y],extra:Math.max(0,fix)}};
 else{const key=periodKey(period);challenge={...challenge,fix:{...challenge.fix,[key]:{...challenge.fix?.[key],[k]:fix}}}}
 try{await store.settings()}catch(x){oops("msg",x)}render()}
document.addEventListener("change",e=>{const k=e.target.dataset?.val;if(!k||!ready)return;const typed=e.target.value.replace(/\D/g,"");e.target.blur();
 if(typed==="")drawGoals();else setFix(k,num(typed)-goalCounts[k])});
document.addEventListener("click",e=>{const k=e.target.dataset?.unfix;if(k&&ready){e.target.blur();setFix(k,0)}});
$("period").onclick=e=>{const p=e.target.dataset.p;if(!p)return;period=p;for(const b of $("period").children)b.setAttribute("aria-pressed",b==e.target);drawGoals()};
document.addEventListener("change",async e=>{const k=e.target.dataset?.goal;if(!k||!ready)return;const v=num(e.target.value.replace(/\D/g,"")),y=String(new Date().getFullYear());
 if(k=="books"&&period=="year")challenge={...challenge,[y]:{...challenge[y],target:v}};
 else challenge={...challenge,goals:{...challenge.goals,[period]:{...challenge.goals?.[period],[k]:v}}};
 e.target.blur();try{await store.settings()}catch(x){oops("msg",x)}render()});
const saveChallenge=async()=>{if(!ready)return;const y=$("ryear").value,v=$("ccount").value;
 challenge={...challenge,[y]:{target:num($("cgoal").value),extra:v===""?0:Math.max(0,num(v)-readIn(y))}};try{await store.settings()}catch(x){oops("msg",x)}document.activeElement.blur();render()};
$("cgoal").onchange=$("ccount").onchange=saveChallenge;
document.addEventListener("submit",async e=>{const y=e.target.dataset?.yeargoal;if(!y)return;e.preventDefault();if(!ready)return;const v=num(e.target.querySelector("input").value);if(v<1)return;
 challenge={...challenge,[y]:{...challenge[y],target:v}};document.activeElement.blur();try{await store.settings()}catch(x){oops("msg",x)}render()});
