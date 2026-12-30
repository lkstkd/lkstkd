/* 이기성 태권도 v9 화면 — 학부모 홈·성장 기록, 관장·사범 오늘 화면
 * 색은 아이의 띠와 도복이 맡고, 나머지는 로그인 화면과 같은 흰 바탕·경희 파랑·태권 빨강으로 조용하게 둡니다.
 * 앱 본문(index.html)의 전역 함수(db, active, today, MONTH 등)를 그리는 순간에 사용합니다.
 */
function tkdBeltIndex(v){var b=tkdBeltInfo(v);return b?TKD_BELTS.indexOf(b):-1}
function tkdLadder(v){
 var i=tkdBeltIndex(v);
 return '<div class="v9-ladder" role="img" aria-label="14단계 중 '+(i+1)+'단계">'+TKD_BELTS.map(function(b,k){
  return '<span class="'+(k<i?'on':k===i?'on cur':'')+'" style="--b1:'+b.c[0]+';--b2:'+b.c[1]+'"></span>'}).join('')+'</div>';
}
function tkdDaysUntil(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return null;var t=new Date(today()+'T00:00:00'),x=new Date(d+'T00:00:00');return Math.round((x-t)/864e5)}
function tkdKoDateY(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return d||'';return d.slice(0,4)+'년 '+tkdKoDate(d)}
function tkdKoDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return d||'';return Number(d.slice(5,7))+'월 '+Number(d.slice(8,10))+'일'}
function tkdMonthClassDays(x){
 var m=MONTH(),t=today(),n=0;
 for(var d=1;d<=31;d++){var day=m+'-'+String(d).padStart(2,'0');if(day>t)break;if(dateObj(day).getMonth()+1!==Number(m.slice(5,7)))break;try{if(isClassDay(x,day))n++}catch(e){}}
 return n;
}
function tkdSince(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';
 var a=new Date(d+'T00:00:00'),b=new Date(today()+'T00:00:00'),m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
 if(b.getDate()<a.getDate())m--; if(m<1)return '입관 1개월 미만';
 var y=Math.floor(m/12),r=m%12; return '입관 후 '+(y?y+'년 ':'')+(r?r+'개월':'').trim();
}
var TKD_ORD=['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네'];
function tkdV9Ring(pres,tot){var r=26,c=2*Math.PI*r,v=tot?Math.min(1,pres/tot):0;
 return '<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#eceef2" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--v9-blue)" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*v).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 32 32)"/></svg>'}

/* ---------- 학부모 홈 ---------- */
function tkdParentHomeV9(x,chooser){
 var b=tkdBeltInfo(x.belt),i=tkdBeltIndex(x.belt),next=i>=0&&i<13?TKD_BELTS[i+1]:null;
 var nd=nextGradeDate(x),dd=tkdDaysUntil(nd),pres=tkdParentMonthPresent(x),tot=Math.max(tkdMonthClassDays(x),pres);
 var g=tkdGradeOf(x),mon=Number(MONTH().slice(5,7)),paid=tkdParentPaid(x);
 var news=(db.growthHistory||[]).filter(function(h){return Number(h.sid)===Number(x.id)}).sort(function(a,c){return String(c.date||'').localeCompare(String(a.date||''))})[0];
 var note=(news&&news.note)||x.note||'';
 var n=(db.notices||[])[0];
 var c=b?b.c:['#e6e4df','#e6e4df'];
 var meta=[g!=='미지정'?g:'',x.className||''].filter(Boolean).join(', ');
 return '<div class="v9">'
 +'<div class="v9-strip" aria-hidden="true" style="--b1:'+c[0]+';--b2:'+c[1]+'"></div>'
 +(chooser?'<div class="v9-chooser">'+chooser+'</div>':'')
 +'<section class="v9-child"><div class="v9-stage">'+tkdBeltFigure(x.belt,124)+'</div><div class="v9-child-text">'
 +(meta?'<p class="v9-meta">'+esc(meta)+'</p>':'')
 +'<h2 class="v9-name">'+esc(x.name)+'</h2>'
 +'<p class="v9-beltname">'+esc(x.belt||'띠 미입력')+(tkdGradeRankText(x)?' · '+esc(tkdGradeRankText(x)):'')+'</p>'
 +(b&&b.poomsae?'<p class="v9-sub">지금 배우는 품새는 '+esc(b.poomsae)+'</p>':'')
 +'</div></section>'
 +(i>=0?'<section class="v9-ladder-wrap"><div class="v9-between"><span>흰띠에서 검정띠까지</span><b>'+(TKD_ORD[i]||(i+1))+' 번째 띠</b></div>'+tkdLadder(x.belt)+'</section>':'')
 +'<div class="v9-duo">'
 +'<button type="button" class="v9-card v9-tap" onclick="navigate(\'growth\')"><p class="v9-sub">다음 승급심사</p>'
 +(dd!==null&&dd>=0?'<p class="v9-big">'+dd+'<small>일 남음</small></p><p class="v9-sub">'+esc(tkdKoDate(nd))+(next?', '+esc(next.name)+' 도전':'')+'</p>':dd!==null?'<p class="v9-big v9-big-s">'+esc(tkdKoDate(nd))+'</p><p class="v9-sub">예정일이 지났어요. 일정은 도장에 확인해 주세요</p>':'<p class="v9-big v9-big-s">'+esc(nd)+'</p>')
 +'</button>'
 +'<button type="button" class="v9-card v9-tap" onclick="navigate(\'parentAttendance\')"><p class="v9-sub">'+mon+'월 출석</p><div class="v9-ringrow">'+tkdV9Ring(pres,tot)+'<p class="v9-big">'+pres+'<small> / '+tot+'회</small></p></div></button>'
 +'</div>'
 +(note?'<section class="v9-card v9-note"><span class="v9-avatar" aria-hidden="true">사</span><div><p class="v9-sub">사범님 한마디'+(news&&news.date?', '+esc(tkdKoDate(news.date)):'')+'</p><p class="v9-body">'+esc(note)+'</p></div></section>':'')
 +'<button type="button" class="v9-rowbtn" onclick="navigate(\'parentDues\')"><span class="v9-dot '+(paid?'ok':'warn')+'"></span><span class="v9-grow">'+mon+'월 회비</span><b class="'+(paid?'v9-ok':'v9-warn')+'">'+(paid?'납부 완료':'미납')+'</b><span class="v9-chev" aria-hidden="true">›</span></button>'
 +(n?'<button type="button" class="v9-rowbtn" onclick="navigate(\'notices\')"><span class="v9-dot new"></span><span class="v9-grow">'+esc(n.title)+'</span><small class="v9-sub">공지</small><span class="v9-chev" aria-hidden="true">›</span></button>':'')
 +'</div>';
}

