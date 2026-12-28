// Tags: your own Goodreads shelves (favorites, etc.) and tags created here
const BUILT_IN=["read","to-read","currently-reading"];
const cleanTag=t=>String(t||"").trim().toLowerCase().replace(/[\s,]+/g,"-").slice(0,30);
const csvTags=v=>[...new Set(String(v||"").split(",").map(cleanTag).filter(t=>t&&!BUILT_IN.includes(t)))];
// the Goodreads "favorites" shelf gets its own spotlight
const isFav=b=>(b?.tags||[]).some(t=>/^favou?rites?$/.test(t));
const favourites=()=>Object.values(books).filter(isFav).sort((a,b)=>rat(b.rating)-rat(a.rating)||(b.dateRead||"").localeCompare(a.dateRead||""));
function toggleFav(){const b=books[openId];if(b)patch({tags:isFav(b)?b.tags.filter(t=>!/^favou?rites?$/.test(t)):[...(b.tags||[]),"favorites"]})}
document.addEventListener("click",e=>{if(e.target.closest?.("[data-fav]"))toggleFav()});
const allTags=()=>[...new Set(Object.values(books).flatMap(b=>b.tags||[]))].sort();
const tagPicker=b=>`<div class="tagbox"><div class="s">Tags</div><div class="chips">${allTags().map(t=>`<button data-tag="${esc(t)}" aria-pressed="${(b.tags||[]).includes(t)}">${esc(t)}</button>`).join("")}<input id="newtag" maxlength="30" placeholder="new tag" aria-label="New tag"><button data-addtag>Add</button></div></div>`;
function setTag(tag,on){
  const b=books[openId];if(!b||!tag)return;
  const rest=(b.tags||[]).filter(t=>t!=tag);
  patch({tags:on?[...rest,tag]:rest});
}
document.addEventListener("click",e=>{
  const d=e.target.dataset||{};
  if(d.tag)setTag(d.tag,e.target.getAttribute("aria-pressed")!="true");
  else if("addtag" in d)setTag(cleanTag($("newtag").value),true);
});
document.addEventListener("keydown",e=>{if(e.key=="Enter"&&e.target.id=="newtag"){e.preventDefault();setTag(cleanTag(e.target.value),true)}});
