// Finish, start and add books by hand, without a Goodreads import
// a second finish is a reread: the first date stays
const finishPatch=(b,date)=>({shelf:"read",local:true,current:b.pages||num(b.current),
  ...(!b.dateRead?{dateRead:date}:b.dateRead==date||(b.rereads||[]).includes(date)?{}:{rereads:[...(b.rereads||[]),date]})});
const sameBook=(title,author)=>(shortTitle(String(title))+"|"+author).toLowerCase().replace(/[^\p{L}\p{N}|]+/gu,"");
const quickBox=()=>$("quickdlg");
function openQuick(html){quickBox().innerHTML=html;quickBox().showModal()}
function addDialog(){
  const rank={"to-read":0,read:1},L=Object.values(books).filter(b=>b.shelf!="currently-reading").sort((a,b)=>rank[a.shelf]-rank[b.shelf]||a.title.localeCompare(b.title));
  openQuick(`<h3>Add a book</h3><form id="addform" class="form">
  <label class="full">From your library<select id="alib"><option value="">A new book (type it below)</option>${L.map(b=>`<option value="${esc(b.id)}">${b.shelf=="to-read"?"To read: ":"Read before: "}${esc(b.title)}</option>`).join("")}</select></label>
  <div class="full form" id="anew"><label class="full">Title<input id="atitle" maxlength="200"></label><label class="wide">Author<input id="aauthor"></label><label>Pages<input id="apages" type="number" min="1" inputmode="numeric"></label></div>
  <label class="wide">I am<select id="astate"><option value="currently-reading">reading it now</option><option value="read">done, I finished it</option><option value="to-read">going to read it</option></select></label>
  <label class="wide" id="awhen">Since<input id="adate" type="date" value="${iso(new Date())}"></label>
  <button class="p full">Add</button></form><div class="s" id="amsg" role="status"></div><div class="quick"><button type="button" data-shut>Cancel</button></div>`);
}
function finishDialog(b){
  const left=Math.max(0,num(b.pages)-num(b.current));
  openQuick(`<h3>Finished: ${esc(shortTitle(b.title))}</h3><form id="finform" class="form" data-id="${esc(b.id)}">
  <label class="full">On which day<input id="findate" type="date" value="${iso(new Date())}" max="${iso(new Date())}" required></label>
  ${left?`<label class="full check"><input type="checkbox" id="finlog" checked> Log the last ${left} pages on that day (untick if you already logged them)</label>`:""}
  <button class="p full">I finished it</button></form><div class="s" id="amsg" role="status"></div><div class="quick"><button type="button" data-shut>Cancel</button></div>`);
}
document.addEventListener("click",e=>{const t=e.target.closest?.("[data-addbook],[data-finish],[data-shut]");if(!t)return;
  if("shut" in t.dataset)quickBox().close();
  else if("addbook" in t.dataset)addDialog();
  else if(books[t.dataset.finish])finishDialog(books[t.dataset.finish])});
document.addEventListener("change",e=>{
  if(e.target.id=="alib")$("anew").hidden=!!e.target.value;
  if(e.target.id=="astate"){$("awhen").hidden=e.target.value=="to-read";$("awhen").firstChild.textContent=e.target.value=="read"?"Finished on":"Since"}});
document.addEventListener("submit",async e=>{
  const form=e.target.id;if(form!="addform"&&form!="finform")return;e.preventDefault();if(!ready)return;
  try{
    let b,date;
    if(form=="finform"){
      b=books[e.target.dataset.id];date=$("findate").value;
      if($("finlog")?.checked){const from=num(b.current);await store.put("sessions",uid(),{book:b.id,title:b.title,date,from,to:b.pages,pages:b.pages-from,minutes:0,note:"",at:Date.now()})}
      b={...b,...finishPatch(b,date)};await store.put("books",b.id,b);
    }else{
      const state=$("astate").value,title=$("atitle").value.trim(),author=$("aauthor").value.trim();date=$("adate").value||iso(new Date());
      b=books[$("alib").value]||Object.values(books).find(x=>title&&sameBook(x.title,x.author)==sameBook(title,author));
      if(!b){if(!title){$("amsg").textContent="Choose a book from your library or type a title.";return}
        b={id:"m"+uid(),title,author,pages:num($("apages").value),shelf:"to-read",current:0,rating:0,dateRead:""}}
      const next=state=="read"?{...b,...finishPatch(b,date)}:state=="to-read"?{...b,shelf:"to-read",local:true}
        :{...b,shelf:"currently-reading",local:true,started:date,current:b.shelf=="currently-reading"?num(b.current):0};
      await store.put("books",b.id,next);b=next;
    }
    quickBox().close();render();
    if(b.shelf=="read"){openId=b.id;drawBook();$("dlg").showModal();$("dmsg").textContent="Book finished! How many stars?"}
    else{banner(`${shortTitle(b.title)} ${b.shelf=="to-read"?"is on your to-read pile":"is now on your nightstand"}.`);setTimeout(()=>banner(""),5000)}
  }catch(x){$("amsg").textContent="Could not save. Try again."}
});
