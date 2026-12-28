// Logging sessions, timer and adding books
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const can=m=>{if(!ready){$(m).textContent="Your data is still loading. Try again in a moment."}return ready};
const oops=(m,e)=>$(m).textContent="Could not save ("+(e.code||e.message)+"). Please try again.";
document.querySelector("nav").onclick=e=>{const t=e.target.dataset.tab;if(!t)return;for(const b of e.currentTarget.children){b.setAttribute("aria-selected",b.dataset.tab==t);$(b.dataset.tab).hidden=b.dataset.tab!=t}};
$("fbook").onchange=()=>{const b=books[$("fbook").value];$("ffrom").value=b?(b.shelf=="read"?0:b.current||0):""};
$("log").onsubmit=async e=>{e.preventDefault();if(!can("msg"))return;const b=books[$("fbook").value],from=num($("ffrom").value),to=num($("fto").value);
 if(!b||to<=from){$("msg").textContent="Choose a book and an end page higher than the start page.";return}
 if(b.pages&&to>b.pages){$("msg").textContent=`This book has ${b.pages} pages.`;return}
 $("save").disabled=true;
 try{const date=$("fdate").value;await store.put("sessions",uid(),{book:b.id,title:b.title,date,from,to,pages:to-from,minutes:num($("fmin").value),note:$("fnote").value.trim(),at:Date.now()});
  const done=b.pages&&to>=b.pages;await store.put("books",b.id,{...b,current:to,...(!b.started&&b.shelf!="read"?{started:date}:{}),shelf:done?"read":"currently-reading",dateRead:done?date:b.dateRead||""});
  $("msg").textContent=done?"Book finished!":`Saved: ${to-from} pages.`;for(const i of ["fmin","fto","fnote"])$(i).value="";$("ffrom").value=to;render()
  if(done&&b.shelf!="read"){openId=b.id;drawBook();$("dlg").showModal();$("dmsg").textContent="Book finished! How many stars?"}}
 catch(x){oops("msg",x)}$("save").disabled=false};
let t0=ls.get("t0");
const tick=()=>{if(t0){const s=Math.floor((Date.now()-t0)/1000);$("timer").textContent=`Stop (${Math.floor(s/60)}:${String(s%60).padStart(2,"0")})`}};
$("timer").onclick=()=>{if(t0){$("fmin").value=Math.max(1,Math.round((Date.now()-t0)/60000));t0=null;$("timer").textContent="Start timer";$("msg").textContent="Enter the page you reached and save."}else t0=Date.now();ls.set("t0",t0);tick()};
setInterval(tick,1000);tick();
$("goal").onchange=async()=>{if(!ready)return;goal=num($("goal").value)||50;try{await store.settings()}catch(x){oops("msg",x)}render()};
document.addEventListener("click",async e=>{const b=e.target,id=b.dataset.del;if(!id||!ready)return;
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Confirm?";setTimeout(()=>{delete b.dataset.sure;b.textContent="Delete"},4000);return}
 const s=sessions[id],bk=s&&books[s.book];try{await store.del("sessions",id);if(bk&&bk.current==s.to)await store.put("books",bk.id,{...bk,current:s.from});render()}catch(x){oops("msg",x)}});
document.addEventListener("change",async e=>{const id=e.target.dataset?.move;if(!id||!ready)return;const b=books[id],shelf=e.target.value;e.target.blur();
 try{await store.put("books",id,{...b,shelf,dateRead:shelf=="read"?b.dateRead||iso(new Date()):b.dateRead||""});render()}catch(x){oops("imsg",x)}});
$("add").onsubmit=async e=>{e.preventDefault();if(!can("imsg"))return;const id="m"+uid();
 try{await store.put("books",id,{id,title:$("atitle").value.trim()||"Untitled",author:$("aauthor").value.trim(),pages:num($("apages").value),shelf:"currently-reading",current:0,rating:0,dateRead:""});e.target.reset();$("imsg").textContent="Book added.";render()}catch(x){oops("imsg",x)}};
$("syear").onchange=$("ryear").onchange=e=>{e.target.blur();render()};
$("q").oninput=$("shelf").onchange=render;
$("tagfilter").onchange=e=>{e.target.blur();render()};
// pages you forgot to log, straight from the goals card
$("apform").onsubmit=async e=>{e.preventDefault();if(!can("apmsg"))return;
 const b=books[$("apbook").value],date=$("apdate").value,n=num($("appages").value),move=$("apmove").checked;
 if(!b||!n||!date){$("apmsg").textContent="Choose a day, a book and the pages you read.";return}
 if(date>iso(new Date())){$("apmsg").textContent="That day has not happened yet.";return}
 const from=move&&b.shelf!="read"?num(b.current):0,to=b.pages?Math.min(b.pages,from+n):from+n;
 if(to<=from){$("apmsg").textContent=`This book is already at its last page. Untick the bookmark box to add the pages.`;return}
 try{await store.put("sessions",uid(),{book:b.id,title:b.title,date,from,to,pages:to-from,minutes:0,note:"",at:Date.now()});
  if(move&&b.shelf!="read"){const done=b.pages&&to>=b.pages;await store.put("books",b.id,{...b,current:to,shelf:done?"read":"currently-reading",dateRead:done?date:b.dateRead||""})}
  $("appages").value="";render();$("apmsg").textContent=`Added ${to-from} pages to ${new Date(date+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"})}.`}
 catch(x){oops("apmsg",x)}};
