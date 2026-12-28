// Make the diary yours: name, title, photo, motto, colour and where it opens. Saved with your settings and backup.
const me=()=>({name:"Bruna",title:"Reading diary",motto:"",avatar:"📚",photo:"",colour:"",home:"today",...challenge.me});
const TABS=[["today","Today"],["training","Journal"],["goalstab","Goals"],["books","Library"],["series","Sagas"],["stats","Insights"]];
let draftPhoto="",homeDone=false;
const face=(p,emoji)=>p?`<img class="avatar" src="${esc(p)}" alt="">`:`<span class="avatar">${esc(emoji)}</span>`;
function applyProfile(){
  const m=me(),h=document.querySelector("aside h1"),root=document.documentElement.style;
  h.innerHTML=face(m.photo,m.avatar)+esc(m.title);document.title=m.title;
  if(/^#[0-9a-f]{6}$/i.test(m.colour))root.setProperty("--c1",m.colour);else root.removeProperty("--c1");
  const hello=document.querySelector("#ph-today h2"),sub=document.querySelector("#ph-today p");
  if(hello){const hour=new Date().getHours();hello.textContent=(hour<12?"Good morning":hour<19?"Good afternoon":"Good evening")+(m.name?", "+m.name:"");if(m.motto)sub.textContent=m.motto}
  if(!homeDone&&ready){homeDone=true;if(m.home!="today")document.querySelector(`nav [data-tab="${m.home}"]`)?.click()}
  const menu=document.querySelector(".settings>div");
  if(menu&&!$("persbtn"))menu.insertAdjacentHTML("afterbegin",'<button type="button" id="persbtn">✏️ Personalise</button>');
}
function openProfile(){
  const m=me(),text=(id,label,value,max,hint="")=>`<label class="full">${label}<input id="${id}" maxlength="${max}" value="${esc(value)}" placeholder="${hint}"></label>`;
  draftPhoto=m.photo;
  openQuick(`<h3>Personalise your diary</h3><form id="persform" class="form">
  ${text("pname","Your name",m.name,30)}${text("ptitle","Diary title",m.title,30)}${text("pmotto","A line under your greeting",m.motto,80,"empty shows today's date")}
  <label class="wide">Emoji<select id="pemoji">${["📚","🐉","🌙","🌸","☕","🦋","🔮","🗡️","🕯️","🐈"].map(e=>`<option${e==m.avatar?" selected":""}>${e}</option>`).join("")}</select></label>
  <label class="wide">Photo instead of emoji<input id="pphoto" type="file" accept="image/*"></label>
  <div class="full photorow" id="pprev">${face(m.photo,m.avatar)}<button type="button" id="pnophoto">Remove photo</button></div>
  <label class="wide">Theme<select id="ptheme">${$("pal").innerHTML}</select></label>
  <label class="wide">Your colour<input id="pcolour" type="color" value="${esc(m.colour||"#8c2f39")}"></label>
  <label class="wide">Open the diary on<select id="phome">${TABS.map(([v,l])=>`<option value="${v}"${v==m.home?" selected":""}>${l}</option>`).join("")}</select></label>
  <label class="wide">Daily goal, in pages<input id="pgoal" type="number" min="1" value="${num(goal)}" required></label>
  <label class="check wide"><input type="checkbox" id="pdefault"${m.colour?"":" checked"}> Use the palette's own colour</label>
  <button class="p full">Save</button></form><div class="s" id="amsg" role="status"></div><div class="quick"><button type="button" data-shut>Cancel</button></div>`);
  $("ptheme").value=$("pal").value;
}
// shrink the picture so it fits comfortably in the browser's storage
async function smallPhoto(file){
  const img=await createImageBitmap(file),side=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=160;
  c.getContext("2d").drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,160,160);return c.toDataURL("image/jpeg",.85);
}
document.addEventListener("click",e=>{
  if(e.target.id=="persbtn"){document.querySelector(".settings").removeAttribute("open");openProfile()}
  else if(e.target.id=="pnophoto"){draftPhoto="";$("pphoto").value="";$("pprev").querySelector(".avatar").outerHTML=face("",$("pemoji").value)}
});
document.addEventListener("input",e=>{if(e.target.id=="pcolour")$("pdefault").checked=false});
document.addEventListener("change",async e=>{
  if(e.target.id=="pemoji"&&!draftPhoto)$("pprev").querySelector(".avatar").outerHTML=face("",e.target.value);
  if(e.target.id!="pphoto"||!e.target.files[0])return;
  try{draftPhoto=await smallPhoto(e.target.files[0]);$("pprev").querySelector(".avatar").outerHTML=face(draftPhoto,"")}catch{$("amsg").textContent="That file could not be read as a picture."}
});
document.addEventListener("submit",async e=>{
  if(e.target.id!="persform")return;e.preventDefault();if(!can("amsg"))return;
  challenge={...challenge,me:{name:$("pname").value.trim(),title:$("ptitle").value.trim()||"Reading diary",motto:$("pmotto").value.trim(),avatar:$("pemoji").value,photo:draftPhoto,colour:$("pdefault").checked?"":$("pcolour").value,home:$("phome").value}};
  goal=num($("pgoal").value)||goal;setPal($("ptheme").value);ls.set("pal",$("ptheme").value);
  try{await store.settings();$("quickdlg").close();render()}catch(x){oops("amsg",x)}
});
