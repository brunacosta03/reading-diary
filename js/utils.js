// DOM, date and number helpers
const $=i=>document.getElementById(i), esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
const num=v=>Math.max(0,parseInt(v,10)||0), fmt=n=>Math.round(n).toLocaleString("en-GB");
// Ratings go from 0 to 5 in quarter stars, as on Goodreads
const rat=v=>Math.min(5,Math.max(0,Math.round((parseFloat(String(v??"").replace(",","."))||0)*4)/4));
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