/* ---------- 학부모 성장 기록 ---------- */
function tkdParentGrowthV9(x,history){
 var b=tkdBeltInfo(x.belt),i=tkdBeltIndex(x.belt),next=i>=0&&i<13?TKD_BELTS[i+1]:null,nd=nextGradeDate(x);
 var rank=Number(x.rankLevel)>0?String(x.rankLevel)+(x.rankKind==='단'?'단':'품'):'';
 var since=tkdSince(x.joined);
 var items=history.map(function(h,k){
  var name=h.after||h.before||'',bi=tkdBeltInfo(name),cur=k===0;
  var title=h.detail?((h.after||'승급')+', '+h.detail+(h.detail.indexOf('급수 변경')>=0&&h.beforeGrade!==undefined?' ('+(h.beforeGrade||'미입력')+'급에서 '+(h.afterGrade||'미입력')+'급)':'')):((h.after||'승급')+(h.afterGrade?' '+h.afterGrade+'급':'')+' 승급');
  var c=bi?bi.c:['#e6e4df','#e6e4df'];
  return '<li class="v9-tl'+(cur?' cur':'')+'"><span class="v9-tl-mark" aria-hidden="true" style="--b1:'+c[0]+';--b2:'+c[1]+'"></span>'
   +'<div class="v9-tl-body">'+'<div><p class="v9-tl-title">'+esc(title)+'</p><p class="v9-sub">'+esc(h.date?tkdKoDateY(h.date):'날짜 미입력')+(h.before&&h.after?', '+esc(h.before)+'에서 '+esc(h.after):'')+'</p></div></div></li>';
 }).join('');
 var joined='<li class="v9-tl"><span class="v9-tl-mark" aria-hidden="true" style="--b1:#fff;--b2:#fff"></span><div class="v9-tl-body"><div><p class="v9-tl-title">입관</p><p class="v9-sub">'+esc(x.joined?tkdKoDateY(x.joined):'입관일 미입력')+'</p></div></div></li>';
 return '<div class="v9">'
 +'<h2 class="v9-title">성장 기록</h2>'
 +'<p class="v9-lead">'+esc([since,i>=0?(TKD_ORD[i]||(i+1))+' 번째 띠를 맸어요':''].filter(Boolean).join(', '))+'</p>'
 +'<section class="v9-card v11-gcard"><div class="v11-gart" aria-hidden="true">'+tkdBeltArt(x.belt)+'</div><div class="v9-stagerow"><div><p class="v9-beltname">'+tkdBeltSwatch(x.belt)+esc(b?b.name:(x.belt||'띠 미입력'))+(tkdGradeRankText(x)?' · '+esc(tkdGradeRankText(x)):'')+'</p>'+(b&&b.poomsae?'<p class="v9-sub">품새 '+esc(b.poomsae)+'</p>':'')+'</div></div>'
 +(i>=0?'<div class="v9-between" style="margin-top:14px"><span>'+(next?'다음 목표 '+esc(next.name):'최고 단계')+'</span><span>'+esc(tkdKoDate(nd))+'</span></div>'+tkdLadder(x.belt):'')
 +'<dl class="v9-facts"><div><dt>최근 승급일</dt><dd>'+esc(tkdKoDate(x.lastPromotionDate||x.promotionDate)||'미입력')+'</dd></div><div><dt>다음 승급 예정</dt><dd>'+esc(tkdKoDate(nd))+'</dd></div><div><dt>다음 승품(단) 예정</dt><dd>'+esc(tkdKoDate(nextRankDate(x)))+'</dd></div><div><dt>입관일</dt><dd>'+esc(tkdKoDate(x.joined)||'미입력')+'</dd></div></dl>'
 +'</section>'
 +'<h3 class="v9-h3">받은 띠</h3>'
 +'<ol class="v9-timeline'+(history.length>=10?' scroll':'')+'">'+items+joined+'</ol>'
 +'<p class="v9-foot">예정일은 수련 기간을 기준으로 한 참고 날짜이며, 실제 심사 일정은 도장에 확인해 주세요.</p>'
 +'</div>';
}

