// RingRing server: keeps track of friends and relays calls between them.
const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const FILE=process.env.DATA||'users.json';
let DB={users:{}};try{DB=JSON.parse(fs.readFileSync(FILE))}catch{}
const save=()=>{try{fs.writeFileSync(FILE,JSON.stringify(DB))}catch{}};
const srv=http.createServer((q,r)=>r.end('RingRing server is running'));
const wss=new WebSocketServer({server:srv});
const on=new Map();
const send=(ws,o)=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
const has=(a,b)=>!!(DB.users[a]&&DB.users[a].friends.includes(b));
const friendsOf=n=>DB.users[n].friends.filter(f=>has(f,n));
function update(n){const w=on.get(n);if(!w||!DB.users[n])return;
  send(w,{t:'roster',
    friends:DB.users[n].friends.map(f=>({name:f,mutual:has(f,n),online:on.has(f)})),
    requests:Object.keys(DB.users).filter(u=>has(u,n)&&!has(n,u))})}
wss.on('connection',ws=>{let me=null;
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
    if(m.t==='login'){
      const n=String(m.name||'').trim();
      if(!/^[\w.-]{2,20}$/.test(n))return send(ws,{t:'err',msg:'Name must be 2-20 letters or numbers'});
      if(!m.token||String(m.token).length<16)return send(ws,{t:'err',msg:'Bad token'});
      const u=DB.users[n];
      if(u&&u.token!==m.token)return send(ws,{t:'err',msg:'That name is already taken by someone else'});
      if(!u){DB.users[n]={token:m.token,friends:[]};save()}
      if(on.has(n)&&on.get(n)!==ws)on.get(n).close();
      me=n;on.set(n,ws);send(ws,{t:'ok',name:n});update(n);friendsOf(n).forEach(update);return}
    if(!me)return;const U=DB.users[me];
    if(m.t==='addFriend'){const f=String(m.name||'').trim();
      if(f===me)return send(ws,{t:'err',msg:"You can't add yourself"});
      if(!DB.users[f])return send(ws,{t:'err',msg:'Nobody is called '+f});
      if(!U.friends.includes(f)){U.friends.push(f);save()}update(me);update(f);return}
    if(m.t==='removeFriend'){U.friends=U.friends.filter(x=>x!==m.name);save();update(me);update(m.name);return}
    if(['call','choice','signal','hangup'].includes(m.t)){
      const to=m.to;
      if(!to||!DB.users[to]||!(has(me,to)&&has(to,me)))return send(ws,{t:'err',msg:'You can only call friends who added you back'});
      const w=on.get(to);
      if(!w){if(m.t==='call')send(ws,{t:'err',msg:to+' is offline',offline:true});return}
      send(w,{...m,from:me,to:undefined})}});
  ws.on('close',()=>{if(me&&on.get(me)===ws){on.delete(me);friendsOf(me).forEach(update)}})});
const port=process.env.PORT||8080;
srv.listen(port,()=>console.log('RingRing server on port '+port));
