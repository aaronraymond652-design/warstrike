window.HUD=(()=>{
const q=id=>document.getElementById(id),meshes={},COL=[0x33dd66,0x3399ff,0xffcc33];let lastHp=0,lastK=0,ready=false;
function init(){ready=true;
 document.head.insertAdjacentHTML('beforeend',`<style>#top{display:none}#hx{position:absolute;inset:0;pointer-events:none;text-shadow:0 1px 3px #000}#hx>*{position:absolute}
#hbox{left:35vw;width:30vw;bottom:calc(2vh + env(safe-area-inset-bottom,0px));font-size:4vmin}.bar{height:2.6vmin;background:#0009;border:1px solid #fff6;margin-top:.8vmin}.bar i{display:block;height:100%;transition:width .25s}#ab{height:1.4vmin}
#sc{top:calc(1vh + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:#0009;padding:1vmin 3vmin;font-size:3.6vmin;text-align:center;white-space:nowrap;border-bottom:3px solid #e8a33d}
#map{left:18vw;top:2vh;width:24vmin;height:24vmin;border:1px solid #fff6;background:#0008}#hurt{inset:0;box-shadow:inset 0 0 18vmin #f00;opacity:0;transition:opacity .4s}
#mk{left:50%;top:50%;transform:translate(-50%,-50%);font-size:9vmin;color:#f44;opacity:0}#kb{left:0;right:0;top:30%;text-align:center;font-size:6vmin;color:#ffd21f;opacity:0;transition:opacity .5s}</style>`);
 q('hud').insertAdjacentHTML('beforeend',`<div id="hx"><div id="hurt"></div><div id="sc"></div><canvas id="map" width="192" height="192"></canvas><div id="mk">✕</div><div id="kb">ELIMINATION</div>
 <div id="hbox"><div style="display:flex;justify-content:space-between"><b id="hn"></b><span id="wn"></span></div><div class="bar" id="ab"><i style="background:#39f"></i></div><div class="bar"><i id="hf"></i></div></div></div>`)}
const flash=(id,ms)=>{const e=q(id);e.style.opacity=1;clearTimeout(e.t);e.t=setTimeout(()=>e.style.opacity=0,ms)};
function update(m,me,S,uid,gun){if(!ready)init();const alive=me.hp>0,r=Math.max(0,me.hp/m.max);
 q('hbox').style.display=alive?'':'none';q('bot').style.display=alive?'none':'';
 q('hn').textContent=`✚ ${Math.max(0,me.hp)}`+(me.ar?`  ⛨ ${me.ar}`:'');q('wn').textContent=`${gun} ${me.l?'reloading':me.a}`;
 q('hf').style.width=r*100+'%';q('hf').style.background=r>.6?'#3d6':r>.3?'#fc3':'#f44';q('ab').firstChild.style.width=me.ar+'%';
 if(alive&&me.hp<lastHp)flash('hurt',250);else if(alive&&r<=.3)q('hurt').style.opacity=.3+.2*Math.sin(Date.now()/200);else if(r>.3&&lastHp<=m.max*.3)q('hurt').style.opacity=0;
 if(me.k>lastK){flash('kb',1500);navigator.vibrate?.(80)}lastHp=me.hp;lastK=me.k;
 q('sc').textContent=`${Math.floor(m.left/60)}:${String(m.left%60).padStart(2,'0')}  |  `+(m.mode=='br'?`Alive ${m.alive}`:`BLUE ${m.score[0]} : ${m.score[1]} RED`)+`  |  Kills ${me.k}`;
 const c=q('map').getContext('2d'),P=v=>(v+48)*2,dot=(x,z,col,s)=>{c.fillStyle=col;c.beginPath();c.arc(P(x),P(z),s,0,7);c.fill()};c.clearRect(0,0,192,192);
 if(m.zone){c.strokeStyle='#5bf';c.lineWidth=3;c.beginPath();c.arc(96,96,m.zone*2,0,7);c.stroke()}
 m.items.forEach(([,k,x,z])=>dot(x,z,'#'+COL[k].toString(16).padStart(6,'0'),2.5));
 m.p.forEach(p=>{if(p.hp>0&&(p.id==uid||(m.mode!='br'&&p.team==me.team)))dot(p.x,p.z,p.id==uid?'#fff':p.team?'#f55':'#39f',5)});
 const seen=new Set();m.items.forEach(([id,k,x,z])=>{seen.add(''+id);let o=meshes[id];if(!o){o=meshes[id]=new THREE.Mesh(new THREE.BoxGeometry(.45,.45,.45),new THREE.MeshBasicMaterial({color:COL[k]}));S.add(o)}o.position.set(x,.45+Math.sin(Date.now()/300+id)*.08,z);o.rotation.y=Date.now()/600});
 for(const id in meshes)meshes[id].visible=seen.has(id)}
return{update,hit:()=>{if(ready)flash('mk',150)}}})();
