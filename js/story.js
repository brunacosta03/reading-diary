// "Play my year" story
let slides=[],at=0;
function playStory(){
 const y=$("ryear").value||String(new Date().getFullYear()),L=reads(y);
 if(!L.length){banner("Finish a book in "+y+" to unlock your story.");return}
 const sized=L.filter(r=>r.pages>0).sort((a,b)=>a.pages-b.pages),pages=sized.reduce((a,r)=>a+r.pages,0),au={};L.forEach(r=>(au[r.author]=au[r.author]||[]).push(r));
 const [name,fav]=Object.entries(au).sort((a,b)=>b[1].length-a[1].length)[0];
 const months=[...Array(12)].map((_,k)=>L.filter(r=>+r.when.slice(5,7)==k+1).length),bm=months.indexOf(Math.max(...months)),again=L.filter(r=>r.again).length,big=sized[sized.length-1],small=sized[0];
 const P=(bg,html)=>({bg,html});
 slides=[P("var(--c1)",`<h3>${y}, in books</h3><div class="huge">${total(y)}</div><p>finished. Tap to turn the page.</p>`),
  P("var(--c5)",`<h3>You turned</h3><div class="huge" style="font-size:72px">${fmt(pages)}</div><p>pages. Printed as one book, that is a block about ${(pages/2*0.0001).toFixed(1)} m thick.</p>`),
  big&&P("var(--c3)",`<h3>Your biggest adventure</h3>${spine(big,1)}<p><b>${esc(big.title)}</b><br>${num(big.pages)} pages</p>`),
  small&&P("var(--c4)",`<h3>Small but finished</h3>${spine(small,1)}<p><b>${esc(small.title)}</b><br>${num(small.pages)} pages</p>`),
  P("var(--c2)",`<h3>You kept going back to</h3><div class="fan">${fav.slice(0,4).map(r=>spine(r,1)).join("")}</div><h3>${esc(name)}</h3><p>${fav.length} ${fav.length==1?"read":"reads"}</p>`),
  again&&P("var(--c1)",`<h3>Some worlds deserve a second visit</h3><div class="huge">${again}</div><p>rereads</p>`),
  P("var(--c5)",`<h3>Your loudest month</h3><div class="huge">${monthName(bm)}</div><p>${months[bm]} books</p>`),
  P("var(--c4)",`<h3>The end of chapter ${y}</h3><div class="huge">${total(y)}</div><p>books, ${fmt(pages)} pages, ${esc(name)} on repeat.</p>`)].filter(Boolean);
 at=0;slide();$("story").showModal()}
function slide(){const d=$("story"),s=slides[at];d.style.background=s.bg;d.innerHTML=`<div class="dots">${slides.map((_,i)=>`<i class="${i<=at?"on":""}"></i>`).join("")}</div><button class="x" data-x aria-label="Close">✕</button><div class="sl">${s.html}</div>`}
const turn=n=>{if(at+n>=slides.length){$("story").close();return}at=Math.max(0,at+n);slide()};
$("story").onclick=e=>{if(e.target.closest("[data-x]")){$("story").close();return}turn(e.clientX<$("story").getBoundingClientRect().left+90?-1:1)};
$("story").onkeydown=e=>{if(e.key=="ArrowRight")turn(1);if(e.key=="ArrowLeft")turn(-1)};
$("play").onclick=playStory;
