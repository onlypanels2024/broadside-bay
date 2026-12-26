/* ================= the browser version's shop: Season Pass through Stripe's payment page =================
   WEB_SHOP: 'off', 'test' (only shows after opening /play/?shop=test; the server lets only the testers pay) or 'live' */
const WEB_SHOP='@SHOP@';
{try{const q=new URLSearchParams(location.search);if(q.get('shop')==='test')localStorage.setItem('bb-webshop','1');}catch(e){}}
function webShop(){if(WEB_SHOP==='live')return true;try{return WEB_SHOP==='test'&&localStorage.getItem('bb-webshop')==='1';}catch(e){return false;}}
let webBuying=false;
async function webBuy(id,say){if(webBuying)return;webBuying=true;say('Opening the payment page…');
  try{const t=await firebase.auth().currentUser.getIdToken();
    const r=await fetch('https://europe-west1-overboard-2104.cloudfunctions.net/webCheckout',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({data:{id}})}),j=await r.json();
    const u=j&&j.result&&j.result.url;if(!u||!/^https:\/\/checkout\.stripe\.com\//.test(u))throw new Error(j&&j.error&&j.error.message||'The payment page did not open. You have not been charged.');
    webGo(u);}
  catch(e){say(e&&e.message&&!/fetch|JSON|token/i.test(e.message)?e.message:'The payment page did not open. You have not been charged.');}
  finally{webBuying=false;}}
function webGo(u){location.href=u;}
// back from the payment page: keep the receipt number; the referee checks it with Stripe once you are at sea
(()=>{let p=null;try{p=new URLSearchParams(location.search).get('paid');}catch(e){}if(!p)return;
  try{history.replaceState(null,'',location.pathname);}catch(e){}
  const n=$('noadsnote');
  if(/^cs_[A-Za-z0-9_]{17,250}$/.test(p)){if(!shopPending().some(b=>b.tok===p))shopPendingSet(shopPending().concat([{id:'pass',tok:p,t:Date.now(),sent:0}]));n.textContent='Payment received, thank you! Go to sea and your Season Pass is waiting in the Shop.';n.hidden=false;}
  else if(p==='no'){n.textContent='Payment cancelled. You have not been charged.';n.hidden=false;}})();
// a paid pass waiting for the referee is handed over as soon as you are at sea (sent again at most once a minute)
setInterval(()=>{if(webShop()&&shopPending().length)shopSync();},3000);

