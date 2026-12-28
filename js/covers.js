// Finds book covers: Open Library by ISBN, then Apple Books by title and author.
// Each source is asked slowly to stay inside its limits; results are remembered in this browser.
const coverUrls=ls.get("covers2")||{},coverSeen=new Set();
const coverImg=u=>`<img loading="lazy" alt="" src="${esc(u)}" onerror="this.remove()">`;
const plain=t=>String(t).toLowerCase().normalize("NFD").replace(/\(.*?\)|:.*$/g,"").replace(/[^a-z0-9]/g,"");
// books still being looked up, shown above the shelf
const coverPending=new Set(),coverTries={};
function coverStatus(){
  const el=$("coverstat"),n=coverPending.size;if(!el)return;
  el.hidden=!n;el.textContent=`Looking for covers: ${n} to go. Keep this page open.`;
}
function saveCover(b,url){
  coverPending.delete(b.id);coverStatus();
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
    if(coverUrls[b.id]){next();return}
    let wait=pause;
    try{await job(b)}
    catch{
      // offline or over the limit: slow down and try this book again, a few times
      wait=60000;
      if((coverTries[b.id]=(coverTries[b.id]||0)+1)<4)list.push(b);else{coverPending.delete(b.id);coverStatus()}
    }
    setTimeout(next,wait);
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
  if(b.cover)return coverImg(b.cover);
  if(window.claude)return "";
  if(coverUrls[b.id])return coverImg(coverUrls[b.id]);
  if(coverUrls[b.id]===undefined&&!coverSeen.has(b.id)){
    coverSeen.add(b.id);coverPending.add(b.id);setTimeout(coverStatus,0);
    // wait until the page has drawn so this year's books can go first
    setTimeout(()=>(/^[0-9X]{10,13}$/.test(b.isbn||"")?fromOpenLibrary:fromApple)(b),0);
  }
  return "";
}

// your own cover: an image file (shrunk and kept with the book) or a link
const coverPicker=b=>`<details class="coverpick"><summary>${b.cover?"Change the cover":"Add your own cover"}</summary><label>Image file<input type="file" accept="image/*" data-coverfile></label><label>Or paste an image link<input type="url" data-coverurl placeholder="https://..."></label>${b.cover?"<button type=\"button\" data-coverclear>Remove my cover</button>":""}<div class="s" id="cmsg" role="status"></div></details>`;
async function shrink(file){
  const img=await createImageBitmap(file),c=document.createElement("canvas");
  c.width=Math.min(240,img.width);c.height=Math.round(img.height*c.width/img.width);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",.8);
}
document.addEventListener("change",async e=>{
  const d=e.target.dataset||{};
  if("coverfile" in d&&e.target.files[0]){try{patch({cover:await shrink(e.target.files[0])})}catch{$("cmsg").textContent="That file could not be read as an image."}}
  else if("coverurl" in d&&e.target.value){/^https:\/\//.test(e.target.value)?patch({cover:e.target.value}):$("cmsg").textContent="The link must start with https://"}
});
document.addEventListener("click",e=>{if("coverclear" in (e.target.dataset||{}))patch({cover:""})});

// covers already found travel with the backup, so another browser does not search again
const foundCovers=()=>Object.fromEntries(Object.entries(coverUrls).filter(([,u])=>u));
function restoreCovers(saved){
  for(const [id,url] of Object.entries(saved||{}))if(/^[a-z0-9]+$/i.test(id)&&/^https:\/\//.test(url)){coverUrls[id]=url;coverPending.delete(id)}
  ls.set("covers2",coverUrls);coverStatus();
}