/* ---------- 관장·사범 오늘 ---------- */
function tkdOwnerHomeV9(list){
 var t=today(),sched=list.filter(function(x){try{return isClassDay(x,t)}catch(e){return true}});
 var pres=list.filter(function(x){return attendanceStatus(t,x.id)==='present'}).length;
 var marked=sched.filter(function(x){var s=attendanceStatus(t,x.id);return s==='present'||s==='absent'}).length;
 var left=Math.max(0,sched.length-marked);
 var d=dateObj(t),wd='일월화수목금토'[d.getDay()];
 var absent=sched.filter(function(x){return attendanceStatus(t,x.id)==='absent'});
 var promo=list.filter(function(x){return x.belt==='빨간띠'}).length;
 var overdue=role==='owner'?tkdOverdueStudents().length:0;
 var sheets=tkdSheetOrder().map(function(g){
  var rows=sched.filter(function(x){return tkdGradeOf(x)===g});if(!rows.length)return '';
  var done=rows.filter(function(x){var s=attendanceStatus(t,x.id);return s==='present'||s==='absent'}).length,p=Math.round(done/rows.length*100);
  return '<button type="button" class="v9-sheetrow" onclick="attendanceSheet=\''+g+'\';navigate(\'attendance\')"><span class="v9-sheetname">'+esc(g)+'</span><span class="v9-bar"><span style="width:'+p+'%" class="'+(done===rows.length?'full':'')+'"></span></span><span class="v9-count">'+done+'/'+rows.length+'</span></button>';
 }).join('');
 var watch=concerns().slice(0,5).map(function(o){
  return '<button type="button" class="v9-watch" onclick="navigate(\'students\')"><span class="v9-grow"><b>'+esc(o.x.name)+'</b>'+tkdBeltChip(o.x.belt)+'</span><span class="v9-warn">주 '+o.week+'회, 월 '+o.month+'회 결석</span><span class="v9-chev" aria-hidden="true">›</span></button>'}).join('');
 var quick=role==='owner'
  ?[['invites','학부모 초대'],['approvals','가입 승인'],['notice','공지 작성'],['stats','운영 통계']]
  :[['student','관원 등록'],['attendance','출결 관리'],['notice','공지 작성'],['stats','운영 통계']];
 return '<div class="v9">'
 +'<p class="v9-meta">'+Number(t.slice(5,7))+'월 '+Number(t.slice(8,10))+'일 '+wd+'요일</p>'
 +'<h2 class="v9-headline">'+(sched.length?'오늘 '+pres+'명 출석'+(absent.length?', '+absent.length+'명 결석':'')+(left?', '+left+'명 남음':''):'오늘은 수업 일정이 없습니다')+'</h2>'
 +'<div class="v9-chips">'
 +'<button type="button" class="v9-chip" onclick="navigate(\'students\')">관원 '+list.length+'명</button>'
 +(role==='owner'?'<button type="button" class="v9-chip '+(overdue?'warn':'')+'" onclick="navigate(\'dues\')">회비 연체 '+overdue+'명</button>':'')
 +'<button type="button" class="v9-chip blue" onclick="navigate(\'promotions\')">승급 검토 '+promo+'명</button>'
 +'</div>'
 +(absent.length?'<section class="v9-card"><div class="v9-between v9-cardhead"><h3>오늘 결석 '+absent.length+'명</h3><button type="button" class="v9-link" onclick="attendanceDate=today();attendanceSheet=\'전체\';attendanceView=\'absent\';navigate(\'attendance\')">결석 관원 보기</button></div>'+absent.slice(0,5).map(function(x){return '<button type="button" class="v9-watch" onclick="openStudent('+x.id+')"><span class="v9-grow"><b>'+esc(x.name)+'</b>'+tkdBeltChip(x.belt)+'</span><span class="v9-mute">'+esc(tkdGradeOf(x))+'</span><span class="v9-chev" aria-hidden="true">›</span></button>'}).join('')+(absent.length>5?'<p class="v9-foot" style="margin-top:8px">외 '+(absent.length-5)+'명</p>':'')+'</section>':'')
 +(sheets?'<section class="v9-card"><div class="v9-between v9-cardhead"><h3>출석부 장별 진행</h3><button type="button" class="v9-link" onclick="navigate(\'attendance\')">출결 체크</button></div>'+sheets+'</section>':'')
 +'<section class="v9-card"><h3 class="v9-cardtitle">살펴볼 관원'+(watch?' '+concerns().length+'명':'')+'</h3>'+(watch||'<p class="v9-sub" style="margin:6px 0 2px">결석이 잦은 관원이 없습니다</p>')+'<p class="v9-foot" style="margin-top:10px">주 2회 이상, 또는 5일반 월 6회와 3일반 월 4회 이상 결석</p></section>'
 +'<div class="v9-quick">'+quick.map(function(q){
   var on=q[0]==='notice'?'openNotice()':q[0]==='student'?'openStudent()':'navigate(\''+q[0]+'\')';
   return '<button type="button" class="v9-quickbtn" onclick="'+on+'">'+q[1]+'</button>'}).join('')+'</div>'
 +'</div>';
}

