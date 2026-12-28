// Finds book covers: Open Library by ISBN, then Apple Books by title and author.
// Each source is asked slowly to stay inside its limits; results are remembered in this browser.
const coverUrls=ls.get("covers2")||{},coverSeen=new Set();
const coverImg=u=>`<img loading="lazy" alt="" src="${esc(u)}" onerror="this.remove()">`;
const plain=t=>String(t).toLowerCase().normalize("NFD").replace(/\(.*?\)|:.*$/g,"").replace(/[^a-z0-9]/g,"");
function saveCover(b,url){
  coverUrls[b.id]=url;ls.set("covers2",coverUrls);
  if(url)document.querySelectorAll("[data-cover]").forEach(el=>{if(el.dataset.cover===b.id&&!el.querySelector("img"))el.insertAdjacentHTML("beforeend",coverImg(url))});
}
// one request at a time per source, this year's books first
function queue(pause,job){
  const list=[];let busy=false;
  const next=async()=>{
    const year=String(new Date().getFullYear()),i=list.findIndex(q=>(q.dateRead||"").startsWith(year));
    const b=list.splice(Math.max(0,i),1)[0];
    if(!b){busy=false;return}
    busy=true;
    try{await job(b)}catch{/* offline or over the limit: try again on the next visit */}
    setTimeout(next,pause);
  };
  return b=>{list.push(b);if(!busy)next()};
}
const fromApple=queue(3200,async b=>{
  const title=b.title.replace(/\s*\(.*\)\s*$/,"");
  const res=await fetch("https://itunes.apple.com/search?media=ebook&limit=10&term="+encodeURIComponent(title+" "+b.author));
  if(!res.ok)throw new Error(res.status);
  const want=plain(title),last=plain(String(b.author).trim().split(/\s+/).pop());
  // only accept a result whose title and author both match
  const hit=(await res.json()).results.find(r=>{const got=plain(r.trackName);return got&&(got.startsWith(want)||want.startsWith(got))&&plain(r.artistName).includes(last)});
  saveCover(b,hit?hit.artworkUrl100.replace("100x100bb","300x450bb"):0);
});
const fromOpenLibrary=queue(3200,b=>new Promise(done=>{
  const url=`https://covers.openlibrary.org/b/isbn/${b.isbn}-M.jpg?default=false`,img=new Image();
  img.onload=()=>{saveCover(b,url);done()};
  img.onerror=()=>{fromApple(b);done()};
  img.src=url;
}));
function coverFor(b){
  if(window.claude)return "";
  if(coverUrls[b.id])return coverImg(coverUrls[b.id]);
  if(coverUrls[b.id]===undefined&&!coverSeen.has(b.id)){
    coverSeen.add(b.id);
    // wait until the page has drawn so this year's books can go first
    setTimeout(()=>(/^[0-9X]{10,13}$/.test(b.isbn||"")?fromOpenLibrary:fromApple)(b),0);
  }
  return "";
}
