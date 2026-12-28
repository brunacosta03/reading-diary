// Sample data preview
let demo=false,saved=null;
$("demo").onclick=()=>{if(demo){location.reload();return}if(!ready)return;
 if(Object.keys(books).length){banner("The sample preview is only available while your shelf is empty.");return}
 demo=true;$("demo").textContent="Exit sample preview";const mem=k=>k=="books"?books:sessions;
 books={};sessions={};challenge={};store={async put(k,id,v){mem(k)[id]=v},async del(k,id){delete mem(k)[id]},async settings(){}};
 [["The Salt Cartographer",412,"currently-reading",188],["Night Trains North",264,"read",0],["A Field Guide to Quiet",180,"read",0],["The Glass Orchard",538,"read",0],["Small Hours",322,"to-read",0],["Ember and Tide",610,"read",0]].forEach((x,i)=>{const d=iso(ago(i*23+2));books["d"+i]={id:"d"+i,title:x[0],author:"Sample author",pages:x[1],shelf:x[2],current:x[3],rating:x[2]=="read"?3+i%3:0,dateRead:x[2]=="read"?d:""}});
 for(let i=0;i<200;i++){if(i>8&&(i*7)%11<4)continue;const p=8+(i*37)%42;sessions["s"+i]={book:"d"+(i<40?0:1+i%3),title:books["d"+(i<40?0:1+i%3)].title,date:iso(ago(i)),from:0,to:p,pages:p,minutes:Math.round(p*1.3),note:"",at:Date.now()-i*864e5}}
 banner("Sample data for preview. Nothing here is saved. Leave with “Exit sample preview”.");render()};