/* ===== v10 홈 (17 현황판 · 흑단 골드) ===== */
var TKD_BELT_ART='<svg class="v10-belt" viewBox="0 0 300 190" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g transform="translate(0 -14)"><defs><clipPath id="bandclip"><path d="M18 66 Q150 92 282 66 L282 96 Q150 122 18 96 Z"/></clipPath><linearGradient id="shine" x1="0" x2="1"><stop offset="0" stop-color="#fff2c9" stop-opacity="0"/><stop offset=".5" stop-color="#fff2c9" stop-opacity=".35"/><stop offset="1" stop-color="#fff2c9" stop-opacity="0"/></linearGradient></defs><path d="M18 66 Q150 92 282 66 L282 96 Q150 122 18 96 Z" fill="#1e2024" fill-opacity=".9" stroke="#e8c789" stroke-width="1.4" style="--len:560;stroke-dasharray:560;animation:drawOnce 1.6s cubic-bezier(.4,0,.2,1) both"/><path d="M24 68 Q150 94 276 68" stroke="#e8c789" stroke-opacity=".55" stroke-dasharray="3 4" style="animation:fadeIn 1s .8s both"/><path d="M24 78 Q150 104 276 78" stroke="#e8c789" stroke-opacity=".35" stroke-dasharray="3 4" style="animation:fadeIn 1s .9s both"/><path d="M24 78 Q150 104 276 78" stroke="#e8c789" stroke-opacity=".55" stroke-dasharray="3 4" style="animation:fadeIn 1s .8s both"/><path d="M24 88 Q150 114 276 88" stroke="#e8c789" stroke-opacity=".35" stroke-dasharray="3 4" style="animation:fadeIn 1s .9s both"/><g clip-path="url(#bandclip)"><rect x="40" y="50" width="70" height="80" fill="url(#shine)" style="animation:sheen 6s 2s infinite ease-in-out"/></g><g transform="translate(0 12)"><g style="transform-origin:146px 104px;animation:swayL 4.2s 0s infinite ease-in-out"><path d="M138 104 C134 124 124 146 108 176 L130 183 C143 154 151 128 155 106 Z" fill="#1e2024" fill-opacity=".92" stroke="#e8c789" stroke-width="1.4" style="--len:300;stroke-dasharray:300;animation:drawOnce 1.4s 0.6s cubic-bezier(.4,0,.2,1) both"/><path d="M144 110 C140 130 131 152 119 178" stroke="#e8c789" stroke-opacity=".5" stroke-dasharray="3 4" style="animation:fadeIn 1s 1.4s both"/><g style="transform-origin:119px 180px;animation:tipL 4.2s 0.35s infinite ease-in-out"></g></g><g style="transform-origin:154px 104px;animation:swayR 4.2s 0.25s infinite ease-in-out"><path d="M162 104 C168 124 180 146 200 172 L180 182 C164 154 154 128 148 106 Z" fill="#1e2024" fill-opacity=".92" stroke="#e8c789" stroke-width="1.4" style="--len:300;stroke-dasharray:300;animation:drawOnce 1.4s 0.8s cubic-bezier(.4,0,.2,1) both"/><path d="M156 110 C162 130 172 152 190 176" stroke="#e8c789" stroke-opacity=".5" stroke-dasharray="3 4" style="animation:fadeIn 1s 1.4s both"/><g style="transform-origin:190px 178px;animation:tipR 4.2s 0.60s infinite ease-in-out"></g></g><g style="transform-origin:150px 88px;animation:breathe 4.2s infinite ease-in-out"><path d="M126 64 Q150 58 174 64 L176 108 Q150 114 124 108 Z" fill="#1e2024" stroke="#fff2c9" stroke-width="1.8" style="--len:200;stroke-dasharray:200;animation:drawOnce 1.2s .4s both"/><path d="M128 70 L172 102" stroke="#fff2c9" stroke-width="1.4" stroke-opacity=".8" style="--len:60;stroke-dasharray:60;animation:drawOnce .8s 1.1s both"/><path d="M128 102 L146 89" stroke="#fff2c9" stroke-width="1.4" stroke-opacity=".8" style="--len:30;stroke-dasharray:30;animation:drawOnce .6s 1.3s both"/></g></g></g></svg>';
function tkdAbsentStreak(id,t){
 var n=0,d=dateObj(t);
 for(var i=0;i<21&&n<30;i++){
  var ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var x=student(id);var cls=true;try{cls=isClassDay(x,ds)}catch(e){}
  if(cls){var s=attendanceStatus(ds,id);if(s==='absent')n++;else if(i>0)break;else break;}
  d.setDate(d.getDate()-1);
 }
 return n;
}
function tkdUnpaidCount(){
 try{return active().filter(function(x){return !paidFor(x)}).length}catch(e){return 0}
}
function tkdPromoSoonCount(list){
 var n=0;list.forEach(function(x){var d=x.promotionDate;if(d){var dd=tkdDaysUntil(d);if(dd!==null&&dd<=31)n++;}});return n;
}
function tkdNewNoticeCount(){
 try{var t=dateObj(today()).getTime();return (db.notices||[]).filter(function(n){var d=n.date?dateObj(n.date).getTime():0;return t-d<=14*864e5}).length}catch(e){return 0}
}
function tkdAbsRow(x,showGrade,t){
 var st=tkdAbsentStreak(x.id,t);
 return '<button type="button" class="v10-arow" onclick="openStudent('+x.id+')"><b>'+esc(x.name)+'</b>'+tkdBeltChip(x.belt)+(st>1?'<span class="v10-streak">'+st+'일째</span>':'')+'<span class="v10-grow"></span>'+(showGrade?'<span class="v10-mute">'+esc(tkdGradeOf(x))+'</span>':'')+'<span class="v9-chev" aria-hidden="true">›</span></button>';
}
function tkdOwnerHomeV10(list){
 var t=today(),sched=list.filter(function(x){try{return isClassDay(x,t)}catch(e){return true}});
 var pres=sched.filter(function(x){return attendanceStatus(t,x.id)==='present'}).length;
 var absent=sched.filter(function(x){return attendanceStatus(t,x.id)==='absent'});
 var left=Math.max(0,sched.length-pres-absent.length);
 var d=dateObj(t),wd='일월화수목금토'[d.getDay()];
 absent.sort(function(a,b){return tkdAbsentStreak(b.id,t)-tkdAbsentStreak(a.id,t)});
 var big='<section class="v10-hero"><div class="v10-hero-art" aria-hidden="true">'+TKD_BELT_ART+'</div><div class="v10-hero-txt">'
  +'<p class="v10-label">'+Number(t.slice(5,7))+'월 '+Number(t.slice(8,10))+'일 '+wd+'요일 출석</p>'
  +(sched.length?'<b class="v10-big">'+pres+'<span>/'+sched.length+'</span></b><p class="v10-sub">'+(left?left+'명 남음':'모두 체크')+' · 결석 '+absent.length+'명</p>'
   :'<b class="v10-big v10-big-sm">수업 없음</b><p class="v10-sub">오늘은 수업 일정이 없습니다</p>')
  +'</div></section>';
 var minis=role==='owner'
  ?[['회비 미납',tkdUnpaidCount()+'명','warn',"navigate('dues')"],['승급 예정',tkdPromoSoonCount(list)+'명','acc',"navigate('promotions')"],['새 공지',tkdNewNoticeCount()+'건','',"navigate('notices')"]]
  :[['관원',list.length+'명','',"navigate('students')"],['승급 예정',tkdPromoSoonCount(list)+'명','acc',"navigate('promotions')"],['새 공지',tkdNewNoticeCount()+'건','',"navigate('notices')"]];
 var mini='<div class="v10-minis">'+minis.map(function(m){return '<button type="button" class="v10-mini" onclick="'+m[3]+'"><span>'+m[0]+'</span><b class="'+m[2]+'">'+m[1]+'</b></button>'}).join('')+'</div>';
 var go="attendanceDate=today();attendanceSheet='전체';attendanceView='absent';navigate('attendance')";
 var ab='';
 if(absent.length){
  var many=absent.length>4,cnt={};
  absent.forEach(function(x){var g=tkdGradeOf(x);cnt[g]=(cnt[g]||0)+1});
  ab='<section class="v9-card v10-card"><div class="v9-between v9-cardhead"><h3>오늘 결석 '+absent.length+'명</h3>'+(many?'':'<button type="button" class="v9-link" onclick="'+go+'">결석 관원 보기</button>')+'</div>'
   +(many?'<p class="v10-note">연속 결석이 긴 관원부터 보여줍니다</p><div class="v10-sheetchips">'+Object.keys(cnt).map(function(g){return '<span>'+esc(g)+' <b>'+cnt[g]+'</b></span>'}).join('')+'</div>':'')
   +absent.slice(0,4).map(function(x){return tkdAbsRow(x,true,t)}).join('')
   +(many?'<button type="button" class="v10-more" onclick="'+go+'">나머지 '+(absent.length-4)+'명 모두 보기<span aria-hidden="true">›</span></button>':'')
   +'</section>';
 }
 var sheets=tkdSheetOrder().map(function(g){
  var rows=sched.filter(function(x){return tkdGradeOf(x)===g});if(!rows.length)return '';
  var done=rows.filter(function(x){var s=attendanceStatus(t,x.id);return s==='present'||s==='absent'}).length,p=Math.round(done/rows.length*100);
  return '<button type="button" class="v9-sheetrow" onclick="attendanceSheet=\''+g+'\';navigate(\'attendance\')"><span class="v9-sheetname">'+esc(g)+'</span><span class="v9-bar"><span style="width:'+p+'%" class="'+(done===rows.length?'full':'')+'"></span></span><span class="v9-count">'+done+'/'+rows.length+'</span></button>';
 }).join('');
 var watch=concerns().slice(0,5).map(function(o){
  return '<button type="button" class="v9-watch" onclick="navigate(\'students\')"><span class="v9-grow"><b>'+esc(o.x.name)+'</b>'+tkdBeltChip(o.x.belt)+'</span><span class="v9-warn">주 '+o.week+'회, 월 '+o.month+'회 결석</span><span class="v9-chev" aria-hidden="true">›</span></button>'}).join('');
 var quick=role==='owner'
  ?[['invites','학부모 초대'],['approvals','가입 승인'],['notice','공지 작성'],['stats','운영 통계']]
  :[['student','관원 등록'],['attendance','출결 관리'],['notice','공지 작성'],['stats','운영 통계']];
 return '<div class="v9 v10-home">'+big+mini+ab
 +(sheets?'<section class="v9-card v10-card"><div class="v9-between v9-cardhead"><h3>출석부 장별</h3><button type="button" class="v9-link" onclick="navigate(\'attendance\')">출결 체크</button></div>'+sheets+'</section>':'')
 +(watch?'<section class="v9-card v10-card"><h3 class="v9-cardtitle">살펴볼 관원 '+concerns().length+'명</h3>'+watch+'<p class="v9-foot" style="margin-top:10px">주 2회 이상, 또는 5일반 월 6회와 3일반 월 4회 이상 결석</p></section>':'')
 +'<div class="v9-quick">'+quick.map(function(q){
   var on=q[0]==='notice'?'openNotice()':q[0]==='student'?'openStudent()':'navigate(\''+q[0]+'\')';
   return '<button type="button" class="v9-quickbtn" onclick="'+on+'">'+q[1]+'</button>'}).join('')+'</div>'
 +'</div>';
}

