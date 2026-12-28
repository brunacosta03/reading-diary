// Book covers, charts and rings
const hue=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%997;return `var(--c${h%5+1})`};
const spine=(b,full)=>`<span class="cover" data-cover="${esc(b.id)}" style="background:${hue(b.title)}" aria-hidden="true"><b>${esc(full?b.title:b.title[0])}</b>${coverFor(b)}${isFav(books[b.id])?'<i class="heart">♥</i>':""}</span>`;
// one shape per star, so quarters stay readable when small (a quarter is drawn a bit wider, three quarters a bit narrower)
const PART={0:0,.25:.36,.5:.5,.75:.66,1:1};
const stars=r=>`<span class="sr" role="img" aria-label="${rat(r)} stars">${[0,1,2,3,4].map(k=>`<i style="--f:${PART[Math.min(1,Math.max(0,rat(r)-k))]}"></i>`).join("")}</span>`;
function bars(data,line,label,color="var(--acc)"){const W=innerWidth<640?340:960,H=170,max=Math.max(1,line||0,...data.map(d=>d.v)),w=W/data.length,y=v=>145-v/max*125;
 const every=Math.ceil(data.length/10);
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><text x="0" y="12">max ${fmt(max)}</text>`+data.map((d,i)=>`<g data-tip="${esc(d.t)}: ${fmt(d.v)}"><rect x="${i*w}" y="0" width="${w}" height="145" fill="transparent"/><rect class="b" x="${i*w+2}" y="${y(d.v)}" width="${Math.min(w-4,44)}" height="${145-y(d.v)}" rx="3" fill="${color}"/>${i%every==0?`<text x="${i*w+2}" y="162">${esc(d.l)}</text>`:""}</g>`).join("")+
 `<line x1="0" x2="${W}" y1="145" y2="145" stroke="var(--line)"/>`+(line?`<line x1="0" x2="${W}" y1="${y(line)}" y2="${y(line)}" stroke="var(--hot)" stroke-dasharray="4 4"/><text x="90" y="12">dashed line: goal of ${line}</text>`:"")+`</svg>`}
function hbars(rows){if(!rows.length)return '<p class="s">No data yet. Import from Goodreads or mark books as read.</p>';const m=Math.max(...rows.map(r=>r[1]));
 return rows.map(r=>`<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;gap:8px"><span>${r[2]||esc(r[0])}</span><span class="s">${r[1]}</span></div><div class="bar"><i style="width:${m?r[1]/m*100:0}%"></i></div></div>`).join("")}
const tile=(n,s)=>`<div class="card"><div class="n">${n}</div><div class="s">${s}</div></div>`;
const ring=(p,label)=>`<svg viewBox="0 0 100 100" role="img" aria-label="${label}"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--h0)" stroke-width="11"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--acc)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${Math.min(1,p)*263.9} 264" transform="rotate(-90 50 50)" opacity="${p?1:0}"/><text x="50" y="57" text-anchor="middle" style="font:700 20px var(--disp);fill:var(--ink)">${Math.round(p*100)}%</text></svg>`;
let range=30,openId=null,feedMax=15;
