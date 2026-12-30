/* 학부모 휴대폰 알림 (웹 푸시) — 발송은 시그널랩 서버의 태권도 알림 입구(/tkd)가 맡음
 - 학부모: [켜기] → 이 기기 구독 정보를 서버에 등록 (서버가 로그인 증표로 학부모·연결 자녀 확인)
 - 관장·사범: 공지 등록, 관원 한마디(성장 메모) 저장 때 서버에 알림 요청 → 바로 발송
   · 공지 → 연결된 학부모 전체 / 한마디 → 그 관원의 학부모만 */
(function(){
 'use strict';
 var PUBKEY=null,API='https://ip-172-26-0-233.tail0f60a0.ts.net:8443/tkd';try{API=localStorage.getItem('tkdPushApi')||API}catch(e){}
 async function idToken(){var u=firebase.auth().currentUser;if(!u)throw Error('로그인 상태를 확인해 주세요.');return u.getIdToken()}
 async function api(path,body){var r=await fetch(API+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});var j={};try{j=await r.json()}catch(e){}if(!r.ok)throw Error(j.message||('알림 서버 응답 '+r.status));return j}
 function fs(){return window.firebase&&firebase.apps&&firebase.apps.length?firebase.firestore():null}
 function roleNow(){try{return role}catch(e){return null}}
 function dbNow(){try{return db}catch(e){return null}}
 function uid(){try{return firebase.auth().currentUser&&firebase.auth().currentUser.uid}catch(e){return null}}
 function supported(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
 function isIOS(){return /iPhone|iPad|iPod/i.test(navigator.userAgent)}
 function installedApp(){return !!window.__tkdApp||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
 function b64ToU8(s){s=s.replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a}
 function pick(sub){var j=sub.toJSON();return {endpoint:j.endpoint,keys:{p256dh:j.keys.p256dh,auth:j.keys.auth}}}

 async function publicKey(){
  if(PUBKEY)return PUBKEY;
  var j=await api('/key');PUBKEY=j.key||null;
  return PUBKEY;
 }

 /* 이 기기의 알림 상태: on / off / blocked / unsupported / ios-install / not-ready */
 async function state(){
  if(!supported())return isIOS()&&!installedApp()?'ios-install':'unsupported';
  if(Notification.permission==='denied')return 'blocked';
  try{var reg=await navigator.serviceWorker.ready;var sub=await reg.pushManager.getSubscription();return sub&&localStorage.getItem('tkdPushOn')==='1'?'on':'off'}catch(e){return 'off'}
 }

 async function saveSub(sub,welcome){
  if(!uid())throw Error('로그인 상태를 확인해 주세요.');
  await api('/subscribe',{idToken:await idToken(),sub:pick(sub),welcome:!!welcome});
 }

 async function enable(){
  if(!supported()){if(isIOS()&&!installedApp())alert('아이폰은 홈 화면에 설치한 앱에서만 알림을 받을 수 있어요.\n사파리 공유 버튼 → 홈 화면에 추가 후, 설치한 앱에서 다시 눌러 주세요.');else alert('이 브라우저는 알림을 지원하지 않아요. 크롬이나 삼성 인터넷에서 열어 주세요.');return}
  var key=await publicKey().catch(function(){return null});
  if(!key){alert('알림 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');return}
  var perm=await Notification.requestPermission();
  if(perm!=='granted'){alert(perm==='denied'?'알림이 차단되어 있어요. 휴대폰 설정 → 앱(또는 브라우저) → 알림에서 허용해 주세요.':'알림 허용을 눌러야 받을 수 있어요.');refreshUI();return}
  try{
   var reg=await navigator.serviceWorker.ready;
   var sub=await reg.pushManager.getSubscription();
   if(sub&&localStorage.getItem('tkdPushKey')!==key){await sub.unsubscribe().catch(function(){});sub=null}
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(key)});
   await saveSub(sub,true);
   localStorage.setItem('tkdPushOn','1');localStorage.setItem('tkdPushKey',key);
   window.toast&&toast('이 휴대폰으로 도장 알림을 받습니다.');
  }catch(e){console.error(e);alert('알림 켜기에 실패했어요: '+(e.message||e))}
  refreshUI();
 }

 async function disable(){
  try{
   var reg=await navigator.serviceWorker.ready;var sub=await reg.pushManager.getSubscription();
   if(sub&&uid())await api('/unsubscribe',{idToken:await idToken(),endpoint:sub.endpoint}).catch(function(){});
   if(sub)await sub.unsubscribe();
  }catch(e){console.warn(e)}
  localStorage.removeItem('tkdPushOn');window.toast&&toast('이 휴대폰 알림을 껐습니다.');refreshUI();
 }

 /* 이미 켠 기기는 열 때마다 구독 정보를 다시 저장(바뀐 구독·지운 뒤 재설치 대비) */
 async function resync(){
  if(localStorage.getItem('tkdPushOn')!=='1'||!supported()||Notification.permission!=='granted')return;
  try{var reg=await navigator.serviceWorker.ready;var sub=await reg.pushManager.getSubscription();
   if(!sub){var key=await publicKey();if(!key)return;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(key)})}
   await saveSub(sub);}catch(e){console.warn('알림 구독 갱신 실패',e)}
 }

 /* 학부모 홈의 알림 카드: 종 아이콘 + 설명 + 켜기/끄기 스위치 */
 var BELL='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>';
 var TEXT={
  on:['휴대폰 알림','켜짐 · 공지와 한마디가 이 휴대폰으로 와요'],
  off:['휴대폰 알림','꺼짐 · 공지와 한마디를 바로 받아 보세요'],
  blocked:['알림이 차단되어 있어요','휴대폰 설정에서 이 앱의 알림을 허용해 주세요'],
  'ios-install':['홈 화면에 설치하면 알림을 받아요','사파리 공유 버튼 → 홈 화면에 추가'],
  busy:['알림 설정 중','잠시만 기다려 주세요']};
 window.tkdPushRow=function(){return '<div class="v11-row tkd-push-card v12-set-row" data-state="off"><span class="tkd-push-ico">'+BELL+'</span>'
  +'<span class="tkd-push-txt"><b data-push-label>휴대폰 알림</b><small data-push-sub>공지와 아이 한마디를 바로 받아요</small></span>'
  +'<button type="button" class="tkd-push-sw" role="switch" aria-checked="false" aria-label="휴대폰 알림" onclick="tkdPushToggle()"><i></i></button></div>'};
 function paint(st){
  document.querySelectorAll('.tkd-push-card').forEach(function(c){var t=TEXT[st]||TEXT.off;c.dataset.state=st;c.hidden=st==='unsupported';
   c.querySelector('[data-push-label]').textContent=t[0];c.querySelector('[data-push-sub]').textContent=t[1];
   var b=c.querySelector('.tkd-push-sw');b.setAttribute('aria-checked',st==='on'?'true':'false');b.disabled=st==='busy';
   b.setAttribute('aria-label',st==='on'?'휴대폰 알림 끄기':'휴대폰 알림 켜기')});
 }
 async function refreshUI(){if(!document.querySelector('.tkd-push-card'))return;paint(await state())}
 window.tkdPushRefresh=refreshUI;
 window.tkdPushToggle=async function(){
  var st=await state();
  if(st==='on'){if(confirm('이 휴대폰에서 도장 알림을 끌까요?')){paint('busy');disable()}return}
  if(st==='blocked'){alert('알림이 차단되어 있어요.\n휴대폰 설정 → 애플리케이션 → (이 앱 또는 브라우저) → 알림에서 허용한 뒤 다시 눌러 주세요.');return}
  if(st==='ios-install'){enable();return}
  paint('busy');enable();
 };

 /* ── 관장·사범: 알림 한 건 남기기 (실패해도 저장은 그대로) ── */
 async function queue(item){
  try{if(!uid()||!['owner','coach'].includes(roleNow()))return;
   if(item.type==='note'){try{var x=student(Number(item.studentId));if(x)item.studentName=x.name}catch(e){}}
   var j=await api('/notify',Object.assign({idToken:await idToken()},item));
   if(j&&j.parents)window.toast&&setTimeout(function(){toast('학부모 '+j.parents+'명에게 알림을 보냈습니다.')},1200);
  }catch(e){console.warn('알림 보내기 실패',e)}
 }
 window.tkdPushQueue=queue;
 function noteOf(id){try{var x=student(Number(id));return x?String(x.note||''):''}catch(e){return ''}}
 function wrap(name,getId){
  var orig=window[name];if(typeof orig!=='function')return;
  window[name]=async function(e){
   var form=e&&e.target,id=getId.apply(null,arguments),before=id!=null?noteOf(id):null;
   var nv=form&&form.elements&&form.elements.note?String(form.elements.note.value||'').trim():null;
   var r=await orig.apply(this,arguments);
   if(id!=null&&nv&&nv!==before.trim()&&noteOf(id).trim()===nv)queue({type:'note',studentId:Number(id),body:nv.slice(0,300)});
   return r;
  };
 }
 function setup(){
  var on=window.saveNotice;
  if(typeof on==='function')window.saveNotice=function(e){
   var f=e&&e.target,t=f&&f.elements&&f.elements.title?String(f.elements.title.value||'').trim():'',b=f&&f.elements&&f.elements.body?String(f.elements.body.value||'').trim():'';
   var D=dbNow(),n=(D&&D.notices||[]).length;var r=on.apply(this,arguments);
   if(t&&((dbNow()||{}).notices||[]).length>n)queue({type:'notice',title:t.slice(0,80),body:b.slice(0,200)});
   return r;
  };
  wrap('saveGrowth',function(e,id){return id});
  wrap('submitStudent',function(e,id){return id||null});
  wrap('tkdCoachSaveStudent',function(){try{return tkdCoachEditId||null}catch(e){return null}});
 }
 setup();

 /* 알림을 누르고 들어온 경우 해당 화면으로 */
 var go=(new URLSearchParams(location.search)).get('go');
 if(go){var tries=0,t=setInterval(function(){tries++;if(typeof navigate==='function'){try{if(currentAccount){clearInterval(t);if(go==='notices')navigate('notices');else if(go==='home')navigate('home');history.replaceState(history.state,'',location.pathname)}}catch(e){}}if(tries>60)clearInterval(t)},250)}

 /* 그림이 바뀔 때마다 알림 줄 상태 갱신, 로그인 뒤 구독 다시 저장 */
 var r0=window.render;if(typeof r0==='function'){window.render=function(){var x=r0.apply(this,arguments);setTimeout(refreshUI,0);return x}}
 var synced=false;setInterval(function(){if(!synced&&uid()&&roleNow()==='parent'){synced=true;resync()}},2000);
})();