/* ===== v11 학부모 화면 — 아이의 띠를 홈 현황판 띠와 같은 그림으로 ===== */
var tkdBeltArtSeq=0;
function tkdLum(h){h=String(h).replace('#','');var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return (0.299*r+0.587*g+0.114*b)/255}
/* 띠 색이 두 가지면 띠를 길이 방향으로 반씩 나눕니다(위 c1, 아래 c2) — 수련도표·띠 칩과 같은 규칙 */
function tkdBeltArt(v,opt){
 opt=opt||{};var b=tkdBeltInfo(v),c1=b?b.c[0]:'#e6e4df',c2=b?b.c[1]:c1,one=c1===c2,id='tba'+(++tkdBeltArtSeq),anim=opt.anim!==false;
 var st1=tkdLum(c1)>.62?'rgba(40,34,26,.42)':'rgba(255,246,220,.5)',st2=tkdLum(c2)>.62?'rgba(40,34,26,.42)':'rgba(255,246,220,.5)';
 var L='style="stroke:var(--tkd-belt-line)"';
 function d(len,dl){return anim?' style="stroke:var(--tkd-belt-line);stroke-dasharray:'+len+';--len:'+len+';animation:drawOnce 1.4s '+(dl||0)+'s cubic-bezier(.4,0,.2,1) both"':' '+L}
 var band='M18 66 Q150 92 282 66 L282 96 Q150 122 18 96 Z',knot='M126 64 Q150 58 174 64 L176 108 Q150 114 124 108 Z';
 var tl='M138 104 C134 124 124 146 108 176 L130 183 C143 154 151 128 155 106 Z',tr='M162 104 C168 124 180 146 200 172 L180 182 C164 154 154 128 148 106 Z';
 var sw=function(n,s){return anim?' style="transform-origin:'+n+';animation:'+s+'"':''};
 return '<svg class="v11-belt" viewBox="0 0 300 200" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+esc((b?b.key:'띠 미입력'))+'">'
 +'<defs>'
 +'<linearGradient id="'+id+'s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>'
 +'<clipPath id="'+id+'k"><path d="'+knot+'"/></clipPath></defs>'
 +'<g transform="translate(0 -14)">'
 // 띠 몸통: 위아래 반을 곡선 그대로 나눠 칠함
 +(one?'<path d="'+band+'" fill="'+c1+'"/>':'<path d="M18 66 Q150 92 282 66 L282 81 Q150 107 18 81 Z" fill="'+c1+'"/><path d="M18 81 Q150 107 282 81 L282 96 Q150 122 18 96 Z" fill="'+c2+'"/>')
 +'<path d="'+band+'" fill="url(#'+id+'s)"/>'
 +'<path d="M24 71 Q150 97 276 71" stroke="'+st1+'" stroke-dasharray="3 4"/>'
 +'<path d="M24 91 Q150 117 276 91" stroke="'+st2+'" stroke-dasharray="3 4"/>'
 +'<path d="'+band+'" stroke-width="1.4"'+d(560,0)+'/>'
 +'<g transform="translate(0 12)">'
 +'<g'+sw('146px 104px','swayL 4.2s infinite ease-in-out')+'>'+(one?'<path d="'+tl+'" fill="'+c1+'"/>':'<path d="M138 104 C134 124 124 146 108 176 L119 179.5 C133.5 150 142.5 126 146.5 105 Z" fill="'+c1+'"/><path d="M146.5 105 C142.5 126 133.5 150 119 179.5 L130 183 C143 154 151 128 155 106 Z" fill="'+c2+'"/>')+'<path d="'+tl+'" fill="url(#'+id+'s)" opacity=".6"/><path d="M142.3 110 C138.3 125 128.8 148 114.5 175" stroke="'+st1+'" stroke-dasharray="3 4"/><path d="M150.8 110 C146.8 127 138.3 152 125.5 178" stroke="'+st2+'" stroke-dasharray="3 4"/><path d="'+tl+'" stroke-width="1.4"'+d(300,.5)+'/></g>'
 +'<g'+sw('154px 104px','swayR 4.2s .25s infinite ease-in-out')+'>'+(one?'<path d="'+tr+'" fill="'+c1+'"/>':'<path d="M162 104 C168 124 180 146 200 172 L190 177 C172 150 161 126 155 105 Z" fill="'+c1+'"/><path d="M155 105 C161 126 172 150 190 177 L180 182 C164 154 154 128 148 106 Z" fill="'+c2+'"/>')+'<path d="'+tr+'" fill="url(#'+id+'s)" opacity=".6"/><path d="M158.5 110 C164.5 125 176 148 194 172" stroke="'+st1+'" stroke-dasharray="3 4"/><path d="M151.5 110 C157.5 127 168 152 184 177" stroke="'+st2+'" stroke-dasharray="3 4"/><path d="'+tr+'" stroke-width="1.4"'+d(300,.7)+'/></g>'
 // 매듭: 위 반 c1, 아래 반 c2
 +'<g clip-path="url(#'+id+'k)"><rect x="110" y="50" width="80" height="'+(one?76:37)+'" fill="'+c1+'"/>'+(one?'':'<rect x="110" y="86" width="80" height="40" fill="'+c2+'"/>')+'<path d="'+knot+'" fill="url(#'+id+'s)"/></g>'
 +'<path d="M128 70 L172 102" stroke-width="1.4" '+L+' opacity=".75"/><path d="M128 102 L146 89" stroke-width="1.4" '+L+' opacity=".75"/>'
 +'<path d="'+knot+'" stroke-width="1.8"'+d(200,.35)+'/>'
 +'</g></g></svg>';
}
function tkdBeltSwatch(v){var b=tkdBeltInfo(v),c=b?b.c:['#e6e4df','#e6e4df'];return '<i class="v11-sw" style="--b1:'+c[0]+';--b2:'+c[1]+'" aria-hidden="true"></i>'}

