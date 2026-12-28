// Export, theme and backups
let downloads=null;$("export").hidden=true;
(async()=>{downloads=await window.claude?.use("downloads");$("export").hidden=!downloads})();
$("export").onclick=async()=>{const q=v=>{let s=String(v??"");if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const csv=["date,book,from_page,to_page,pages,minutes,note",...Object.values(sessions).sort((a,b)=>a.date.localeCompare(b.date)).map(s=>[s.date,s.title,s.from,s.to,s.pages,s.minutes,s.note].map(q).join(","))].join("\n");
 try{await downloads.save({filename:"reading-sessions.csv",data:csv})}catch{}};
$("fdate").value=iso(new Date());
const setTheme=t=>{document.documentElement.dataset.theme=t;ls.set("theme",t)};if(!window.claude&&ls.get("theme"))setTheme(ls.get("theme"));
$("theme").onclick=()=>{const t=document.documentElement.dataset.theme;const dark=t?t=="dark":matchMedia("(prefers-color-scheme: dark)").matches;setTheme(dark?"light":"dark")};
$("range").onclick=e=>{const r=+e.target.dataset.r;if(!r)return;range=r;for(const b of $("range").children)b.setAttribute("aria-pressed",b==e.target);render()};
$("backup").onclick=async()=>{const data=JSON.stringify({books,sessions,goal,challenge,covers:foundCovers()});
 if(downloads){try{await downloads.save({filename:"reading-backup.json",data})}catch{}}else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download="reading-backup.json";a.click()}};
$("restore").onclick=()=>$("rfile").click();
$("rfile").onchange=async e=>{const f=e.target.files[0];if(!f||!ready||demo)return;
 try{const d=JSON.parse(await f.text());let n=0;for(const k of ["books","sessions"])for(const [id,v] of Object.entries(d[k]||{})){if(!/^[a-z0-9]+$/i.test(id))continue;await attempt(()=>store.put(k,id,v));n++}if(d.goal)goal=num(d.goal);if(d.challenge)challenge=d.challenge;restoreCovers(d.covers);await store.settings();banner(`Restored ${n} items.`);render()}catch(x){banner("Could not restore that file.")}e.target.value=""};
