window.Lobby=(()=>{
const el=document.createElement('div');el.id='lobby';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.head.insertAdjacentHTML('beforeend',`<style>#lobby{position:fixed;inset:0;z-index:6;display:none;overflow:auto;background:linear-gradient(160deg,#161b22,#07090d);padding:3vmin max(3vmin,env(safe-area-inset-left));font:600 max(13px,2.6vmin)/1.3 'Arial Narrow',sans-serif;color:#eee}
#lobby button,#lobby select,#lobby input{font:inherit;color:#fff;background:#232a33;border:1px solid #e8a33d66;padding:1.2vmin 2vmin;margin:.5vmin;position:static}#lobby input[type=number]{width:5em}
#lobby .g{display:flex;gap:3vmin;flex-wrap:wrap}#lobby .c{flex:1;min-width:200px}#lobby h3{margin:1vmin 0;border-bottom:3px solid #e8a33d}#lobby .row{display:flex;align-items:center;gap:1.5vmin;padding:.8vmin;margin:.6vmin 0;background:#ffffff0d}
#lobby .av{width:2.4em;height:2.4em;display:grid;place-items:center;border-radius:50% 50% 50% 0;background:#e8a33d;color:#14100a}#lobby .n{flex:1}#lobby small{display:block;opacity:.6}#lobby .go{background:#e8a33d;color:#14100a;font-size:1.4em}table{width:100%;text-align:left}</style>`);
document.body.appendChild(el);
const NAMES={'1v1':'1v1 Duel','2v2':'2v2','3v3':'3v3','4v4':'4v4','5v5':'5v5',br:'Battle Royale'};
const LABEL={minutes:'Minutes',kills:'Kill limit',rounds:'Rounds to win',respawn:'Respawn seconds',protect:'Spawn protection',hp:'Health',zoneDmg:'Zone damage/s',zoneSecs:'Zone shrink seconds'};
let note='',last,results=false;
function show(m,uid,tell){last=[m,uid,tell];if(m.phase!='lobby'){note='';return hide()}if(results)return;el.style.display='block';
 const host=m.host==uid,br=m.mode=='br',dis=host?'':'disabled',size=br?10:+m.mode[0]*2;
 const row=p=>`<div class="row"><span class="av">${esc(p.n[0]||'?').toUpperCase()}</span><span class="n">${esc(p.n)}${p.id==m.host?' ★ Host':''}<small>${p.id}</small></span><span>${!p.on?'Reconnecting':p.id==m.host?'':p.ready?'✔ Ready':'Not ready'}</span>${host&&p.id!=uid?`<button data-kick="${p.id}">Kick</button>`:''}</div>`;
 const col=(title,ps,n)=>`<div class="c"><h3>${title}</h3>${ps.map(row).join('')}${'<div class="row">Open slot</div>'.repeat(Math.max(0,n-ps.length))}</div>`;
 const keys=['minutes','hp','protect',...(br?['zoneDmg','zoneSecs']:m.mode=='1v1'?['rounds']:m.set.respawnOn?['kills','respawn']:['rounds'])];
 el.innerHTML=`<div><b>ROOM ${m.code}</b> <button data-a="copy">Copy code</button><button data-a="invite">Invite by UID</button><button data-a="leave">Leave</button></div><div style="color:#e8a33d">${esc(note)}</div>
 <div class="g">${br?col('Fighters',m.p,size):col('<span style="color:#39f">Blue Team</span>',m.p.filter(p=>p.team==0),size/2)+col('<span style="color:#f55">Red Team</span>',m.p.filter(p=>p.team==1),size/2)}
 <div class="c"><h3>Map${host?'':' (host picks)'}</h3><div>${(m.maps||[]).map(v=>`<button data-map="${v}" ${dis} aria-pressed="${v==m.map}" style="${v==m.map?'background:#e8a33d;color:#14100a':''}">${v=='auto'?'Rotate all':v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div><h3>Match settings</h3><select data-mode ${dis}>${Object.entries(NAMES).map(([k,v])=>`<option value="${k}" ${k==m.mode?'selected':''}>${v}</option>`).join('')}</select>
 ${keys.map(k=>`<div>${LABEL[k]} <input type="number" data-k="${k}" value="${m.set[k]}" ${dis}></div>`).join('')}
 ${br?'':`<label><input type="checkbox" data-k="ff" ${m.set.ff?'checked':''} ${dis}> Friendly fire</label> ${m.mode=='1v1'?'':`<label><input type="checkbox" data-k="respawnOn" ${m.set.respawnOn?'checked':''} ${dis}> Respawn</label>`}`}</div></div>
 ${br?'':'<button data-a="team">Switch team</button>'}${host?'<button class="go" data-a="start">START MATCH</button>':'<button class="go" data-a="ready">READY / UNREADY</button>'}`;
 el.onclick=e=>{const a=e.target.dataset.a,k=e.target.dataset.kick;if(k)return tell({t:'kick',id:k});if(e.target.dataset.map)return tell({t:'map',v:e.target.dataset.map});if(!a)return;note='';
  if(a=='copy')navigator.clipboard.writeText(m.code);
  else if(a=='invite'){const v=prompt('Friend’s 12-digit UID');if(v&&window.Peer){const pr=new Peer(undefined,window.PEER_OPTS);pr.on('open',()=>{const c=pr.connect('wsl-'+v.trim());c.on('open',()=>c.send({from:m.code,n:localStorage.wsName||'A friend'}))})}}
  else if(a=='leave'){tell({t:'leave'});location.reload()}else tell({t:a})};
 el.onchange=e=>{const t=e.target;if('mode'in t.dataset)tell({t:'mode',v:t.value});else tell({t:'set',k:t.dataset.k,v:t.type=='checkbox'?t.checked:t.value})}}
function showResults(m,uid){results=true;el.style.display='block';const me=m.rows.find(r=>r.id==uid),br=m.mode=='br';
 const title=br?(m.winner==uid?'VICTORY':'DEFEAT · Placed #'+(me?me.place:'-')):m.team<0?'DRAW':me&&me.team==m.team?'VICTORY':'DEFEAT';
 let hist=[];try{hist=JSON.parse(localStorage.wsHistory||'[]');hist.unshift({title,mode:m.mode,k:me.k,d:me.d,at:Date.now()});localStorage.wsHistory=JSON.stringify(hist.slice(0,20))}catch(e){}
 el.innerHTML=`<h2>${title}</h2><div>${br?'':`Blue ${m.score[0]} - ${m.score[1]} Red · Team kills ${m.kills.join(' - ')} · `}${Math.floor(m.secs/60)}m ${m.secs%60}s</div>
 <table><tr><th>Player</th><th>K</th><th>D</th><th>A</th><th>Damage</th></tr>${[...m.rows].sort((a,b)=>a.place-b.place||b.k-a.k).map(r=>`<tr><td>${br?'#'+r.place+' ':r.team?'Red · ':'Blue · '}${esc(r.n)}${r.id==m.mvp?' ★ MVP':''}</td><td>${r.k}</td><td>${r.d}</td><td>${r.a}</td><td>${r.dmg}</td></tr>`).join('')}</table>
 <h3>Recent matches</h3>${hist.slice(0,5).map(h=>`<div>${esc(h.title)} · ${NAMES[h.mode]} · ${h.k}/${h.d}</div>`).join('')}<button class="go">Back to lobby</button>`;
 el.onchange=null;el.onclick=e=>{if(e.target.className=='go'){results=false;show(...last)}}}
function hide(){results=false;el.style.display='none';el.innerHTML=''}
return{show,hide,results:showResults,note:s=>{note=s;if(last&&el.innerHTML&&!results)show(...last)}}})();
