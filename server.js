const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const web=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');const f=['/lobby.js','/hud.js','/account.js'].includes(q.url)?q.url.slice(1):'index.html';if(f!='index.html')r.setHeader('content-type','text/javascript');fs.createReadStream(__dirname+'/'+f).pipe(r)})
;setImmediate(()=>{const o=web.listeners('request')[0];web.removeAllListeners('request');web.on('request',(q,r)=>{const u=q.url.split('?')[0];if(u!='/'&&u!='/index.html')return o(q,r);fs.readFile(__dirname+'/index.html','utf8',(e,d)=>{if(e)return o(q,r);r.setHeader('content-type','text/html; charset=utf-8');r.end(d.replace(/^(\s*<!doctype[^>]*>)?/i,m=>m+'<link rel="manifest" href="/manifest.json">'))})})});setImmediate(()=>{const _old=web.listeners('request')[0];web.removeAllListeners('request');web.on('request',(q,r)=>{const f={'/manifest.json':['manifest.json','application/manifest+json'],'/icon-192.png':['icon-192.png','image/png'],'/icon-512.png':['icon-512.png','image/png'],'/.well-known/assetlinks.json':['assetlinks.json','application/json']}[q.url.split('?')[0]];if(!f)return _old(q,r);require('fs').readFile(__dirname+'/'+f[0],(e,d)=>{if(e){r.statusCode=404;return r.end('missing '+f[0])}r.setHeader('content-type',f[1]);r.end(d)})});});const GUNS=[[20,110,30,1800],[18,90,30,1700],[90,1200,5,2600],[14,80,50,2200],[16,100,30,1900],[35,300,7,1400]]; // damage, ms between shots, magazine, reload ms
setImmediate(()=>{const p=web.listeners('request')[0];web.removeAllListeners('request');web.on('request',(q,r)=>{if(q.url.split('?')[0]!='/app')return p(q,r);r.setHeader('content-type','text/html; charset=utf-8');r.end('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Warstrike Legends</title><link rel="manifest" href="/manifest.json"></head><body><a href="/">Play</a></body></html>')})});
const box=(x,z,w,h,d,t)=>({x,z,w,h,d,t});
const MAP=[box(0,-48,96,7,1,'wall'),box(0,48,96,7,1,'wall'),box(-48,0,1,7,96,'wall'),box(48,0,1,7,96,'wall')];
for(const[x,z]of[[-30,-28],[0,-30],[30,-26],[-32,2],[31,6],[-28,30],[2,28],[30,32]])MAP.push(box(x,z,10,5,8,x?'hangar':'hangar2'));
for(const[x,z]of[[-4,4],[-2.8,4],[3,-3],[4.2,-3],[-13,9],[14,-3],[0,-15],[2,13],[-18,-12],[19,18],[-12,38],[16,-38],[38,-10],[-40,-14],[12,12],[-9,-22]])MAP.push(box(x,z,1.3,1.1,1.3,'crate'));
const rooms={},SIZE={'1v1':2,'2v2':4,'3v3':6,'4v4':8,'5v5':10,br:10};
const RANGE={minutes:[1,30,10],kills:[1,200,30],rounds:[1,15,5],respawn:[1,30,5],protect:[0,10,3],hp:[50,200,100],zoneDmg:[1,30,5],zoneSecs:[60,600,240]};
const blocked=(x,z,y)=>MAP.some(b=>Math.abs(x-b.x)<b.w/2+.4&&Math.abs(z-b.z)<b.d/2+.4&&y<b.h-.05);
const send=(p,m)=>p.ws.readyState==1&&p.ws.send(JSON.stringify(m)),all=(R,m)=>R.players.forEach(p=>send(p,m)),num=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
const list=R=>[...R.players.values()],br=R=>R.mode=='br',oneLife=R=>br(R)||R.mode=='1v1'||!R.set.respawnOn;
const lobby=R=>all(R,{t:'lobby',code:R.code,host:R.host,mode:R.mode,set:R.set,phase:R.phase,p:list(R).map(p=>({id:p.id,n:p.n,team:p.team,ready:p.ready,on:!p.gone}))});
function spawn(R,p){const foes=list(R).filter(q=>q!=p&&q.hp>0&&(br(R)||q.team!=p.team));
 for(let i=0;i<300;i++){p.x=Math.random()*80-40;p.z=br(R)?Math.random()*84-42:(p.team?1:-1)*(36+Math.random()*9);
  if(!blocked(p.x,p.z,0)&&(i>150||foes.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>(br(R)?12:8))))break}
 Object.assign(p,{y:0,vy:0,hp:R.set.hp,ammo:GUNS[p.g][2],reload:0,back:0,safe:Date.now()+R.set.protect*1000,armor:0,hitters:new Set()})}
