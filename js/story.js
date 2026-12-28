// "Play my year" story
let slides=[],at=0;
// covers used as pictures inside the story (short titles, no buttons)
const art=r=>spine({...r,title:shortTitle(r.title)},true);
const once=L=>[...new Map(L.map(r=>[r.id,r])).values()];
const plateNo=(value,label,cls="")=>`<div class="plate ${cls}"><div class="huge">${value}</div><span>${label}</span></div>`;
const fan=L=>`<div class="arc" style="--n:${L.length}">${L.map((r,i)=>`<div style="--i:${i}">${art(r)}</div>`).join("")}</div>`;
const hero=(r,label)=>`<div class="bigbook">${art(r)}<em>${label}</em></div><p><b>${esc(shortTitle(r.title))}</b><br>${esc(r.author)}${rat(r.rating)?`<br>${stars(r.rating)}`:""}</p>`;
function playStory(){
 const y=$("ryear").value||String(new Date().getFullYear()),L=reads(y).sort((a,b)=>a.when.localeCompare(b.when));
 if(!L.length){banner("Finish a book in "+y+" to unlock your story.");return}
 const sized=L.filter(r=>r.pages>0).sort((a,b)=>a.pages-b.pages),pages=Math.max(0,sized.reduce((a,r)=>a+r.pages,0)+pagesFix(y)),au={};L.forEach(r=>(au[r.author]=au[r.author]||[]).push(r));
 const [name,fav]=Object.entries(au).sort((a,b)=>b[1].length-a[1].length)[0];
 const months=[...Array(12)].map((_,k)=>L.filter(r=>+r.when.slice(5,7)==k+1)),bm=months.reduce((a,m,i)=>m.length>months[a].length?i:a,0),max=months[bm].length||1;
 const again=L.filter(r=>r.again),big=sized[sized.length-1],small=sized[0],best=once([...L].sort((a,b)=>(b.id==challenge.yearFav?.[y])-(a.id==challenge.yearFav?.[y])||isFav(b)-isFav(a)||rat(b.rating)-rat(a.rating)));
 const wall=`<div class="wall" aria-hidden="true">${once(L).slice(0,24).map(art).join("")}</div>`;
 const P=(bg,html,back="")=>({bg,html,back});
 slides=[P("var(--c1)",`<h3>${y}, in books</h3>${plateNo(total(y),"books finished")}<p>Tap to turn the page.</p>`,wall),
  P("var(--c5)",`<h3>You turned</h3>${plateNo(fmt(pages),"pages","wide")}<div class="tower" aria-hidden="true">${[...Array(14)].map((_,i)=>`<i style="--i:${i};width:${[78,66,84,60,74,88,64,80,70,86,62,76,68,82][i]}%"></i>`).join("")}</div><p>Printed and stacked, about ${(pages/2*0.0001).toFixed(1)} m of paper.</p>`),
  big&&P("var(--c3)",`<h3>Your biggest adventure</h3>${hero(big,fmt(big.pages)+" pages")}`),
  small&&small!=big&&P("var(--c4)",`<h3>Small but finished</h3>${hero(small,fmt(small.pages)+" pages")}`),
  best[0]&&rat(best[0].rating)&&P("var(--c1)",`<h3>The ones you loved</h3>${fan(best.slice(0,5))}<p>${L.filter(r=>rat(r.rating)==5).length} five star reads this year.</p>`),
  P("var(--c2)",`<h3>You kept going back to</h3>${fan(once(fav).slice(0,5))}<h3 class="name">${esc(name)}</h3><p>${fav.length} ${fav.length==1?"read":"reads"}</p>`),
  again.length&&P("var(--c5)",`<h3>Some worlds deserve a second visit</h3>${plateNo(again.length,"rereads")}${fan(once(again).slice(0,5))}`),
  P("var(--c3)",`<h3>Your loudest month</h3>${plateNo(monthName(bm),max+" books","wide")}<div class="months">${months.map((m,i)=>`<span class="${i==bm?"top":""}"><i style="height:${m.length/max*90}px"></i>${"JFMAMJJASOND"[i]}</span>`).join("")}</div>`),
  P("var(--c4)",`<h3>The end of chapter ${y}</h3><div class="grid9">${best.slice(0,9).map(art).join("")}</div><div class="sums"><span><b>${total(y)}</b>books</span><span><b>${fmt(pages)}</b>pages</span><span><b>${fav.length}</b>by ${esc(name)}</span></div>`)].filter(Boolean);
 at=0;slide();$("story").showModal()}
function slide(){const d=$("story"),s=slides[at];d.style.background=s.bg;d.innerHTML=`<div class="dots">${slides.map((_,i)=>`<i class="${i<=at?"on":""}"></i>`).join("")}</div><button class="x" data-x aria-label="Close">✕</button>${s.back}<div class="sl">${s.html}</div>`}
const turn=n=>{if(at+n>=slides.length){$("story").close();return}at=Math.max(0,at+n);slide()};
$("story").onclick=e=>{if(e.target.closest("[data-x]")){$("story").close();return}turn(e.clientX<$("story").getBoundingClientRect().left+90?-1:1)};
$("story").onkeydown=e=>{if(e.key=="ArrowRight")turn(1);if(e.key=="ArrowLeft")turn(-1)};
$("play").onclick=playStory;
