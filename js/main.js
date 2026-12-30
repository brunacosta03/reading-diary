// Palette, next read picker and start up
const setPal=p=>{document.documentElement.dataset.pal=p;$("pal").value=p};
const THEMES=["library","academia","romance","fantasy"],oldPal={midnight:"fantasy",rose:"romance"}[ls.get("pal")]||ls.get("pal");
setPal(THEMES.includes(oldPal)?oldPal:"library");
$("pal").onchange=()=>{setPal($("pal").value);ls.set("pal",$("pal").value)};
$("pick").onclick=()=>{const L=Object.values(books).filter(b=>b.shelf=="to-read");if(!L.length){banner("Your to-read shelf is empty.");return}
 openId=null;const d=$("dlg");let n=0;const spin=()=>{const b=L[Math.floor(Math.random()*L.length)],last=++n>=14;
  d.innerHTML=`<div class="now">${spine(b,1)}<div><div class="s">${last?"Fate has spoken":"Shuffling your to-read shelf"}</div><h3>${esc(b.title)}</h3><div class="s">${esc(b.author)}${b.pages?" · "+num(b.pages)+" pages":""}</div></div></div><div class="quick">${last?`<button class="p" data-open="${esc(b.id)}">Open this book</button>`:""}<button data-close>Close</button></div>`;
  if(!last&&d.open)setTimeout(spin,60+n*12)};d.showModal();spin()};
const baseRender=render;render=function(){baseRender();roomExtras()};
render();init();

// pressing outside an open window closes it (a drag that starts inside does not count)
const outside=e=>{const d=e.target;if(d.tagName!="DIALOG"||!d.open)return false;const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
let pressedOutside=null;
document.addEventListener("pointerdown",e=>pressedOutside=outside(e)?e.target:null,true);
document.addEventListener("click",e=>{if(pressedOutside&&e.target==pressedOutside&&outside(e)){e.stopPropagation();e.target.close()}pressedOutside=null},true);