function loot(n){const a=[];while(a.length<n){const x=Math.random()*80-40,z=Math.random()*64-32;if(!blocked(x,z,0))a.push({id:a.length,k:a.length%3,x,z,at:0})}return a}
function round(R){R.players.forEach(p=>{p.hp=0});R.players.forEach(p=>spawn(R,p));R.next=0}
function start(R){R.phase='play';R.score=[0,0];R.kills=[0,0];R.began=Date.now();R.out=[];R.players.forEach(p=>Object.assign(p,{k:0,d:0,as:0,dmg:0}));round(R);R.items=loot(br(R)?30:9);all(R,{t:'start',map:MAP});lobby(R)}
function end(R,team,winner){R.phase='lobby';const rows=list(R).map(p=>({id:p.id,n:p.n,team:p.team,k:p.k,d:p.d,a:p.as,dmg:p.dmg,place:br(R)?(p.id==winner?1:R.out.indexOf(p.id)<0?2:R.players.size-R.out.indexOf(p.id)):0}));
 const mvp=[...rows].sort((a,b)=>b.k*100+b.a*50+b.dmg-a.k*100-a.a*50-a.dmg)[0];
 all(R,{t:'end',mode:R.mode,team,winner,mvp:mvp&&mvp.id,score:R.score,kills:R.kills,secs:Math.round((Date.now()-R.began)/1000),rows});
 R.players.forEach(p=>{p.ready=false});lobby(R)}
function kill(R,p,by,now){p.hp=0;p.d++;p.back=now+R.set.respawn*1000;R.out.push(p.id);
 if(by){by.k++;R.kills[by.team]+=by.team!=p.team||br(R)?1:0;p.hitters.forEach(h=>{if(h!=by)h.as++})}
 all(R,{t:'feed',s:(by?by.n:'The zone')+' eliminated '+p.n})}
// distance along a ray to a box, or Infinity
function ray(o,d,min,max){let a=0,b=1e9;for(let i=0;i<3;i++){const t=(min[i]-o[i])/d[i],u=(max[i]-o[i])/d[i];a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u))}return a<=b?a:Infinity}
function fire(R,p,now){const[dmg,gap,mag]=GUNS[p.g];if(p.reload||now<p.next)return;if(!p.ammo)return void(p.reload=now+GUNS[p.g][3]);p.next=now+gap;p.ammo--;p.safe=0;all(R,{t:'shot',id:p.id,g:p.g});
 const o=[p.x,p.y+(p.in.c?1.05:1.65),p.z],cp=Math.cos(p.in.p),d=[-Math.sin(p.in.r)*cp,Math.sin(p.in.p),-Math.cos(p.in.r)*cp];
 let best=Math.min(200,...MAP.map(b=>ray(o,d,[b.x-b.w/2,0,b.z-b.d/2],[b.x+b.w/2,b.h,b.z+b.d/2]))),hit;
 R.players.forEach(q=>{if(q==p||q.hp<=0)return;const s=ray(o,d,[q.x-.35,q.y,q.z-.35],[q.x+.35,q.y+(q.in.c?1.3:1.85),q.z+.35]);if(s<best){best=s;hit=q}});
 if(!hit||now<hit.safe||(!br(R)&&hit.team==p.team&&!R.set.ff))return;
 if(br(R)||hit.team!=p.team){p.dmg+=Math.min(dmg,hit.hp);hit.hitters.add(p)}const soak=Math.min(hit.armor,dmg/2);hit.armor-=soak;hit.hp-=dmg-soak;send(p,{t:'feed',s:'Hit'});if(hit.hp<=0)kill(R,hit,br(R)||hit.team!=p.team?p:null,now)}
