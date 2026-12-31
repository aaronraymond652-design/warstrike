// Seven arenas in the existing box format {x,z,w,h,d,t}; m = material, ground = flat visual patches
const box=(x,z,w,h,d,t,m)=>({x,z,w,h,d,t,m});
const walls=m=>[box(0,-48,96,2.5,1,'wall',m),box(0,48,96,2.5,1,'wall',m),box(-48,0,1,2.5,96,'wall',m),box(48,0,1,2.5,96,'wall',m)];
const flat=(x,z,w,d,m)=>({x,z,w,d,m});
// list half the props; each is mirrored through the centre so neither team gets an advantage
const mirror=a=>a.flatMap(([x,z,w,h,d,t,m])=>[box(x,z,w,h,d,t,m),box(-x,-z,w,h,d,t,m)]);
function make(name,ground,weather,edge,props,patches){return{name,ground,weather,boxes:[...walls(edge),...mirror(props)],patches}}
const H='hangar',C='crate',W='wall';
const house=(x,z,m)=>[x,z,8,4,6,H,m],crate=(x,z,m)=>[x,z,1.3,1.1,1.3,C,m],rock=(x,z,w,h,d)=>[x,z,w,h,d,W,'rock'],tree=(x,z)=>[x,z,1,6,1,W,'wood'];
module.exports={
 island:make('Island','grass',['clear','cloudy','rain','fog'],'rock',
  [house(-28,-26,'wood'),house(18,-28,'brick'),house(-30,6,'concrete'),rock(10,-12,5,3,4),tree(-14,-20),tree(-10,-24),tree(34,-14),tree(25,8),crate(-4,-8,'wood'),crate(12,22,'wood'),[-36,30,3,9,3,W,'brick']],
  [flat(0,0,96,8,'water'),flat(-18,0,5,8,'wood'),flat(18,0,5,8,'wood'),flat(0,-18,80,4,'road')]),
 city:make('City','concrete',['clear','cloudy','rain','fog'],'brick',
  [[-28,-24,14,14,12,H,'concrete'],[-9,-24,8,10,12,H,'brick'],[16,-22,10,16,14,H,'metal'],[33,-10,8,8,10,H,'concrete'],[-30,0,10,6,8,H,'brick'],crate(-2,-10,'metal'),crate(6,-6,'metal'),crate(-16,-8,'wood'),[9,-14,4,1.6,2,W,'metal']],
  [flat(0,0,10,96,'road'),flat(0,-34,96,6,'road'),flat(0,34,96,6,'road')]),
 desert:make('Desert','sand',['clear','cloudy','dust','fog'],'rock',
  [house(-22,-22,'concrete'),house(24,-10,'concrete'),rock(-36,-6,7,6,9),rock(4,-24,10,4,4),rock(16,14,4,2.5,8),[-8,-6,3,11,3,W,'metal'],crate(-18,2,'wood'),crate(32,-28,'metal')],
  [flat(-4,0,7,96,'road'),flat(0,16,96,5,'dirt')]),
 snow:make('Snow','snow',['clear','cloudy','snow','fog','storm'],'rock',
  [house(-26,-24,'wood'),house(2,-22,'concrete'),house(28,-6,'wood'),rock(-34,8,6,5,6),tree(-14,-10),tree(-18,-30),tree(18,-28),tree(14,-6),tree(38,-26),crate(-6,-6,'wood'),crate(20,18,'metal')],
  [flat(0,0,22,16,'ice'),flat(-18,0,6,96,'road')]),
 jungle:make('Jungle','grass',['clear','cloudy','rain','fog','storm'],'rock',
  [house(-24,-18,'wood'),house(20,-26,'wood'),rock(-6,-14,5,2,3),tree(-34,-30),tree(-12,-28),tree(2,-30),tree(10,-18),tree(34,-12),tree(-38,-8),tree(-16,6),tree(30,6),tree(8,-6),[-35,18,3,9,3,W,'wood'],crate(12,12,'wood')],
  [flat(0,0,96,7,'water'),flat(-4,0,5,7,'wood'),flat(22,0,5,7,'wood'),flat(0,-10,70,3,'dirt')]),
 port:make('Port','concrete',['clear','cloudy','rain','fog','storm'],'metal',
  [[-28,-22,3,3,12,W,'metal'],[-20,-22,3,6,12,W,'metal'],[-6,-16,12,3,3,W,'metal'],[14,-24,3,3,12,W,'metal'],[22,-16,3,6,12,W,'metal'],[-30,4,12,6,10,H,'brick'],[34,-2,3,12,3,W,'metal'],crate(-12,-6,'wood'),crate(5,-8,'wood'),crate(12,-4,'metal')],
  [flat(0,0,96,9,'road'),flat(43,0,9,96,'water')]),
 futuristic:make('Futuristic','metal',['clear','cloudy','fog','rain'],'metal',
  [[-26,-24,12,7,10,H,'metal'],[22,-24,12,7,10,H,'concrete'],[-6,-9,3,4,3,W,'glow'],[30,4,5,10,5,W,'metal'],[0,-26,14,1.1,2,W,'concrete'],[-20,-4,2,1.6,10,W,'metal'],crate(12,-10,'metal'),crate(-34,14,'metal')],
  [flat(0,0,24,24,'concrete'),flat(0,0,6,96,'road')])
};
