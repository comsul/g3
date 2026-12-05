// Paid units. Inert unless the public build wrote content/paywall-config.js (G3_PAYWALL_CONFIG):
// then the paid units are not part of the site, and are fetched from the Worker with the access
// token kept in this browser. Loaded after course.js and before the unit files.
(function(){
const cfg=globalThis.G3_PAYWALL_CONFIG;
const KEY="g3-license";
const P=G3.paywall={on:!!cfg,free:cfg?cfg.free:[],paid:cfg?cfg.paid:[],api:cfg?cfg.api:"",turnstile:cfg?cfg.turnstile:"",devices:cfg?cfg.devices:0,outline:cfg?cfg.outline||{}:{},unlocked:false,info:null,error:false,pushed:false,KEY,
  // a built paid unit whose content is not loaded in this browser
  locked:id=>P.on&&P.paid.includes(id)&&!G3.units.some(u=>u.id===id)};
if(!cfg)return;
let tok=null;try{tok=localStorage.getItem(KEY);}catch(e){}
if(!tok)return;
try{P.info=JSON.parse(decodeURIComponent(escape(atob(tok.split(".")[0].replace(/-/g,"+").replace(/_/g,"/")))));}catch(e){}
// Synchronous on purpose: the app builds its unit list as it starts, so the paid units must already be here.
const x=new XMLHttpRequest();x.open("GET",cfg.api+"/paid.js",false);x.setRequestHeader("Authorization","Bearer "+tok);
try{x.send();}catch(e){P.error=true;return;}
if(x.status===200){(0,eval)(x.responseText);P.unlocked=true;}
else if(x.status===401||x.status===403){try{localStorage.removeItem(KEY);}catch(e){}P.info=null;P.pushed=x.responseText==="pushed";}
else P.error=true;
})();