function tick(R,now,dt){const set=R.set,t=(now-R.began)/1000,zone=br(R)?Math.max(5,68-63*Math.max(0,t-30)/set.zoneSecs):0;
 R.players.forEach(p=>{if(p.hp<=0){if(!oneLife(R)&&now>p.back)spawn(R,p);return}
  const i=p.in,l=Math.max(1,Math.hypot(i.x,i.y)),v=(i.c||i.a?2.2:4.8)*dt/l,s=Math.sin(i.r),c=Math.cos(i.r),nx=p.x+(i.x*c+i.y*s)*v,nz=p.z+(i.y*c-i.x*s)*v;
  if(!blocked(nx,p.z,p.y))p.x=nx;if(!blocked(p.x,nz,p.y))p.z=nz;
  const floor=MAP.reduce((h,b)=>Math.abs(p.x-b.x)<b.w/2+.4&&Math.abs(p.z-b.z)<b.d/2+.4&&p.y>=b.h-.1?Math.max(h,b.h):h,0);
  if(i.j&&p.y<=floor+.01)p.vy=5.5;p.vy-=14*dt;p.y+=p.vy*dt;if(p.y<=floor){p.y=floor;p.vy=0}
  if(p.reload&&now>p.reload){p.reload=0;p.ammo=GUNS[p.g][2]}if(i.f&&!R.next)fire(R,p,now);
  for(const it of R.items){if(p.hp<=0||now<it.at||p.y>1||Math.hypot(p.x-it.x,p.z-it.z)>1.1)continue;const mag=GUNS[p.g][2];
   if(it.k==0&&p.hp<set.hp)p.hp=Math.min(set.hp,p.hp+40);else if(it.k==1&&p.armor<100)p.armor=Math.min(100,p.armor+50);else if(it.k==2&&p.ammo<mag){p.ammo=mag;p.reload=0}else continue;
   it.at=br(R)?Infinity:now+20000}
  if(zone&&Math.hypot(p.x,p.z)>zone&&p.hp>0){p.hp-=set.zoneDmg*dt;if(p.hp<=0)kill(R,p,null,now)}});
 const all_=list(R),alive=all_.filter(p=>p.hp>0),up=[0,1].map(n=>alive.some(p=>p.team==n)),late=t>set.minutes*60;
 if(br(R)){if(alive.length<2||late){const w=alive.sort((a,b)=>b.k-a.k||b.hp-a.hp)[0];end(R,-1,w&&w.id)}}
 else{if(!all_.some(p=>p.team==0)||!all_.some(p=>p.team==1))return end(R,all_[0]?all_[0].team:-1);
  const rounds=oneLife(R);
  if(rounds&&!R.next&&!(up[0]&&up[1])){if(up[0]||up[1])R.score[up[0]?0:1]++;R.next=now+3000;all(R,{t:'feed',s:'Round over: Blue '+R.score[0]+' - Red '+R.score[1]})}
  if(!rounds)R.score=[...R.kills];
  const lim=rounds?set.rounds:set.kills,[b,r]=R.score;
  if(b>=lim||r>=lim||late)return end(R,b==r?-1:b>r?0:1);
  if(R.next&&now>R.next)round(R)}
 if(R.phase!='play')return;
 all(R,{t:'s',wx:R.wx,zone,max:set.hp,items:R.items.filter(i=>now>=i.at).map(i=>[i.id,i.k,i.x,i.z]),one:oneLife(R),mode:R.mode,score:R.score,left:Math.max(0,Math.ceil(set.minutes*60-t)),alive:alive.length,
  p:all_.map(p=>({id:p.id,n:p.n,team:p.team,x:p.x,y:p.y,z:p.z,r:p.in.r,c:p.in.c,g:p.g,hp:Math.ceil(p.hp),k:p.k,ar:Math.ceil(p.armor),a:p.ammo,l:!!p.reload,wait:p.hp>0||oneLife(R)?0:Math.ceil((p.back-now)/1000)}))})}
