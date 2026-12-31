// Draws the arenas. Solid things match the server's boxes; scenery outside the walls is visual only.
const World=(()=>{
const COL={grass:'#5b8c34',concrete:'#9b9d9e',sand:'#d3ac6c',snow:'#e8eef4',metal:'#7a8691',rock:'#7b746d',wood:'#99622f',brick:'#a5533c',glow:'#38b8ff',water:'#1d79aa',ice:'#a9d3e6',road:'#3b3e42',dirt:'#7e5a39',red:'#a8432f',blue:'#2c5f9e',green:'#3f7a52',leaf:'#2f6b2a',glass:'#4a6c8c'};
const mats={},R=Math.random;let group,water,info,last='';
function mat(n){if(mats[n])return mats[n];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};r(0,0,256,256,COL[n]||COL.concrete);
 for(let i=0;i<3500;i++){const s=1+R()*4;r(R()*256,R()*256,s,n=='grass'||n=='leaf'?s*3:s,R()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.1)')}
 const d='rgba(0,0,0,.35)';
 if(n=='brick')for(let y=0;y<256;y+=32){r(0,y,256,3,'#c9b8a6');for(let x=y%64?32:0;x<256;x+=64)r(x,y,3,32,'#c9b8a6')}
 if(n=='wood')for(let y=0;y<256;y+=42)r(0,y,256,3,d);
 if(['metal','red','blue','green'].includes(n))for(let x=0;x<256;x+=24){r(x,0,6,256,d);r(x+6,0,4,256,'rgba(255,255,255,.2)')}
 if(n=='concrete'){r(0,0,256,2,d);r(0,0,2,256,d)}
 if(n=='road')for(let y=0;y<256;y+=128)r(124,y,8,70,'#e3bd2b');
 if(n=='glass')for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){r(x,y,64,64,'#8d949a');r(x+8,y+10,48,44,R()<.15?'#ffd98a':'#3d607f');r(x+31,y+10,3,44,'#8d949a')}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
 return mats[n]=new THREE.MeshLambertMaterial({map:t,emissive:n=='glow'?0x1777bb:0})}
function add(geo,m,x,y,z){const o=new THREE.Mesh(geo,mat(m));o.position.set(x,y,z);group.add(o);return o}
// box with texture tiled by real size (one tile = s metres)
function cube(w,h,d,m,x,y,z,s=3){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,F=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const f=F[i>>2];u.setXY(i,u.getX(i)*f[0]/s,u.getY(i)*f[1]/s)}return add(g,m,x,y,z)}
const cyl=(a,b,h,m,x,y,z,n=12)=>add(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z);
// leaf textures: many small leaves on a transparent card
function leafMat(k){const n='L'+k;if(mats[n])return mats[n];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),shade=()=>`hsl(${88+R()*40},${40+R()*25}%,${18+R()*26}%)`;
 const leaf=(x,y,a,l,w)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=shade();g.beginPath();g.ellipse(0,0,l,w,0,0,7);g.fill();g.restore()};
 if(k=='palm'){for(let x=6;x<250;x+=5){const len=62*Math.sin(Math.PI*(x+20)/290);for(const d of[-1,1])leaf(x+len*.3,128+d*len*.6,d*1.1,len*.75,4)}g.fillStyle='#7a7a35';g.fillRect(0,126,256,4)}
 else for(let i=0;i<520;i++){const a=R()*7,r=Math.sqrt(R())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;k=='pine'?leaf(x,y,1.57+(R()-.5),15,2.5):leaf(x,y,R()*7,11,6);if(k=='pine'&&i%6==0){g.fillStyle='#eef4f8';g.fillRect(x,y,7,3)}}
 const t=new THREE.CanvasTexture(c);return mats[n]=new THREE.MeshLambertMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,emissive:0x0d1a08})}
// each crown is one merged mesh, shared by all trees of that kind, so phones can draw it
const crowns={};
function crown(k){if(crowns[k])return crowns[k];const P=[],U=[],o=new THREE.Object3D();
 const put=(geo)=>{o.updateMatrix();const q=geo.toNonIndexed().applyMatrix4(o.matrix);P.push(...q.attributes.position.array);U.push(...q.attributes.uv.array)};
 if(k=='palm')for(let i=0;i<10;i++){const f=new THREE.PlaneGeometry(4.6,1.8,6,1),a=f.attributes.position;for(let j=0;j<a.count;j++){const t=(a.getX(j)+2.3)/4.6;a.setXYZ(j,t*4.3,1.3*t-2.6*t*t,-a.getY(j))}o.rotation.set((i%3-1)*.15,i*.628,i%2*.25);put(f)}
 else{const pine=k=='pine',n=pine?54:42;for(let i=0;i<n;i++){const h=i/n,a=i*2.4,r=pine?2.3*(1-h):2*Math.sqrt(R()),size=pine?2.6-1.6*h:2.2;o.position.set(Math.cos(a)*r*.7,pine?h*5-2.5:(R()-.5)*2.6,Math.sin(a)*r*.7);o.rotation.set(pine?-1.1:(R()-.5)*2,pine?-a+1.57:R()*6,0,'YXZ');put(new THREE.PlaneGeometry(size,size))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((v,i)=>i%3==1?1:0),3));return crowns[k]=g}
