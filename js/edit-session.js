// Editing a logged session
let editId=null;
function openSession(id){
  const s=sessions[id];if(!s)return;editId=id;
  const field=(label,name,type,value,extra="")=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
  $("sdlg").innerHTML=`<h3>Edit session</h3><p class="s">${esc((books[s.book]||s).title)}</p><form class="form" id="sform">
  <label class="full">Date<input name="date" type="date" value="${esc(s.date)}" required></label>
  ${field("From page","from","number",num(s.from),'min="0" required')}${field("To page","to","number",num(s.to),'min="1" required')}
  ${field("Hours","hours","number",Math.floor(num(s.minutes)/60),'min="0"')}${field("Minutes","mins","number",num(s.minutes)%60,'min="0"')}
  <label class="wide">Note<input name="note" maxlength="300" value="${esc(s.note)}"></label>
  <button class="p wide">Save changes</button><button type="button" class="wide" data-cancel>Cancel</button></form><div class="s" id="smsg" role="status"></div>`;
  $("sdlg").showModal();
}
async function saveSession(form){
  const s=sessions[editId],v=Object.fromEntries(new FormData(form));
  if(!s||!can("smsg"))return;
  const b=books[s.book],from=num(v.from),to=num(v.to);
  if(to<=from){$("smsg").textContent="The end page must be higher than the start page.";return}
  if(b?.pages&&to>b.pages){$("smsg").textContent=`This book has ${b.pages} pages.`;return}
  const next={...s,date:v.date,from,to,pages:to-from,minutes:num(v.hours)*60+num(v.mins),note:v.note.trim()};
  try{
    // keep the book in step when this was the session that set its current page
    if(b&&b.current==s.to){
      const nb={...b,current:to};
      if(b.pages&&to>=b.pages){nb.shelf="read";if(!b.dateRead||b.dateRead==s.date)nb.dateRead=v.date}
      else if(b.pages&&s.to>=b.pages){nb.shelf="currently-reading";if(b.dateRead==s.date)nb.dateRead=""}
      await store.put("books",b.id,nb);
    }
    await store.put("sessions",editId,next);
    $("sdlg").close();render();
  }catch(x){oops("smsg",x)}
}
document.addEventListener("click",e=>{
  const d=e.target.dataset||{};
  if(d.edit)openSession(d.edit);
  else if("cancel" in d)$("sdlg").close();
  else if(e.target.id=="feedmore"){feedMax=feedMax>15?15:Infinity;render()}
});
document.addEventListener("submit",e=>{if(e.target.id=="sform"){e.preventDefault();saveSession(e.target)}});
