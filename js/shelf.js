// Yearly bookshelf
const hash=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%997;return h};
const SP=[1,2,3,4,5].map(n=>`var(--c${n})`);
let shelfView=ls.get("shelfView")||(window.claude?"spines":"covers");
document.addEventListener("click",e=>{const v=e.target.dataset?.view;if(!v)return;shelfView=v;ls.set("shelfView",v);render()});
function shelf(y){
 const L=reads(y).sort((a,b)=>a.when.localeCompare(b.when));
 if(!L.length)return `<p class="s">Your ${esc(y)} shelf is empty. Finished books land here as spines.</p>`;
 const tip=r=>`data-open="${esc(r.id)}" data-tip="${esc(r.title)} · ${esc(r.author)}${r.pages?" · "+num(r.pages)+" pages":""}${r.again?" · reread":""}" aria-label="${esc(r.title)}"`;
 const toggle=window.claude?"":`<div class="seg viewseg">${["covers","spines"].map(v=>`<button data-view="${v}" aria-pressed="${shelfView==v}">${v=="covers"?"Covers":"Spines"}</button>`).join("")}</div>`;
 return toggle+`<div class="shelves">${[...Array(12)].map((_,k)=>{const M=L.filter(r=>+r.when.slice(5,7)==k+1);return M.length?`<div class="month">${M.map(r=>{if(shelfView=="covers")return `<button class="face${r.again?" again":""}" ${tip(r)}>${spine(r,1)}</button>`;const h=hash(r.title);return `<button class="sp${r.again?" again":""}" data-open="${esc(r.id)}" data-tip="${esc(r.title)} · ${esc(r.author)}${r.pages?" · "+num(r.pages)+" pages":""}${r.again?" · reread":""}" aria-label="${esc(r.title)}" style="width:${Math.max(17,Math.min(46,(r.pages||300)/19))}px;height:${118+h%34}px;background:${SP[hash(r.author||r.title)%SP.length]}"><span>${esc(r.title.replace(/\s*\(.*\)$/,""))}</span></button>`}).join("")}<small>${monthName(k)} · ${M.length}</small></div>`:""}).join("")}</div>`}
function roomExtras(){
 const y=String(new Date().getFullYear());
 $("shelfy").textContent=`My ${y} shelf`;
 $("tshelf").innerHTML=shelf(y);
 $("rmonths").innerHTML=shelf($("ryear").value||y);
 const S=Object.values(sessions).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at).slice(0,feedMax);
 document.querySelectorAll("#feed .row").forEach((row,i)=>{const s=S[i];if(!s)return;const d=new Date(s.date+"T12:00");row.querySelector(".cover")?.remove();row.insertAdjacentHTML("afterbegin",`<div class="stamp">${d.toLocaleDateString("en-GB",{month:"short"})}<b>${d.getDate()}</b></div>`)});
}
