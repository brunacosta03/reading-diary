// App state and persistence
let books={},sessions={},challenge={},goal=50,store=null,ready=false;

function banner(t){$("banner").textContent=t;$("banner").hidden=!t}
function localStore(){const d=ls.get("diary")||{books:{},sessions:{},goal:50};books=d.books;sessions=d.sessions;goal=d.goal;challenge=d.challenge||{};
 const save=()=>ls.set("diary",{books,sessions,goal,challenge});
 return{async put(k,id,v){(k=="books"?books:sessions)[id]=v;save()},async del(k,id){delete (k=="books"?books:sessions)[id];save()},async settings(){save()}}}
async function init(){
 const slow=setTimeout(()=>banner("Still loading your data..."),10000);
 const db=await window.claude?.use("db"), user=await window.claude?.use("user"), uid=user&&await user.id();
 if(!db||!uid){clearTimeout(slow);store=localStore();ready=true;banner(window.claude?"No database connection: what you log stays in this browser only.":"");return render()}
 const base="data/users/"+uid, root=db.collection(base).doc("main"), col=k=>root.collection(k);
 store={put:(k,id,v)=>col(k).doc(id).set(v),del:(k,id)=>col(k).doc(id).delete(),settings:()=>root.set({goal,challenge})};
 const got={};const fail=()=>banner("Could not read your data. Reload the page.");
 for(const k of ["books","sessions"])col(k).onSnapshot(s=>{if(demo)return;const o={};s.docs.forEach(d=>o[d.id]=d.data());if(k=="books")books=o;else sessions=o;
   if(!s.metadata.fromCache){got[k]=1;if(got.books&&got.sessions){clearTimeout(slow);ready=true;banner("")}}render()},fail);
 root.onSnapshot(s=>{if(!demo&&s.exists){goal=s.data().goal||50;challenge=s.data().challenge||{};render()}},fail);
}
async function attempt(fn){for(let i=0;;i++){try{return await fn()}catch(e){if(i>4||!["resource_exhausted","unavailable"].includes(e.code))throw e;await new Promise(r=>setTimeout(r,800*2**i))}}}
