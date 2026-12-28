// Book details dialog and tooltips
function drawBook(){
 if(books[openId])$("dlg").style.setProperty("--sc",bookColour(books[openId]));const b=books[openId];if(!b){$("dlg").close();return}
 const S=Object.values(sessions).filter(s=>s.book==openId).sort((a,b)=>b.date.localeCompare(a.date));
 $("dlg").innerHTML=`<div class="now">${spine(b,1)}<div><h3>${esc(b.title)}</h3><div class="s">${esc(b.author)}</div><div class="rate">${stars(b.rating)} <b>${b.rating?rat(b.rating):"Not rated"}</b><input type="range" data-rate min="0" max="5" step="0.25" value="${rat(b.rating)}" aria-label="Your rating, in quarter stars"></div></div></div>
 <div class="form" style="margin-top:16px"><label class="wide">Shelf<select data-move="${esc(b.id)}">${[["currently-reading","Reading"],["to-read","To read"],["read","Read"]].map(o=>`<option value="${o[0]}"${o[0]==b.shelf?" selected":""}>${o[1]}</option>`).join("")}</select></label><label class="wide">Total pages<input data-pages type="number" min="1" value="${num(b.pages)||""}"></label>${b.shelf=="currently-reading"?`<label class="wide">Current page<input data-current type="number" min="0" value="${num(b.current)||""}"></label>`:""}</div>
 <div class="form dates"><label class="wide">Started<input type="date" data-started value="${esc(b.started||"")}"></label><label class="wide">Finished<input type="date" data-finished value="${esc(b.dateRead||"")}"></label></div><div class="s" id="dmsg" role="status"></div>
 <button type="button" class="favbtn" data-fav aria-pressed="${isFav(b)}">${isFav(b)?"♥ In your favourites":"♡ Add to favourites"}</button>
 ${tagPicker(b)}
 ${coverPicker(b)}
 <p class="s">${S.length} ${S.length==1?"session":"sessions"}, ${fmt(S.reduce((a,s)=>a+s.pages,0))} pages, ${fmt(S.reduce((a,s)=>a+(s.minutes||0),0))} minutes logged${perHour(S.filter(s=>s.minutes>0&&s.pages>0))?`. Your pace on this book: ${fmt(perHour(S.filter(s=>s.minutes>0&&s.pages>0)))} pages/h`:""}</p>
 <label style="margin-top:8px">Read it again? Add the day you finished<input type="date" data-reread></label>
 ${(b.rereads||[]).map((w,i)=>`<div class="reread"><label>Reread ${i+1}${w.length==10?"":" · "+esc(w)+", pick the day"}<input type="date" data-rereadday="${i}" value="${w.length==10?esc(w):""}"></label><button type="button" data-unread="${i}" aria-label="Remove reread ${i+1}">✕</button></div>`).join("")}
 <div class="quick"><button class="p" data-quick="0" data-id="${esc(b.id)}">Log a session</button><button data-close>Close</button></div>`}
const patch=async p=>{const b=books[openId];if(!b||!ready)return;try{await store.put("books",b.id,{...b,...p});render()}catch(x){oops("msg",x)}};
document.addEventListener("click",e=>{const t=e.target.closest("[data-open],[data-quick],[data-close],[data-day],[data-unread]");if(!t)return;const d=t.dataset;
 if(d.unread!==undefined){patch({rereads:books[openId].rereads.filter((_,i)=>i!=+d.unread)});return}
 if(d.open){openId=d.open;drawBook();$("dlg").showModal()}
 else if("close" in d)$("dlg").close();
 else if(d.day){const L=Object.values(sessions).filter(s=>s.date==d.day).map(s=>`${s.title} (${s.pages} pages)`),F=(finishedByDay()[d.day]||[]).map(t=>"finished "+t),G=(readingByDay()[d.day]||[]).filter(t=>!(finishedByDay()[d.day]||[]).includes(t)).map(t=>"reading "+t);$("dayinfo").textContent=new Date(d.day+"T12:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})+": "+([...L,...F,...G].join(", ")||"no reading logged")}
 else if(d.quick!==undefined){const b=books[d.id];if(!b)return;if($("dlg").open)$("dlg").close();document.querySelector('[data-tab=today]').click();
  $("fbook").value=b.id;const from=b.shelf=="read"?0:num(b.current);$("ffrom").value=from;$("fto").value=+d.quick?Math.min(from+ +d.quick,b.pages||1e9):"";$("fto").focus();$("log").scrollIntoView({behavior:"smooth",block:"center"});$("msg").textContent="Check the pages and save."}});
// reading dates: typing a year fires early, so wait for a plausible one
document.addEventListener("change",e=>{const d=e.target.dataset||{},v=e.target.value;if(!("started" in d||"finished" in d)||(v&&v<"1900"))return;const b=books[openId];
 const from="started" in d?v:b.started,to="finished" in d?v:b.dateRead;
 if(from&&to&&from>to){$("dmsg").textContent="The start date must not be after the finish date.";return}
 patch("started" in d?{started:v}:{dateRead:v,shelf:v?"read":b.shelf})});
// tap the stars to rate, in quarter steps
document.addEventListener("click",e=>{const s=e.target.closest(".rate .sr");if(!s)return;const r=s.getBoundingClientRect();patch({rating:rat(Math.max(1,Math.ceil((e.clientX-r.left)/r.width*20))/4)})});
// live preview while dragging, saved on release
document.addEventListener("input",e=>{if(!("rate" in (e.target.dataset||{})))return;const box=e.target.parentElement;box.querySelector(".sr").style.setProperty("--r",e.target.value);box.querySelector("b").textContent=+e.target.value||"Not rated"});
document.addEventListener("change",e=>{if("rate" in (e.target.dataset||{}))patch({rating:rat(e.target.value)});
 if("pages" in (e.target.dataset||{}))patch({pages:num(e.target.value)});
 if("current" in (e.target.dataset||{})){const b=books[openId],v=num(e.target.value);patch({current:b.pages?Math.min(v,b.pages):v})}
 const v=e.target.value,full=/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>="1900",d=e.target.dataset||{};
 if("reread" in d&&full)patch({rereads:[...(books[openId].rereads||[]),v]});
 if("rereadday" in d&&full)patch({rereads:books[openId].rereads.map((w,i)=>i==+d.rereadday?v:w)})});
document.addEventListener("pointermove",e=>{const t=e.target.closest?.("[data-tip]"),tip=$("tip");if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;tip.style.left=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-8)+"px";tip.style.top=(e.clientY-36)+"px"});
