// "Play my year" story
let slides=[],at=0,finale=null,myPhoto="";
// a hand drawn open book, used on the last page and in its picture
const DOODLE="M8 22 L12 78 Q34 70 58 86 L54 30 Q34 14 8 22 Z M54 30 Q72 6 104 8 L112 62 Q82 64 58 86";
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
  P("var(--c3)",`<h3>Your loudest month</h3>${plateNo(monthName(bm),max+" books","wide")}<div class="months">${months.map((m,i)=>`<span class="${i==bm?"top":""}"><i style="height:${m.length/max*90}px"></i>${"JFMAMJJASOND"[i]}</span>`).join("")}</div>`)].filter(Boolean);
  finale={y,rows:[["Books read",total(y)],["Pages read",fmt(pages)],big&&["Longest book",fmt(big.pages)+" pgs"],small&&["Shortest book",fmt(small.pages)+" pgs"],
    ["5 star ratings",L.filter(r=>rat(r.rating)==5).length],["Average rating",stars1(mean(L.map(r=>rat(r.rating)).filter(Boolean)))||"0"],["# Authors",Object.keys(au).filter(Boolean).length]].filter(Boolean),covers:once(best).slice(0,30)};
 slides.push(P("#1c1216","",""));
 at=0;slide();$("story").showModal();$("story").tabIndex=-1;$("story").focus({preventScroll:true})}
function lastPage(){
  const back=myPhoto?`<img class="mine" src="${myPhoto}" alt="">`:`<div class="wall" aria-hidden="true">${finale.covers.map(art).join("")}</div>`;
  return {back,html:`<div class="final"><h3>${esc(me().name?me().name+"'s ":"My ")}${esc(finale.y)}</h3><dl>${finale.rows.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <svg viewBox="0 0 120 94" aria-hidden="true"><path d="${DOODLE}"/></svg></div>
    <div class="keeps" data-keep><label>📷 ${myPhoto?"Change photo":"Use your photo"}<input type="file" accept="image/*" id="myphoto"></label><button type="button" id="savelast">⬇ Save image</button></div>`};
}
async function saveLast(){
  const W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),css=getComputedStyle(document.documentElement);
  const fill=(img,px,py,w,h)=>{const k=Math.max(w/img.width,h/img.height);x.drawImage(img,(img.width-w/k)/2,(img.height-h/k)/2,w/k,h/k,px,py,w,h)};
  await Promise.all(["600 100px Fraunces","italic 600 60px Fraunces","600 34px Figtree"].map(f=>document.fonts.load(f).catch(()=>{})));
  x.fillStyle="#1c1216";x.fillRect(0,0,W,H);
  if(myPhoto){const img=await covering(myPhoto);x.filter="grayscale(1)";if(img)fill(img,0,0,W,H);x.filter="none";x.fillStyle="rgba(0,0,0,.32)";x.fillRect(0,0,W,H)}
  else{const art_=await Promise.all(finale.covers.map(r=>covering(books[r.id]?.cover||coverUrls[r.id])));
    x.filter="grayscale(1)";x.globalAlpha=.34;
    for(let i=0;i<30;i++){const n=i%finale.covers.length,px=(i%5)*222-12,py=Math.floor(i/5)*326-20+(i%2)*30;
      if(art_[n])fill(art_[n],px,py,204,308);else{x.fillStyle=SERIES_COLOURS[n%SERIES_COLOURS.length];x.fillRect(px,py,204,308)}}
    x.globalAlpha=1;x.filter="none"}
  x.textAlign="center";x.shadowColor="rgba(0,0,0,.75)";x.shadowBlur=22;x.fillStyle="#fdf6e8";
  x.font="italic 600 62px Fraunces, serif";x.fillText($("story").querySelector(".final h3").textContent,W/2,170,940);
  finale.rows.forEach(([l,v],i)=>{const py=280+i*198;x.font="600 34px Figtree, sans-serif";x.fillText(l,W/2,py);x.font="600 108px Fraunces, serif";x.fillText(v,W/2,py+110,940)});
  x.translate(W/2-170,1640);x.scale(2.8,2.8);x.strokeStyle=css.getPropertyValue("--brass").trim()||"#d6a84b";x.lineWidth=7;x.lineCap=x.lineJoin="round";x.stroke(new Path2D(DOODLE));
  const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=`reading-wrap-${finale.y}.png`;a.click();
}
function slide(){const d=$("story"),s=at==slides.length-1?{...slides[at],...lastPage()}:slides[at];d.style.background=s.bg;d.innerHTML=`<div class="dots">${slides.map((_,i)=>`<i class="${i<=at?"on":""}"></i>`).join("")}</div><button class="x" data-x aria-label="Close">✕</button>${s.back}<div class="sl">${s.html}</div>`;
  // keep the arrow keys working after the page is redrawn
  if(d.open){d.tabIndex=-1;d.focus({preventScroll:true})}}
// the last page stays put, so you can screenshot or save it
const turn=n=>{if(at+n>=slides.length)return;at=Math.max(0,at+n);slide()};
$("story").onclick=e=>{if(e.target.id=="savelast"){saveLast();return}if(e.target.closest("[data-keep]"))return;if(e.target.closest("[data-x]")){$("story").close();return}turn(e.clientX<$("story").getBoundingClientRect().left+90?-1:1)};
$("story").onkeydown=e=>{if(e.key=="ArrowRight")turn(1);if(e.key=="ArrowLeft")turn(-1)};
$("play").onclick=playStory;
$("story").onchange=e=>{const f=e.target.id=="myphoto"&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{myPhoto=r.result;slide()};r.readAsDataURL(f)};
