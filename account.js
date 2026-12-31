(async()=>{
const cfg={apiKey:"AIzaSyBGsLBBsejNjLwBpg9CFugRf3GkyKfZgxg",authDomain:"warstrike-legends.firebaseapp.com",projectId:"warstrike-legends",storageBucket:"warstrike-legends.firebasestorage.app",messagingSenderId:"110064173749",appId:"1:110064173749:web:daac1defdf8ba12f85b4fc"};
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const make=(tag,text,click)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(click)e.onclick=click;return e};
const host=document.getElementById('lf'),box=make('div');box.style.cssText='pointer-events:auto;max-height:30vh;overflow:auto';host.appendChild(box);
try{await load('app');await load('auth');await load('firestore')}catch(e){box.textContent='Accounts unavailable (no connection).';return}
firebase.initializeApp(cfg);const auth=firebase.auth(),db=firebase.firestore(),FV=firebase.firestore.FieldValue;
let me,ref,data,requests=[],friends=[],stop=[];
const fail=e=>alert('Account problem: '+(e.code||e.message));
const user=id=>db.collection('users').doc(id),inbox=(to,from)=>user(to).collection('requests').doc(from);
async function refresh(){friends=(await Promise.all((data.friends||[]).map(id=>user(id).get()))).filter(d=>d.exists).map(d=>({id:d.id,...d.data()}));draw()}
function draw(){box.textContent='';
 if(!me){box.append(make('button','Sign in with Google',()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(fail)));return}
 const s=data.stats||{};
 box.append(make('div',`${data.name} · ${s.matches||0} matches · ${s.wins||0} wins · ${s.kills||0} kills`),make('button','Add friend',add),make('button','Sign out',()=>auth.signOut()));
 requests.forEach(r=>{const row=make('div',r.name+' wants to be friends ');row.append(make('button','Accept',()=>answer(r,true)),make('button','Reject',()=>answer(r,false)));box.append(row)});
 friends.forEach(f=>{const on=Date.now()-(f.seen||0)<120000,row=make('div'),img=make('img');img.src=f.photo||'';img.width=img.height=24;img.referrerPolicy='no-referrer';
  row.append(img,` ${f.name} · ${on?'Online':'Offline'} `,make('button','Invite',()=>{document.getElementById('fuid').value=f.pid;document.getElementById('inv').click()}));box.append(row)})}
async function add(){const pid=(prompt('Friend’s 12-digit UID')||'').trim();if(!pid||pid==data.pid)return;
 try{const q=await db.collection('users').where('pid','==',pid).limit(1).get();if(q.empty)return alert('No player with that UID. They must sign in once first.');
  await inbox(q.docs[0].id,me.uid).set({type:'request',name:data.name});alert('Friend request sent.')}catch(e){fail(e)}}
async function answer(r,yes){try{if(yes){await ref.update({friends:FV.arrayUnion(r.id)});await inbox(r.id,me.uid).set({type:'accepted',name:data.name})}await inbox(me.uid,r.id).delete()}catch(e){fail(e)}}
auth.onAuthStateChanged(async u=>{stop.forEach(f=>f());stop=[];me=u;requests=[];friends=[];if(!u)return draw();
 try{ref=user(u.uid);const snap=await ref.get();
  if(!snap.exists)await ref.set({pid:localStorage.wsUid,name:(localStorage.wsName||u.displayName||'Player').slice(0,16),photo:u.photoURL||'',seen:Date.now(),friends:[],stats:{}});
  data=(await ref.get()).data();
  if(localStorage.wsUid!=data.pid){localStorage.wsUid=data.pid;localStorage.wsName=data.name;return location.reload()}
  const beat=()=>ref.update({seen:Date.now(),name:localStorage.wsName||data.name}).catch(()=>{});beat();const t=setInterval(beat,60000);
  stop.push(()=>clearInterval(t),ref.onSnapshot(d=>{data=d.data();refresh().catch(fail)},fail),
   ref.collection('requests').onSnapshot(q=>{requests=[];q.forEach(d=>{if(d.data().type=='accepted'){ref.update({friends:FV.arrayUnion(d.id)}).then(()=>d.ref.delete()).catch(fail)}else requests.push({id:d.id,...d.data()})});draw()},fail))}catch(e){fail(e)}});
const results=Lobby.results;
Lobby.results=(m,uid)=>{results(m,uid);const r=m.rows.find(x=>x.id==uid);if(!me||!r)return;const won=m.mode=='br'?m.winner==uid:r.team==m.team;
 ref.update({'stats.matches':FV.increment(1),'stats.wins':FV.increment(won?1:0),'stats.kills':FV.increment(r.k),'stats.deaths':FV.increment(r.d)}).catch(()=>{})};
draw()})();
