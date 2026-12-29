/* 학부모 휴대폰 알림 (웹 푸시)
 - 학부모: [휴대폰 알림 받기] → 이 기기 구독 정보를 pushSubs/{내 uid} 에 저장
 - 관장·사범: 공지 등록, 관원 한마디(성장 메모) 저장 때 pushQueue 에 알림 한 건을 남김
 - 실제 발송은 GitHub Actions(.github/workflows/push.yml)가 몇 분마다 큐를 읽어 받는 사람을 정해 보냄
   · 공지 → 연결된 학부모 전체 / 한마디 → 그 관원의 학부모만
 - 알림 공개키는 발송기가 처음 실행될 때 만들어 pushConfig/public 에 올림 */
(function(){
 'use strict';
 var PUBKEY=null;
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
  var d=await fs().doc('pushConfig/public').get();
  PUBKEY=d.exists?(d.data().key||null):null;
  return PUBKEY;
 }

 /* 이 기기의 알림 상태: on / off / blocked / unsupported / ios-install / not-ready */
 async function state(){
  if(!supported())return isIOS()&&!installedApp()?'ios-install':'unsupported';
  if(Notification.permission==='denied')return 'blocked';
  try{var reg=await navigator.serviceWorker.ready;var sub=await reg.pushManager.getSubscription();return sub&&localStorage.getItem('tkdPushOn')==='1'?'on':'off'}catch(e){return 'off'}
 }

 async function saveSub(sub){
  var me=uid();if(!me||!fs())throw Error('로그인 상태를 확인해 주세요.');
  var ref=fs().doc('pushSubs/'+me),row=pick(sub);
  await fs().runTransaction(async function(tx){
   var snap=await tx.get(ref);var list=(snap.exists&&Array.isArray(snap.data().subs))?snap.data().subs:[];
   list=list.filter(function(r){return r&&r.endpoint!==row.endpoint}).slice(-4);list.push(row); // 기기 최대 5대
   tx.set(ref,{uid:me,subs:list,ua:navigator.userAgent.slice(0,120),updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
  });
 }

 async function enable(){
  if(!supported()){if(isIOS()&&!installedApp())alert('아이폰은 홈 화면에 설치한 앱에서만 알림을 받을 수 있어요.\n사파리 공유 버튼 → 홈 화면에 추가 후, 설치한 앱에서 다시 눌러 주세요.');else alert('이 브라우저는 알림을 지원하지 않아요. 크롬이나 삼성 인터넷에서 열어 주세요.');return}
  var key=await publicKey().catch(function(){return null});
  if(!key){alert('알림 준비가 아직 끝나지 않았어요. 잠시 후 다시 시도해 주세요.');return}
  var perm=await Notification.requestPermission();
  if(perm!=='granted'){alert(perm==='denied'?'알림이 차단되어 있어요. 휴대폰 설정 → 앱(또는 브라우저) → 알림에서 허용해 주세요.':'알림 허용을 눌러야 받을 수 있어요.');refreshUI();return}
  try{
   var reg=await navigator.serviceWorker.ready;
   var sub=await reg.pushManager.getSubscription();
   if(sub&&localStorage.getItem('tkdPushKey')!==key){await sub.unsubscribe().catch(function(){});sub=null}
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(key)});
   await saveSub(sub);
   localStorage.setItem('tkdPushOn','1');localStorage.setItem('tkdPushKey',key);
   window.toast&&toast('이 휴대폰으로 도장 알림을 받습니다.');
  }catch(e){console.error(e);alert('알림 켜기에 실패했어요: '+(e.message||e))}
  refreshUI();
 }

 async function disable(){
  try{
   var reg=await navigator.serviceWorker.ready;var sub=await reg.pushManager.getSubscription();
   var me=uid();
   if(sub&&me&&fs()){var ep=sub.endpoint,ref=fs().doc('pushSubs/'+me);
    await fs().runTransaction(async function(tx){var s=await tx.get(ref);if(!s.exists)return;tx.update(ref,{subs:(s.data().subs||[]).filter(function(r){return r.endpoint!==ep}),updatedAt:firebase.firestore.FieldValue.serverTimestamp()})});}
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

 /* 학부모 홈에 넣는 알림 줄 */
 var LABEL={on:['휴대폰 알림 켜짐','끄기'],off:['공지·한마디를 휴대폰 알림으로 받기','켜기'],blocked:['알림이 차단되어 있어요','설정 안내'],'ios-install':['홈 화면에 설치하면 알림을 받을 수 있어요','방법'],unsupported:['이 브라우저는 알림을 지원하지 않아요',''],'not-ready':['','']};
 window.tkdPushRow=function(){return '<button type="button" class="v11-row tkd-push-row" onclick="tkdPushToggle()"><span class="v11-row-l" data-push-label>휴대폰 알림</span><b data-push-act></b><span class="v9-chev" aria-hidden="true">›</span></button>'};
 async function refreshUI(){
  var rows=document.querySelectorAll('.tkd-push-row');if(!rows.length)return;
  var st=await state();var l=LABEL[st]||LABEL.off;
  rows.forEach(function(r){r.dataset.state=st;r.querySelector('[data-push-label]').textContent=l[0];var b=r.querySelector('[data-push-act]');b.textContent=l[1];b.className=st==='on'?'ok':'';r.hidden=st==='unsupported'});
 }
 window.tkdPushRefresh=refreshUI;
 window.tkdPushToggle=async function(){
  var st=await state();
  if(st==='on'){if(confirm('이 휴대폰에서 도장 알림을 끌까요?'))disable();return}
  if(st==='blocked'){alert('알림이 차단되어 있어요.\n휴대폰 설정 → 애플리케이션 → (이 앱 또는 브라우저) → 알림에서 허용한 뒤 다시 눌러 주세요.');return}
  enable();
 };

 /* ── 관장·사범: 알림 한 건 남기기 (실패해도 저장은 그대로) ── */
 async function queue(item){
  try{var me=uid();if(!me||!fs()||!['owner','coach'].includes(roleNow()))return;
   await fs().collection('pushQueue').add(Object.assign({by:me,byRole:roleNow(),createdAt:firebase.firestore.FieldValue.serverTimestamp()},item));
  }catch(e){console.warn('알림 예약 실패',e)}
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
