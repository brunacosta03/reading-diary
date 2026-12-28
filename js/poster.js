// The image you save and share: your year, with covers, authors and favourites
const covering=url=>new Promise(done=>{if(!url)return done(null);const i=new Image();if(!url.startsWith("data:"))i.crossOrigin="anonymous";
  const stop=setTimeout(()=>done(null),6000);i.onload=()=>{clearTimeout(stop);done(i)};i.onerror=()=>{clearTimeout(stop);done(null)};
  // a separate address, so the browser does not reuse the copy it loaded without sharing permission
  i.src=url.startsWith("data:")?url:url+(url.includes("?")?"&":"?")+"poster=1"});
async function poster(year,kind){
  const sess=kind=="sessions",done=reads(year),S=Object.values(sessions).filter(s=>s.date.startsWith(year)),unique=[...new Map(done.map(r=>[r.id,books[r.id]])).values()];
  const logged={};S.forEach(s=>logged[s.book]=(logged[s.book]||0)+s.pages);
  const byRating=(a,b)=>rat(b.rating)-rat(a.rating)||String(b.dateRead).localeCompare(a.dateRead);
  const favs=unique.filter(isFav).sort(byRating);
  const list=sess?Object.keys(logged).filter(id=>books[id]).sort((a,b)=>logged[b]-logged[a]).map(id=>books[id]):favs.length?favs:[...unique].sort(byRating);
  const star=sess?list[0]:books[challenge.yearFav?.[year]]||list[0];
  const grid=list.filter(b=>b.id!=star?.id).slice(0,8),shown=[star,...grid].filter(Boolean);
  const heading=sess?"Where the pages went":favs.length?`${favs.length} new ${favs.length==1?"favourite":"favourites"} this year`:"Best rated this year";
  await Promise.all(["600 40px Fraunces","italic 600 40px Fraunces","400 30px Figtree","600 30px Figtree"].map(f=>document.fonts.load(f).catch(()=>{})));
  const art=new Map(await Promise.all(shown.map(async b=>[b.id,await covering(b.cover||coverUrls[b.id])])));

  const W=1080,H=[1200,1610,1920][Math.ceil(grid.length/4)],c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  const css=getComputedStyle(document.documentElement),v=(n,d)=>css.getPropertyValue(n).trim()||d,main=v("--c1","#8c2f39"),pop="#f2c66d",gold="#c98a12";
  const cream="#fdf6e8",ink="#2a1d1a",soft="#7a6a62";
  const serif=(size,italic)=>`${italic?"italic ":""}600 ${size}px Fraunces, serif`,sans=(size,w=400)=>`${w} ${size}px Figtree, sans-serif`;
  const fit=(t,max)=>{let s=String(t);if(x.measureText(s).width<=max)return s;while(s.length>2&&x.measureText(s+"…").width>max)s=s.slice(0,-1);return s.trim()+"…"};
  const text=(t,px,py,font,color,align="left",max=920)=>{x.font=font;x.fillStyle=color;x.textAlign=align;x.fillText(fit(t,max),px,py)};
  // a title on up to two lines
  const lines=(t,px,py,font,color,max,step,align="left")=>{x.font=font;const words=String(t).split(" ");let a="";while(words.length&&x.measureText((a+" "+words[0]).trim()).width<=max)a=(a+" "+words.shift()).trim();
    if(!a)a=words.shift()||"";text(a,px,py,font,color,align,max);if(words.length)text(words.join(" "),px,py+step,font,color,align,max);return words.length?step:0};
  const box=(px,py,w,h,r,fill)=>{x.fillStyle=fill;x.beginPath();x.roundRect(px,py,w,h,r);x.fill()};
  const stars=(r,px,py,size,align="left",pop=gold)=>{const full=Math.floor(r),part={0:"",.25:"¼",.5:"½",.75:"¾"}[r-full];if(r)text("★".repeat(full)+part,px,py,sans(size),pop,align,400)};
  const cover=(b,px,py,w,h)=>{x.save();x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=26;x.shadowOffsetY=14;box(px,py,w,h,12,SERIES_COLOURS[shown.indexOf(b)%SERIES_COLOURS.length]);x.restore();
    const img=art.get(b.id);x.save();x.beginPath();x.roundRect(px,py,w,h,12);x.clip();
    if(img){const k=Math.max(w/img.width,h/img.height);x.drawImage(img,px+(w-img.width*k)/2,py+(h-img.height*k)/2,img.width*k,img.height*k)}
    else{x.fillStyle="rgba(255,255,255,.18)";x.fillRect(px+w*.08,py,3,h);lines(shortTitle(b.title),px+w/2,py+h*.3,serif(w*.11),cream,w*.76,w*.14,"center");text(b.author,px+w/2,py+h*.86,sans(w*.085),"rgba(255,255,255,.75)","center",w*.8)}
    x.restore()};

  // backdrop: the theme colour fading into night, with a little starlight
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,main);g.addColorStop(1,"#170d12");x.fillStyle=g;x.fillRect(0,0,W,H);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<70;i++){const px=rnd()*W,py=rnd()*H,r=rnd()*2.6+.8;x.fillStyle=`rgba(255,240,210,${.12+rnd()*.3})`;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
  x.strokeStyle=pop;x.lineWidth=3;x.beginPath();x.roundRect(28,28,W-56,H-56,34);x.stroke();

  const name=me().name;
  text(name?`${name}'s year in ${sess?"pages":"books"}`:`My year in ${sess?"pages":"books"}`,W/2,120,serif(52,true),cream,"center");
  text(year,W/2,170,sans(30,600),pop,"center");
  const pages=sess?S.reduce((a,s)=>a+s.pages,0):Math.max(0,done.reduce((a,r)=>a+num(r.pages),0)+pagesFix(year));
  text(fmt(sess?pages:total(year)),W/2,355,serif(200),cream,"center");
  text(sess?"pages logged":"books finished",W/2,424,sans(36),"rgba(253,246,232,.85)","center");
  const rated=done.map(r=>rat(r.rating)).filter(Boolean),mins=S.reduce((a,s)=>a+num(s.minutes),0);
  (sess?[[S.length,"sessions"],[new Set(S.map(s=>s.date)).size,"days read"],[mins?clock(mins):"0","time read"]]:[[fmt(pages),"pages"],[stars1(mean(rated))||"0","average stars"],[rated.filter(n=>n==5).length,"five star reads"]])
    .forEach(([val,label],i)=>{const px=70+i*320;box(px,450,300,135,22,"rgba(253,246,232,.12)");text(val,px+150,520,serif(54),pop,"center",270);text(label,px+150,560,sans(26),cream,"center",270)});

  if(star){
    box(60,620,960,370,28,cream);cover(star,92,648,210,314);
    text(sess?"Most read":challenge.yearFav?.[year]?"Favourite of the year":favs.length?"Top favourite":"Top of the year",340,700,sans(28,600),main);
    const extra=lines(shortTitle(star.title),340,765,serif(52),ink,640,62);
    text(star.author,340,825+extra,sans(34),soft,"left",640);
    if(sess)text(`${fmt(logged[star.id])} pages logged`,340,890+extra,sans(32,600),main);else stars(rat(star.rating),340,895+extra,46);
  }
  if(grid.length){
    text(heading,70,1070,serif(42,true),cream);
    grid.forEach((b,i)=>{const px=70+(i%4)*240,py=1100+Math.floor(i/4)*310;cover(b,px+22,py,156,214);
      const extra=lines(shortTitle(b.title),px+100,py+244,serif(21),cream,210,24,"center");
      text(b.author,px+100,py+270+extra,sans(19),"rgba(253,246,232,.72)","center",210);
      if(sess)text(`${fmt(logged[b.id])} pages`,px+100,py+294+extra,sans(19,600),pop,"center")});
  }
  const M=[...Array(12)].map((_,m)=>{const k=year+"-"+String(m+1).padStart(2,"0");return sess?S.filter(s=>s.date.startsWith(k)).reduce((a,s)=>a+s.pages,0):done.filter(r=>r.when.startsWith(k)).length}),max=Math.max(1,...M);
  text(sess?"Pages each month":"Books each month",70,H-143,serif(28,true),cream);
  M.forEach((n,m)=>{const px=350+m*56,h=Math.max(5,n/max*85);box(px,H-80-h,36,h,8,n==max?pop:"rgba(253,246,232,.45)");text(monthName(m)[0],px+18,H-50,sans(20),cream,"center")});
  text(me().title,70,H-80,sans(24),"rgba(253,246,232,.6)","left",250);

  const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=`reading-${sess?"sessions":"books"}-${year}.png`;a.click();
}
