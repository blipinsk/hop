'use strict';
// Address: #<app>/<parameters>. The part after # is never sent to the server.
// New app = new entry in this list, with its own validation. Never a scheme taken from the URL.
const APPS={
  gmail:{ // #gmail/<thread id, hex>/<account>
    name:'Gmail',re:/^([0-9a-f]{12,16})\/([\w.+-]+@[\w.-]+)$/i,
    links:([,id,box])=>{const acc=encodeURIComponent(box);return{
      app:'googlegmail://conversation/?conversationID=thread-f:'+BigInt('0x'+id)+'&account='+acc,
      web:'https://mail.google.com/mail/?authuser='+acc+'#all/'+id}}
  }
};
const $=i=>document.getElementById(i);
// Version of the script that is really running: read from its own URL, stamped by the Pages build (UTC time and commit).
const ver=new URL(document.currentScript.src).searchParams.get('v');
$('ver').textContent='Version '+(ver||'dev');
let sent=false; // true once the app link was launched on iOS
function go(){
  let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
  const i=h.indexOf('/'),key=h.slice(0,i),t=i>0&&Object.hasOwn(APPS,key)?APPS[key]:null,m=t&&t.re.exec(h.slice(i+1));
  $('app').hidden=$('web').hidden=!m;$('err').hidden=!!m;
  if(!m)return;
  const l=t.links(m);
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  $('app').textContent='Open in the '+t.name+' app';$('app').href=l.app;$('web').href=l.web;
  sent=ios;
  location.replace(ios?l.app:l.web);
}
// Close this tab after leaving for the app. Hidden = the app took over; visible again = retry on return.
// WebKit allows close() only while the tab has a single history entry, otherwise this does nothing.
document.addEventListener('visibilitychange',()=>{if(sent)window.close()});
addEventListener('hashchange',go);go();
