// Runs the real referee logic (functions/referee.js + functions/economy.js) against the fake database,
// the same way functions/index.js does on Firebase.
(function(){
  const R=window.REF,E=window.ECO,db=window.__fakeDb;window.__refLog=[];
  const txn=async(path,fn)=>{const cur=(await db.ref(path).get()).val();const next=fn(cur);await db.ref(path).set(next);return next;};
  db.ref('hits').on('child_added',async s=>{const hit=s.val();await s.ref.remove();if(!hit)return;
    const shooter=(await db.ref('players/'+hit.s).get()).val(),victim=(await db.ref('players/'+hit.v).get()).val();
    const fs=(await db.ref('saves/'+hit.s+'/fleet').get()).val(),fv=(await db.ref('saves/'+hit.v+'/fleet').get()).val();if(fs&&fs===fv&&!(shooter&&victim&&shooter.du===hit.v&&victim.du===hit.s)){window.__refLog.push(['hit',false,'same fleet']);return;}
    const v=R.judgeHit(hit,shooter,victim,Date.now());window.__refLog.push(['hit',v.ok,v.reason||'']);
    if(!v.ok)return;await txn('ref/lives/'+hit.v,life=>R.addHit(life,hit));});
  db.ref('deaths').on('child_added',async s=>{const d=s.val();await s.ref.remove();if(!d)return;
    const life=(await db.ref('ref/lives/'+d.v).get()).val();await db.ref('ref/lives/'+d.v).remove();
    const vp=(await db.ref('players/'+d.v).get()).val()||{};const v=R.judgeDeath(d,life,Date.now());const kp=v?(await db.ref('players/'+v.killer).get()).val()||{}:{};
    const duel=!!v&&vp.du===v.killer&&kp.du===d.v;if(!duel)await txn('saves/'+d.v,sv=>E.applyDeath(sv));
    window.__refLog.push(['death',!!v,duel?'duel':'']);if(!v)return;
    if(duel){await txn('saves/'+v.killer,sv=>E.applyDuelWin(sv));await db.ref('rewards/'+v.killer).push({g:E.DUEL.g,n:vp.n||'x',t:Date.now(),d:1});return;}
    const name=(await db.ref('players/'+d.v+'/n').get()).val()||'a captain';
    await txn('saves/'+v.killer,sv=>E.applyPvpKill(sv));
    await db.ref('rewards/'+v.killer).push({g:E.PVP.g,n:name,t:Date.now()});});
  // process every waiting request, one at a time, like the real referee does (one call per request)
  let busy=false,again=false;
  async function drain(){if(busy){again=true;return;}busy=true;
    try{do{again=false;const all=(await db.ref('requests').get()).val()||{};
      for(const uid of Object.keys(all))for(const rid of Object.keys(all[uid]||{}).sort()){
        const req=all[uid][rid];await db.ref('requests/'+uid+'/'+rid).remove();
        // drawings: same steps as functions/index.js checkFirst, with a stand-in for the AI
        const dw=typeof req.dw==='string'&&/^[0-9a-f]{64}$/.test(req.dw)?req.dw:null;
        if(dw&&(req.k==='check'||(req.k==='look'&&String(req.lk||'')[6]==='z'))){const cur=E.norm((await db.ref('saves/'+uid).get()).val());
          if(!(cur.dok&&cur.dok[dw])){let v;const bad=(await db.ref('ref/baddw/'+dw).get()).val();const ru=E.drawRules(dw);
            v=bad?{ok:false,why:'this drawing has been removed before'}:!ru.ok?ru:(window.__rude||[]).includes(dw)?{ok:false,why:'rude shape'}:{ok:true,why:'fine'};
            window.__refLog.push(['check',v.ok,v.why]);await new Promise(r=>setTimeout(r,800));
            await txn('saves/'+uid,sv=>E.applyCheck(sv,dw,v.ok,v.why,Date.now()));}}
        if(req.k==='fleet'){let msg;const save=E.norm((await db.ref('saves/'+uid).get()).val());const pl=(await db.ref('players/'+uid).get()).val();const nm=(pl&&pl.n)||'Captain';
          if(!uid.startsWith('google_'))msg={ok:false,why:'sign in with Google to join a fleet'};
          else if(req.op==='create'){const f=E.fleetForm(req),pre=E.fleetPay(save);
            if(!f.ok)msg=f;else if(!pre.ok)msg=pre;else if((window.__rude||[]).includes(f.n))msg={ok:false,why:'that name is not allowed (rude word)'};
            else if((await db.ref('fleettags/'+f.tag).get()).val())msg={ok:false,why:'the tag '+f.tag+' is taken'};
            else{const fid=db.ref('fleets').push().key;await db.ref('fleettags/'+f.tag).set(fid);pre.save.fleet=fid;await db.ref('saves/'+uid).set(Object.assign((await db.ref('saves/'+uid).get()).val()||{},pre.save));
              await db.ref('fleets/'+fid).set({n:f.n,tag:f.tag,col:f.col,em:f.em,own:uid,m:{[uid]:nm},at:Date.now()});msg={ok:true,why:'fleet founded'};}}
          else if(req.op==='join'){const f=(await db.ref('fleets/'+req.fid).get()).val();if(save.fleet)msg={ok:false,why:'leave your fleet first'};else if(!f)msg={ok:false,why:'that fleet no longer exists'};
            else{await db.ref('fleets/'+req.fid+'/m/'+uid).set(nm);await db.ref('saves/'+uid+'/fleet').set(req.fid);msg={ok:true,why:'joined '+f.n};}}
          else if(req.op==='leave'){if(save.fleet){await db.ref('fleets/'+save.fleet+'/m/'+uid).remove();await db.ref('saves/'+uid+'/fleet').remove();}msg={ok:true,why:'left the fleet'};}
          else msg={ok:false,why:'unknown'};
          window.__refLog.push(['fleet',req.op,msg.ok,msg.why]);
          await txn('saves/'+uid,sv=>{const o=E.norm(sv);o.fmsg={ok:msg.ok,why:msg.why,t:Date.now()};o.last=sv&&typeof sv.last==='string'&&sv.last>rid?sv.last:rid;return o;});continue;}
        if(req.k==='check'){await txn('saves/'+uid,sv=>{const o=E.norm(sv);o.last=sv&&typeof sv.last==='string'&&sv.last>rid?sv.last:rid;return o;});continue;}
        const player0=(await db.ref('players/'+uid).get()).val();let verdict;
        // (tests that move the clock: the ship's last report moves with it)
        const player=player0&&window.__refShift&&typeof player0.t==='number'?{...player0,t:player0.t+window.__refShift}:player0;
        if(req.k==='kill'&&req.e==='shark'){const sh=(await db.ref('shark/'+req.id).get()).val();if(!sh||sh.hp>0||!sh.hits||(sh.hits[uid]|0)<3||!E.sharkRises(Number(req.id))){window.__refLog.push(['req','kill','shark',false,'shark not earned']);await txn('saves/'+uid,sv=>{const o=E.norm(sv);o.last=sv&&sv.last>rid?sv.last:rid;return o;});continue;}}
        if(req.k==='kill'&&req.e==='seam'){const sm=(await db.ref('seam/'+req.id).get()).val();if(!sm||sm.hp>0||!sm.hits||(sm.hits[uid]|0)<3||!(window.__seamForce||E.seamKind(Number(req.id)))){window.__refLog.push(['req','kill','seam',false,'monster not earned']);await txn('saves/'+uid,sv=>{const o=E.norm(sv);o.last=sv&&sv.last>rid?sv.last:rid;return o;});continue;}}
        if(req.k==='kill'&&req.e==='kraken'){const kr=(await db.ref('kraken/'+req.id).get()).val();if(!kr||kr.hp>0||!kr.hits||(kr.hits[uid]|0)<3){window.__refLog.push(['req','kill','kraken',false,'kraken not earned']);await txn('saves/'+uid,sv=>{const o=E.norm(sv);o.last=sv&&sv.last>rid?sv.last:rid;return o;});continue;}}
        let opts=null,port=-1,myF=null;if(req.k==='kill'&&player){port=E.portNear(player.x,player.z);myF=(await db.ref('saves/'+uid+'/fleet').get()).val();
          if(port>=0&&myF){const wk=E.weekOf(Date.now());const hb=(await db.ref('board/p'+(wk-1)+'/'+port).get()).val()||{};const top=Object.entries(hb).sort((a,b)=>b[1].s-a[1].s)[0];if(top&&top[0]===myF)opts={goldMul:E.PORT_BONUS};}}
        // Fort Wars (as functions/index.js): last week's top fleet holds the fort; fleet points this week
        const fnow=Date.now()+(window.__refShift||0),fwk=E.weekOf(fnow);let fHold=null;
        if((req.k==='kill'||req.k==='fort')&&E.fortOpen&&E.fortOpen(fnow)){if(!myF)myF=(await db.ref('saves/'+uid+'/fleet').get()).val();const hb=(await db.ref('board/fw'+(fwk-1)).get()).val()||{};const top=Object.entries(hb).sort((a,b)=>b[1].s-a[1].s)[0];fHold=top?top[0]:null;
          if(myF&&fHold===myF)opts=req.k==='kill'?{goldMul:E.FORT.bonus}:{...(opts||{}),fortHolder:true};}
        if(req.k==='buy'&&typeof req.tok==='string'&&req.tok.startsWith('test-')){const used=(await db.ref('ref/buytok/'+req.tok.replace(/[^A-Za-z0-9]/g,'')).get()).val();if(!used)opts={bought:{id:req.id}};}
        await txn('saves/'+uid,sv=>{verdict=E.processRequest(sv,req,player,Date.now()+(window.__refShift||0),opts);const out=verdict.save;
          out.last=sv&&typeof sv.last==='string'&&sv.last>rid?sv.last:rid;return out;});
        window.__refLog.push(['req',req.k,req.e||req.id||'',verdict.ok,verdict.reason||'']);
        if(verdict.ok&&req.k==='buy')await db.ref('ref/buytok/'+req.tok.replace(/[^A-Za-z0-9]/g,'')).set(uid);
        if(verdict.ok&&req.k==='kill'&&myF&&port>=0&&E.PORT_PTS[req.e]){const f=(await db.ref('fleets/'+myF).get()).val();if(f)await txn('board/p'+E.weekOf(Date.now())+'/'+port+'/'+myF,r=>({n:f.n,tag:f.tag,s:((r&&r.s)|0)+E.PORT_PTS[req.e]}));}
        const fpts=verdict.ok&&E.fortOpen&&E.fortOpen(fnow)?(req.k==='fort'?verdict.fp|0:req.k==='kill'&&E.fortIn(player,30)&&['sloop','galleon','boss','fireship','merchant'].includes(req.e)?E.FORT.pts.sink:0):0;
        if(fpts&&myF){const f=(await db.ref('fleets/'+myF).get()).val();if(f)await txn('board/fw'+fwk+'/'+myF,r=>({n:f.n,tag:f.tag,s:((r&&r.s)|0)+fpts}));}
        if(verdict.ok&&req.k==='kill'){const wk=E.weekOf(Date.now());await txn('board/w'+wk+'/'+uid,r=>{const o=r||{s:0,g:0,c:0};o.n=(player&&player.n)||o.n||'Captain';o.s++;o.g+=E.KILL[req.e].g;return o;});
          if(uid.startsWith('google_')){const sv=(await db.ref('saves/'+uid).get()).val();await db.ref('board/all/'+uid).set({n:(player&&player.n)||'Captain',xp:sv.xp|0,s:sv.sunk|0});}}}
    }while(again);}finally{busy=false;}}
  db.ref('requests').on('value',()=>{drain();});
  db.ref('reports').on('child_added',async s=>{const all=s.val()||{};const uid=s.key;await s.ref.remove();
    for(const rid in all){const rep=all[rid];const dw=rep.dw;await db.ref('ref/reports/'+dw+'/'+uid).set(Date.now());
      const count=Object.keys((await db.ref('ref/reports/'+dw).get()).val()||{}).length;
      const rude=count>=3||(window.__rudeOnReport||[]).includes(dw);window.__refLog.push(['report',rep.tg,count,rude]);
      if(!rude)continue;await db.ref('ref/baddw/'+dw).set({at:Date.now()});await txn('saves/'+rep.tg,sv=>sv?E.removeDrawing(sv,dw):sv);}});
})();
