'use strict';
// Address: #<app>/<parameters>. The part after # is never sent to the server.
// New app = new entry in this list, with its own validation. Never a scheme taken from the URL.
const APPS={
  gmail:{ // #gmail/<thread id, hex>/<account>
    name:'Gmail',
    parts:[['Thread id',/^[0-9a-f]{12,16}$/i],['Account',/^[\w.+-]+@[\w.-]+$/]],
    links:([id,box])=>{const acc=encodeURIComponent(box);return{
      app:'googlegmail://conversation/?conversationID=thread-f:'+BigInt('0x'+id)+'&account='+acc,
      web:'https://mail.google.com/mail/?authuser='+acc+'#all/'+id}}
  }
};
const $=i=>document.getElementById(i);
// Version of the script that is really running: read from its own URL, stamped by the Pages build (UTC time and commit).
const ver=new URL(document.currentScript.src).searchParams.get('v');
$('ver').textContent='Version '+(ver||'dev');
// App links work only on iOS. Elsewhere the page goes straight to the web and never offers the app.
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let sent=false; // true once the app link was launched on iOS
// What the link contained, for the error view. The value comes from the URL, so it is shown only as
// short quoted text with unusual characters (spaces too) replaced: a link must not be able to put a message on this page.
const show=v=>'"'+v.slice(0,40).replace(/[^\w.@+-]/g,'?')+(v.length>40?'...':'')+'"';
function explain(key,vals,t){
  const rows=[['App',key,!!t]];
  if(t)t.parts.forEach(([n,re],i)=>rows.push([n,vals[i]||'',re.test(vals[i]||'')]));
  if(t&&vals.length>t.parts.length)rows.push(['Extra part',vals[t.parts.length],false]);
  const [n,v]=rows.find(([,v,ok])=>!v||!ok);
  $('why').textContent=n==='App'?(v?'This app is not supported.':'The link does not name an app.')
    :n==='Extra part'?'The link has an extra part at the end.':n+(v?' is not valid.':' is missing.');
  $('got').replaceChildren(...rows.map(([n,v,ok])=>{
    const li=document.createElement('li');
    li.textContent=n+': '+(!v?'missing':show(v)+(ok?', OK':n==='App'?', not supported':', not valid'));
    return li}));
}
function go(){
  let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){h=location.hash.slice(1)}
  const [key,...vals]=h.split('/'),t=Object.hasOwn(APPS,key)?APPS[key]:null;
  const m=t&&vals.length===t.parts.length&&t.parts.every(([,re],i)=>re.test(vals[i]))?vals:null;
  sent=false;
  $('app').hidden=!m||!ios;$('web').hidden=!m;$('err').hidden=!!m;
  if(!m)return explain(key,vals,t);
  const l=t.links(m);
  $('soon').textContent=ios?'Opening the app':'Opening '+t.name+' in the browser';
  if(ios){$('app').textContent='Open in the '+t.name+' app';$('app').href=l.app}
  $('web').href=l.web;
  sent=ios;
  location.replace(ios?l.app:l.web);
}
// Close this tab after leaving for the app. Hidden = the app took over; visible again = retry on return.
// WebKit allows close() only while the tab has a single history entry, otherwise this does nothing.
document.addEventListener('visibilitychange',()=>{if(sent)window.close()});
// Same browser rule as above. When close() is refused the page is still here a moment later, so say it.
$('close').onclick=()=>{window.close();setTimeout(()=>$('close').textContent='Please close this tab yourself',500)};
addEventListener('hashchange',go);go();
