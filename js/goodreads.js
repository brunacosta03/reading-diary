// Goodreads CSV import
function parseCSV(t){const rows=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==","){r.push(f);f=""}else if(c=="\n"){r.push(f.replace(/\r$/,""));rows.push(r);r=[];f=""}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows}
$("csv").onchange=async e=>{const file=e.target.files[0];if(!file||!can("imsg"))return;
 const [head,...rows]=parseCSV((await file.text()).replace(/^\uFEFF/,""));const c=n=>head.indexOf(n);
 if(c("Title")<0||c("Exclusive Shelf")<0){$("imsg").textContent="This file does not look like a Goodreads export.";return}
 const list=rows.filter(r=>r[c("Title")]).map(r=>{const g=n=>r[c(n)]||"",gid="gr"+(g("Book Id").replace(/\D/g,"")||uid()),hand=!books[gid]&&Object.values(books).find(b=>b.id[0]=="m"&&sameBook(b.title,b.author||g("Author"))==sameBook(g("Title"),g("Author"))),id=hand?hand.id:gid,old=books[id],sh=g("Exclusive Shelf");
  const nb={id,title:g("Title"),author:g("Author"),pages:num(g("Number of Pages"))||old?.pages||0,rating:rat(g("My Rating")),shelf:["read","to-read","currently-reading"].includes(sh)?sh:"to-read",isbn:(g("ISBN13")||g("ISBN")).replace(/[^0-9X]/g,""),dateRead:g("Date Read").replaceAll("/","-"),current:old?.current||0};if(old?.rereads)nb.rereads=old.rereads;if(old?.started)nb.started=old.started;if(old?.cover)nb.cover=old.cover;nb.dateRead=nb.dateRead||old?.dateRead||"";
  if(old){nb.rating=nb.rating||old.rating||0;if(old.local)nb.local=true;if(old.rereads?.includes(nb.dateRead))nb.dateRead=old.dateRead;if((old.shelf=="read"&&nb.shelf!="read")||(old.local&&old.shelf=="currently-reading"&&nb.shelf=="to-read"))nb.shelf=old.shelf}
  const tags=[...new Set([...(old?.tags||[]),...csvTags(g("Bookshelves"))])];if(tags.length)nb.tags=tags;
  if(old&&Object.values(sessions).some(s=>s.book==id)){nb.shelf=old.shelf;nb.dateRead=old.dateRead||nb.dateRead}return nb})
  .filter(b=>JSON.stringify(b)!=JSON.stringify(books[b.id]));
 let n=0;try{for(const b of list){await attempt(()=>store.put("books",b.id,b));if(++n%10==0||n==list.length)$("imsg").textContent=`Importing ${n} of ${list.length}...`}
  $("imsg").textContent=`Import complete: ${n} new or updated books.`}catch(x){$("imsg").textContent=`Stopped at ${n} of ${list.length} (${x.code||x.message}). Choose the file again to continue.`}
 e.target.value="";render()};