function drop(R,p){R.players.delete(p.id);if(!R.players.size)return void delete rooms[R.code];if(R.host==p.id)R.host=list(R)[0].id;lobby(R)}
const teamCount=(R,n)=>list(R).filter(p=>p.team==n).length;
const wss=new WebSocketServer({server:web,maxPayload:1024});
wss.on('connection',ws=>{let p,R;ws.alive=1;ws.on('pong',()=>ws.alive=1);
 const no=s=>ws.send(JSON.stringify({t:'no',s}));
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m)return;
  if(!p){if(m.t!='join'||!/^\d{12}$/.test(m.uid)||typeof m.key!='string')return;
   let code=String(m.room);if(/^\d{12}$/.test(code))code=Object.keys(rooms).find(k=>rooms[k].players.has(code));
   if(m.room=='new'){do code='WS-'+Math.floor(1e5+Math.random()*9e5);while(rooms[code]);
    rooms[code]={code,host:m.uid,mode:'1v1',phase:'lobby',wx:[0,1,2].includes(m.wx)?m.wx:0,players:new Map(),set:{respawnOn:true,ff:false}};for(const k in RANGE)rooms[code].set[k]=RANGE[k][2]}
   R=rooms[code];if(!R)return no('Room not found.');
   p=R.players.get(m.uid);
   if(p){if(p.key!=m.key)return no('That UID is already in the room.');const old=p.ws;p.ws=ws;p.gone=0;old.terminate()}
   else{if(R.phase!='lobby')return no('Match already started.');if(R.players.size>=SIZE[R.mode])return no('Room is full.');
    p={ws,id:m.uid,key:m.key,n:String(m.n).slice(0,16),g:0,k:0,next:0,hp:0,team:teamCount(R,0)<=teamCount(R,1)?0:1,ready:false,in:{x:0,y:0,r:0,p:0}};R.players.set(p.id,p)}
   send(p,{t:'hi',code,peers:[...R.players.keys()].filter(i=>i!=p.id)});if(R.phase=='play')send(p,{t:'start',map:MAP});return lobby(R)}
  if(p.ws!=ws||R.players.get(p.id)!=p)return;const host=R.host==p.id,idle=R.phase=='lobby';
  if(m.t=='in')p.in={x:num(m.x),y:num(m.y),r:+m.r||0,p:Math.max(-1.3,Math.min(1.3,+m.p||0)),f:!!m.f,j:!!m.j,c:!!m.c,a:!!m.a};
  else if(m.t=='gun'&&GUNS[m.g]&&m.g!=p.g){p.g=m.g;p.ammo=0;p.reload=Date.now()+1000}
  else if(m.t=='rel'&&!p.reload&&p.ammo<GUNS[p.g][2])p.reload=Date.now()+GUNS[p.g][3];
  else if(m.t=='wx'&&[0,1,2].includes(m.w))R.wx=m.w;
  else if(m.t=='leave'){drop(R,p);ws.close()}
  else if(!idle)return;
  else if(m.t=='ready'){p.ready=!p.ready;lobby(R)}
  else if(m.t=='team'&&R.mode!='br'&&teamCount(R,1-p.team)<SIZE[R.mode]/2){p.team=1-p.team;p.ready=false;lobby(R)}
  else if(!host)return;
  else if(m.t=='mode'&&Object.hasOwn(SIZE,m.v)){if(R.players.size>SIZE[m.v])return no('Too many players for that mode.');R.mode=m.v;list(R).forEach((q,i)=>{q.team=i%2;q.ready=false});lobby(R)}
  else if(m.t=='set'){if(Object.hasOwn(RANGE,m.k)){const[a,b,d]=RANGE[m.k];R.set[m.k]=Math.max(a,Math.min(b,Math.round(+m.v)||d))}else if(m.k=='ff'||m.k=='respawnOn')R.set[m.k]=!!m.v;else return;lobby(R)}
  else if(m.t=='kick'&&m.id!=p.id){const q=R.players.get(m.id);if(q){send(q,{t:'kicked'});drop(R,q);q.ws.close()}}
  else if(m.t=='start'){const n=R.players.size,full=br(R)?n>=2:n==SIZE[R.mode]&&teamCount(R,0)==n/2;
   if(!full)return no(br(R)?'Battle Royale needs 2 or more players.':'Fill both teams first.');
   if(list(R).some(q=>q.gone||(!q.ready&&q.id!=R.host)))return no('Everyone must be connected and ready.');start(R)}});
 ws.on('close',()=>{if(!p||p.ws!=ws||R.players.get(p.id)!=p)return;p.gone=Date.now();p.ready=false;p.in={x:0,y:0,r:p.in.r,p:0};lobby(R)})});
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=0;w.ping()}),10000);
setInterval(()=>{const now=Date.now();for(const R of Object.values(rooms)){R.players.forEach(p=>{if(p.gone&&now-p.gone>30000)drop(R,p)});if(R.phase=='play'&&R.players.size)tick(R,now,1/30)}},1000/30);
web.listen(process.env.PORT||3000);