function tkdParentHomeV11(x,chooser){
 var b=tkdBeltInfo(x.belt),i=tkdBeltIndex(x.belt),next=i>=0&&i<13?TKD_BELTS[i+1]:null;
 var nd=nextGradeDate(x),dd=tkdDaysUntil(nd),pres=tkdParentMonthPresent(x),tot=Math.max(tkdMonthClassDays(x),pres);
 var g=tkdGradeOf(x),mon=Number(MONTH().slice(5,7)),paid=tkdParentPaid(x);
 var news=(db.growthHistory||[]).filter(function(h){return Number(h.sid)===Number(x.id)}).sort(function(a,c){return String(c.date||'').localeCompare(String(a.date||''))})[0];
 var note=(news&&news.note)||x.note||'',n=(db.notices||[])[0];
 var meta=[g!=='미지정'?g:'',x.className||''].filter(Boolean).join(' · ');
 var pct=tot?Math.round(pres/tot*100):0;
 return '<div class="v9 v11-parent">'
 +(chooser?'<div class="v9-chooser">'+chooser+'</div>':'')
 +'<section class="v11-hero"><div class="v11-hero-art" aria-hidden="true">'+tkdBeltArt(x.belt)+'</div>'
 +'<div class="v11-hero-txt">'+(meta?'<p class="v11-meta">'+esc(meta)+'</p>':'')
 +'<h2 class="v11-name">'+esc(x.name)+'</h2>'
 +'<p class="v11-belt-name">'+tkdBeltSwatch(x.belt)+'<b>'+esc(b?b.name:(x.belt||'띠 미입력'))+'</b>'+(tkdGradeRankText(x)?'<span>'+esc(tkdGradeRankText(x))+'</span>':'')+'</p>'
 +(b&&b.poomsae?'<p class="v11-poom">품새 '+esc(b.poomsae)+'</p>':'')
 +'</div>'
 +(i>=0?'<div class="v11-ladder"><div class="v11-ladder-head"><span>흰띠에서 검정띠까지</span><b>'+(i+1)+'<small> / 14</small></b></div>'+tkdLadder(x.belt)+'</div>':'')
 +'</section>'
 +'<div class="v11-duo">'
 +'<button type="button" class="v11-tile" onclick="navigate(\'growth\')"><span class="v11-tile-l">다음 승급심사</span>'
 +(dd!==null&&dd>=0?'<b class="v11-tile-n">D-'+dd+'</b><span class="v11-tile-s">'+esc(tkdKoDate(nd))+(next?' · '+esc(next.name):'')+'</span>'
   :dd!==null?'<b class="v11-tile-n sm">'+esc(tkdKoDate(nd))+'</b><span class="v11-tile-s">예정일이 지났어요, 도장에 확인해 주세요</span>'
   :'<b class="v11-tile-n sm">'+esc(nd||'미정')+'</b>')
 +'</button>'
 +'<button type="button" class="v11-tile" onclick="navigate(\'parentAttendance\')"><span class="v11-tile-l">'+mon+'월 출석</span><b class="v11-tile-n">'+pres+'<small> / '+tot+'회</small></b><span class="v11-bar"><span style="width:'+pct+'%"></span></span></button>'
 +'</div>'
 +(note?'<section class="v11-note"><p class="v11-note-l">사범님 한마디'+(news&&news.date?'<span>'+esc(tkdKoDate(news.date))+'</span>':'')+'</p><p class="v11-note-b">'+esc(note)+'</p></section>':'')
 +'<section class="v11-list">'
 +'<button type="button" class="v11-row" onclick="navigate(\'parentDues\')"><span class="v11-row-l">'+mon+'월 회비</span><b class="'+(paid?'ok':'warn')+'">'+(paid?'납부 완료':'미납')+'</b><span class="v9-chev" aria-hidden="true">›</span></button>'
 +(n?'<button type="button" class="v11-row" onclick="navigate(\'notices\')"><span class="v11-row-l">'+esc(n.title)+'</span><small>공지</small><span class="v9-chev" aria-hidden="true">›</span></button>':'')
 +'</section>'
 +'</div>';
}

