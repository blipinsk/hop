'use strict';
// Adres: #<aplikacja>/<parametry>. Część po # nie trafia na serwer.
// Nowa aplikacja = nowy wpis na tej liście, z własną walidacją. Nigdy scheme prosto z URL-a.
const APPS={
  gmail:{ // #gmail/<id wątku szesnastkowo>/<skrzynka>
    name:'Gmail',re:/^([0-9a-f]{12,16})\/([\w.+-]+@[\w.-]+)$/i,
    links:([,id,box])=>{const acc=encodeURIComponent(box);return{
      app:'googlegmail://conversation/?conversationID=thread-f:'+BigInt('0x'+id)+'&account='+acc,
      web:'https://mail.google.com/mail/?authuser='+acc+'#all/'+id}}
  }
};
const $=i=>document.getElementById(i);
function go(){
  let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
  const i=h.indexOf('/'),key=h.slice(0,i),t=i>0&&Object.hasOwn(APPS,key)?APPS[key]:null,m=t&&t.re.exec(h.slice(i+1));
  $('app').hidden=$('web').hidden=!m;$('err').hidden=!!m;
  if(!m)return;
  const l=t.links(m);
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  $('app').textContent='Otwórz w aplikacji '+t.name;$('app').href=l.app;$('web').href=l.web;
  location.replace(ios?l.app:l.web);
}
addEventListener('hashchange',go);go();
