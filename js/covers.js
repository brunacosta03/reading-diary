// Finds book covers on Open Library.
// Covers are requested by cover ID, which is not rate limited (ISBN URLs are).
// Searches run one per second and the result is remembered in this browser.
const coverIds=ls.get("covers")||{},coverQueue=[],coverSeen=new Set();
let coverBusy=false;
const coverImg=id=>`<img loading="lazy" alt="" src="https://covers.openlibrary.org/b/id/${Number(id)}-M.jpg" onerror="this.remove()">`;
function coverFor(b){
  if(window.claude)return "";
  if(coverIds[b.id])return coverImg(coverIds[b.id]);
  if(coverIds[b.id]===undefined&&!coverSeen.has(b.id)){coverSeen.add(b.id);coverQueue.push(b);if(!coverBusy)nextCover()}
  return "";
}
async function findCover(params){
  const res=await fetch("https://openlibrary.org/search.json?limit=5&fields=cover_i&"+new URLSearchParams(params));
  if(!res.ok)throw new Error(res.status);
  return (await res.json()).docs.find(d=>d.cover_i)?.cover_i||0;
}
async function nextCover(){
  // this year's shelf first, then everything else
  const year=String(new Date().getFullYear()),i=coverQueue.findIndex(q=>(q.dateRead||"").startsWith(year));
  const b=coverQueue.splice(Math.max(0,i),1)[0];
  if(!b){coverBusy=false;return}
  coverBusy=true;
  const pause=()=>new Promise(r=>setTimeout(r,1100));
  try{
    let id=/^[0-9X]{10,13}$/.test(b.isbn||"")?await findCover({q:"isbn:"+b.isbn}):0;
    if(!id){await pause();id=await findCover({title:b.title.replace(/\s*\(.*\)\s*$/,""),author:b.author})}
    coverIds[b.id]=id;ls.set("covers",coverIds);
    if(id)document.querySelectorAll("[data-cover]").forEach(el=>{if(el.dataset.cover===b.id&&!el.querySelector("img"))el.insertAdjacentHTML("beforeend",coverImg(id))});
  }catch{/* offline or busy: try again on the next visit */}
  await pause();nextCover();
}