/* 관원 정보에 입력된 급수·품단 그대로 표시 (띠 기준표의 급 범위는 쓰지 않음) */
function tkdGradeRankText(x){var g=Number(x&&x.gradeLevel),r=Number(x&&x.rankLevel);var a=[];if(r>0)a.push(r+(x.rankKind==='단'?'단':'품'));if(g>0)a.push(g+'급');return a.join(' · ');}

/* ===== v12 학부모 설정 탭: 알림·화면·앱·계정 ===== */
function tkdSetIco(d){return '<span class="tkd-set-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg></span>'}
var TKD_SET_I={
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>',
 child:'<circle cx="12" cy="7" r="3"/><path d="M8 21v-5.5a4 4 0 0 1 8 0V21M9 15.5h6"/>',
 out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h0"/>'};
function tkdParentSettingsV12(x){
 var kids=(typeof linkedChildren==='function'?linkedChildren():[]).map(function(id){var c=student(id);return c?c.name:''}).filter(Boolean);
 var me=(currentAccount&&(currentAccount.name||currentAccount.displayName))||'보호자';
 var dark=typeof tkdThemeDark==='function'?tkdThemeDark():true;
 var installed=!!window.__tkdApp;
 var ver=(document.querySelector('meta[name=tkd-version]')||{}).content||'';
 var sw=function(on,fn,label){return '<button type="button" class="tkd-push-sw" role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="'+label+'" onclick="'+fn+'"><i></i></button>'};
 return '<div class="v9 v12-set">'
 +'<h2 class="v9-headline">설정</h2>'
 +'<p class="v12-set-sec">알림</p><section class="v11-list">'
 +(typeof tkdPushRow==='function'?tkdPushRow():'')
 +'</section>'
 +'<p class="v12-set-sec">화면</p><section class="v11-list">'
 +'<div class="v11-row v12-set-row">'+tkdSetIco(TKD_SET_I.moon)+'<span class="v11-row-l">어두운 화면</span>'+sw(dark,"tkdToggleTheme();this.setAttribute('aria-checked',tkdThemeDark())",'어두운 화면')+'</div>'
 +'</section>'
 +(installed?'':'<p class="v12-set-sec">앱</p><section class="v11-list"><button type="button" class="v11-row v12-set-row" onclick="tkdOpenInstall&&tkdOpenInstall()">'+tkdSetIco(TKD_SET_I.phone)+'<span class="v11-row-l">홈 화면에 앱 설치<small>설치하면 앱처럼 열리고 알림도 받아요</small></span><span class="v9-chev" aria-hidden="true">›</span></button></section>')
 +'<p class="v12-set-sec">계정</p><section class="v11-list">'
 +'<div class="v11-row v12-set-row">'+tkdSetIco(TKD_SET_I.user)+'<span class="v11-row-l">내 계정</span><small class="v12-set-val">'+esc(me)+'</small></div>'
 +'<div class="v11-row v12-set-row">'+tkdSetIco(TKD_SET_I.child)+'<span class="v11-row-l">연결된 자녀</span><small class="v12-set-val">'+esc(kids.join(', ')||'없음')+'</small></div>'
 +'<button type="button" class="v11-row v12-set-row v12-set-out" onclick="logoutDemo()">'+tkdSetIco(TKD_SET_I.out)+'<span class="v11-row-l">로그아웃</span></button>'
 +'</section>'
 +'<p class="v12-set-foot">경희 이기성 태권도'+(ver?' · '+esc(ver):'')+'</p>'
 +'</div>';
}