function tree(x,z,id,h=6){const k=id=='snow'?'pine':id=='jungle'||id=='island'?'palm':'oak';
 cyl(k=='palm'?.2:.25,.45,h,'wood',x,h/2,z,9);const c=new THREE.Mesh(crown(k),leafMat(k));c.position.set(x,k=='pine'?h-.8:h,z);c.rotation.y=R()*6;c.scale.setScalar(.85+R()*.35);group.add(c)}
// moving water: rippled surface that reflects the sky and glints in the sun
const wu={t:{value:0},sky:{value:new THREE.Color(0x8fc4ee)}};let wm;
function waterMat(){return wm||(wm=new THREE.ShaderMaterial({fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),...wu},
 vertexShader:`varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
 fragmentShader:`uniform float t;uniform vec3 sky;varying vec3 w;\n#include <fog_pars_fragment>\nvoid main(){vec2 p=w.xz,s=vec2(0.);for(int i=0;i<5;i++){float f=float(i),a=f*2.4;vec2 d=vec2(cos(a),sin(a));s+=d*cos(dot(p,d)*(.7+f*.6)+t*(1.1+f*.35))*(.09-f*.012);}vec3 n=normalize(vec3(-s.x,1.,-s.y)),v=normalize(cameraPosition-w);float fr=pow(1.-max(dot(n,v),0.),3.);vec3 c=mix(vec3(.02,.19,.24),sky,.12+.75*fr);c+=sky*pow(max(dot(reflect(-v,n),normalize(vec3(.4,.6,.3))),0.),90.)*.9+(s.x+s.y)*.12;gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}`}))}
function solid(b,id){const{x,z,w,h,d,t,m}=b,top=id=='snow'?'snow':'metal';
 if(w==1&&h==6)return tree(x,z,id);
 if(h==11){cyl(1,1.5,h,'metal',x,h/2,z);return cyl(2.4,2.4,3,'red',x,h+1.5,z)}
 if(h==9&&m=='wood'){cube(w,h,d,'wood',x,h/2,z);return cyl(0,3,2,'leaf',x,h+1,z,4)}
 if(h==9){for(let i=0;i<6;i++)cyl(1.5-i*.1,1.6-i*.1,1.5,i%2?'red':'snow',x,.75+i*1.5,z);return cyl(1,1,1,'glow',x,9.5,z)}
 if(id=='port'&&t=='wall'){const c=['red','blue','green'],along=w>d;for(let y=0,i=0;y<h;y+=3,i++){const k=c[Math.abs(Math.round(x+z)+i)%3];cube(w-(along?.1:0),2.92,d-(along?0:.1),k,x,y+1.46,z)}return}
 if(m=='rock'){cube(w,h,d,'rock',x,h/2,z);for(let i=0;i<5;i++){const s=add(new THREE.DodecahedronGeometry(.9),'rock',x+(R()-.5)*w*.8,h,z+(R()-.5)*d*.8);s.scale.y=.5}return}
 const city=id=='city'||id=='futuristic';
 cube(w,h,d,city&&t=='hangar'?'glass':m,x,h/2,z,city&&t=='hangar'?4:t=='crate'?1.3:3);
 if(t=='crate')for(const y of[.05,h-.05])cube(w+.04,.1,d+.04,'dirt',x,y,z);
 if(t!='hangar')return;
 if(city){cube(w+.3,.4,d+.3,'concrete',x,h+.2,z);cube(2,1,2,'metal',x+w/4,h+.9,z);return}
 const side=z<0?1:-1,f=z+side*(d/2+.03);
 cube(1.4,2.4,.05,'dirt',x,1.2,f);for(const k of[-1,1])cube(1.4,1.1,.05,'glass',x+k*w*.3,2,f,2);
 const roof=cyl(0,.75,2,top,x,h+1,z,4);roof.rotation.y=Math.PI/4;roof.scale.set(w,1,d)}
function scenery(id){
 const ring=(n,r,fn)=>{for(let i=0;i<n;i++){const a=i/n*6.283+R()*.2;fn(Math.cos(a)*(r+R()*14),Math.sin(a)*(r+R()*14),i)}};
 if(id=='city')ring(34,66,(x,z)=>{const h=12+R()*34;cube(7+R()*5,h,7+R()*5,'glass',x,h/2,z,4)});
 else if(id=='desert')ring(16,80,(x,z)=>{const h=8+R()*14;cyl(5+R()*4,10+R()*5,h,'red',x,h/2,z,7)});
 else if(id=='snow'||id=='futuristic'){ring(14,100,(x,z)=>{const h=24+R()*24;cyl(0,24,h,'rock',x,h/2,z,7);cyl(0,9.2,h*.38,'snow',x,h*.82,z,7)});ring(30,58,(x,z)=>id=='snow'?tree(x,z,id,7):(cube(3,14,3,'concrete',x,7,z),cube(3.2,.5,3.2,'glow',x,11,z)))}
 else if(id=='port'){for(const z of[-30,35]){cube(16,5,44,'metal',68,1.5,z);cube(10,7,9,'snow',68,7,z+14);cyl(1.5,1.5,6,'red',68,13,z+14)}
  for(const z of[-44,4,48]){for(const k of[-4,4])cube(1,22,1,'sand',50,11,z+k);cube(26,1.2,1.5,'sand',58,22,z);cube(.2,9,.2,'metal',68,17,z)}
  ring(26,62,(x,z,i)=>{if(x<20)cube(12,3+(i%3)*3,5,['red','blue','green'][i%3],x,1.5+(i%3)*1.5,z)})}
 else ring(70,56,(x,z)=>tree(x,z,id,6+R()*4));
 if(id=='futuristic'){cyl(0,5,3,'snow',0,17,-62).rotation.x=1;cube(1,16,1,'metal',0,8,-62)}
 if(id=='desert'){for(let i=0;i<60;i++)add(new THREE.DodecahedronGeometry(.25),'rock',R()*90-45,.05,R()*90-45)}
 if(['grass','snow'].includes(info.ground))for(let i=0;i<350;i++)cyl(0,.12,.35,id=='snow'?'snow':'leaf',R()*92-46,.17,R()*92-46,4)}
function load(S,m){info=m;last='';if(group){S.remove(group);group.traverse(o=>o.geometry&&o.geometry.dispose())}group=new THREE.Group();S.add(group);water=[];
 const id=m.mapId,sea=id=='island'||id=='port';
 cube(96,1,96,m.ground,0,-.51,0,4);
 const base=cube(400,.2,400,sea?'water':m.ground,0,-.8,0,8);if(sea){base.material=waterMat();water.push(base)}
 m.patches.forEach((p,i)=>{const bridge=p.m=='wood',o=cube(p.w,.04,p.d,p.m,p.x,.02+i*.012,p.z,p.m=='road'?8:3);if(p.m=='water'){o.material=waterMat();water.push(o)}if(bridge)for(const k of[-1,1])cube(.15,.3,p.d,'wood',p.x+k*p.w/2,.15,p.z)});
 water.forEach(o=>o.onBeforeRender=()=>wu.t.value=performance.now()/1000%600);m.map.forEach(b=>solid(b,id));scenery(id)}
// time of day and weather come from the server; the player's rain/night setting still wins
function env(s,S,light,rain){if(!info)return; const e=s.env;if(!e)return;const w=s.wx==1?'rain':e.weather,time=s.wx==2?'night':e.time,key=w+time;
 rain.visible=['rain','storm','snow','dust'].includes(w);rain.material.color.set(w=='snow'?0xffffff:w=='dust'?0xc99b5f:0xbfd4ff);rain.material.size=w=='snow'?.08:.04;
 if(key==last)return;last=key;
 const c=new THREE.Color({dawn:0xe9b9a2,day:0x8fc4ee,sunset:0xdd8a5c,night:0x0d1530}[time]);if(w!='clear')c.lerp(new THREE.Color(w=='dust'?0xb98d55:time=='night'?0x20262c:0x9aa3aa),.65);
 S.background=c;wu.sky.value.copy(c);S.fog=new THREE.Fog(c,w=='fog'?8:45,w=='fog'?60:w=='clear'?220:150);
 light[0].intensity=time=='night'?.45:.8;light[1].intensity=time=='night'?.15:w=='clear'?.8:.35;light[1].color.set(time=='day'?0xfff0d8:0xffbf88)}
return{load,env}})();
