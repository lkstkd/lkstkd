/* 실행 화면 → 로그인 연결, 로그인 마크 6, 화면 이동 모션(위험물어봐 방식), 스크롤 기억 */
(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var EASE='cubic-bezier(.2,.7,.2,1)';
var launch=document.getElementById('tkd-launch');
var t0=performance.now(),MIN=reduce?0:1650,done=false,wasInApp=false;
var themeMeta=document.querySelector('meta[name=theme-color]');

window.tkdSetThemeMeta=function(d){setTheme(d)};function setTheme(dark){if(themeMeta)themeMeta.setAttribute('content',dark?'#101113':'#ffffff');}
function logoRect(img){
 // .login-logo 는 정사각형 상자에 object-fit:contain 으로 그려짐 → 실제 마크 영역 계산
 var r=img.getBoundingClientRect(),ar=392/448;
 var w=r.width,h=w*ar;if(h>r.height){h=r.height;w=h/ar;}
 return {left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h};
}
function finishLaunch(){
 if(done||!launch)return;done=true;
 var img=document.querySelector('#authroot .login-logo');
 var box=launch.querySelector('.tl-logo');
 if(img&&!reduce){
  // 로그인으로: 마크가 로그인 자리로 올라가고 나머지는 아래에서 올라옴
  var a=box.getBoundingClientRect(),b=logoRect(img);
  var s=b.width/a.width,dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
  img.style.visibility='hidden';
  var panel=document.querySelector('#authroot .authpanel');
  if(panel)panel.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:420,delay:220,easing:EASE,fill:'backwards'});
  var bgs=document.getElementById('authroot');
  if(bgs)bgs.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'});
  var bc=document.documentElement.classList.contains('tkd-boot-dark')?'16,17,19':'255,255,255';
  launch.animate([{backgroundColor:'rgba('+bc+',1)'},{backgroundColor:'rgba('+bc+',0)'}],{duration:420,easing:'ease-out',fill:'forwards'});
  var mv=box.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+')'}],{duration:640,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  mv.onfinish=function(){img.style.visibility='';launch.remove();};
 }else{
  // 이미 로그인됨(또는 움직임 줄이기): 마크를 살며시 걷고 앱을 보여줌
  var f=launch.animate([{opacity:1},{opacity:0}],{duration:reduce?1:340,easing:'ease-out',fill:'forwards'});
  box.animate([{transform:'none'},{transform:'scale(.94)'}],{duration:340,easing:'ease-out',fill:'forwards'});
  f.onfinish=function(){launch.remove();};
 }
}
function tryFinish(){
 if(done)return;
 var ready=document.querySelector('#authroot .login-logo')||(!document.body.classList.contains('tkd-auth-pending')&&true);
 var authText=(document.getElementById('authroot')||{}).innerHTML;
 if(!ready&&!authText)return;
 if(!reduce&&!window.__tlGoAt){setTimeout(tryFinish,60);return;}var wait=MIN-(performance.now()-(window.__tlGoAt||t0));
 if(wait>0){setTimeout(tryFinish,wait);return;}
 finishLaunch();
}
if(launch){
 new MutationObserver(tryFinish).observe(document.getElementById('authroot'),{childList:true});
 new MutationObserver(tryFinish).observe(document.body,{attributes:true,attributeFilter:['class']});
 setTimeout(function(){if(!done)finishLaunch();},7000); // 안전장치
 tryFinish();
}

/* 로그인 마크 6: 앱을 쓰다가 로그아웃해 로그인 화면이 열릴 때만 (지나침 없이) */
function playMark6(img){
 if(reduce||!img)return;
 var r=logoRect(img),wrap=document.createElement('div');
 wrap.className='tkd-mark6';wrap.setAttribute('aria-hidden','true');
 wrap.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
 wrap.innerHTML='<img src="./assets/mark/base.png" class="m6b" alt=""><span class="m6s"><img src="./assets/mark/navy.png" alt=""><img src="./assets/mark/red.png" alt=""><img src="./assets/mark/yellow.png" alt=""></span><img src="./assets/mark/ring.png" class="m6r" alt=""><img src="./assets/mark/fist.png" class="m6f" alt="">';
 img.style.visibility='hidden';document.body.appendChild(wrap);
 setTimeout(function(){img.style.visibility='';wrap.remove();},1700);
}
new MutationObserver(function(){
 var img=document.querySelector('#authroot .login-logo');
 if(img&&wasInApp&&done){wasInApp=false;setTheme(false);playMark6(img);}
 if(img)setTheme(false);
}).observe(document.getElementById('authroot'),{childList:true});

/* 화면 이동 모션 + 스크롤 기억 */
var lastPage=null,scrollMem={},fromPop=false;
var baseRender=window.render;
if(typeof baseRender==='function'){
 window.render=function(){
  var prev=lastPage;
  if(prev&&(typeof currentAccount!=='undefined'&&currentAccount))scrollMem[prev]=window.scrollY;
  var r=baseRender.apply(this,arguments);
  if((typeof currentAccount!=='undefined'&&currentAccount)){
   wasInApp=true;setTheme(document.body.classList.contains('tkd-dark'));
   var cur=page;
   if(prev!==cur){
    var v=document.getElementById('view');
    if(v&&!reduce&&prev!==null)v.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260,easing:EASE});
    var y=window.tkdFromPop?(scrollMem[cur]||0):0;
    requestAnimationFrame(function(){window.scrollTo(0,y);});
   }
   lastPage=cur;
  }
  return r;
 };
}
/* 화면 안의 탭: 제목·탭은 그대로, 아래 내용만 제자리에서 밝아짐 */
var TAB='.tkd-sheet-tab,.v9-chip,.tkd-role-tab,.seg button,[role=tab],.tabs button,.v9-mtabs button';
document.addEventListener('click',function(e){
 if(reduce)return;
 var t=e.target.closest&&e.target.closest(TAB);if(!t||!document.getElementById('view')||!document.getElementById('view').contains(t))return;
 var group=t.parentElement,sig=group&&group.className?'.'+String(group.className).trim().split(/\s+/).join('.'):null;
 setTimeout(function(){
  var g=sig?document.querySelector('#view '+sig):null;if(!g)return;
  var els=[];for(var n=g.nextElementSibling;n;n=n.nextElementSibling)els.push(n);
  if(!els.length&&g.parentElement)for(var m=g.parentElement.nextElementSibling;m;m=m.nextElementSibling)els.push(m);
  els.slice(0,4).forEach(function(el){el.animate([{opacity:.3},{opacity:1}],{duration:150,easing:'ease-out'});});
 },0);
},true);
})();
