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
 +'<p class="v9-beltname">'+esc(x.belt||'띠 미입력')+(b?' '+esc(b.grade):'')+'</p>'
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
  var title=h.detail?((h.after||'승급')+', '+h.detail+(h.detail.indexOf('급수 변경')>=0&&h.beforeGrade!==undefined?' ('+(h.beforeGrade||'미입력')+'급에서 '+(h.afterGrade||'미입력')+'급)':'')):((h.after||'승급')+(bi?' '+bi.grade:'')+' 승급');
  var c=bi?bi.c:['#e6e4df','#e6e4df'];
  return '<li class="v9-tl'+(cur?' cur':'')+'"><span class="v9-tl-mark" aria-hidden="true" style="--b1:'+c[0]+';--b2:'+c[1]+'"></span>'
   +'<div class="v9-tl-body">'+(cur?'<div class="v9-stage s">'+tkdBeltFigure(name,64)+'</div>':'')+'<div><p class="v9-tl-title">'+esc(title)+'</p><p class="v9-sub">'+esc(h.date?tkdKoDateY(h.date):'날짜 미입력')+(h.before&&h.after?', '+esc(h.before)+'에서 '+esc(h.after):'')+'</p></div></div></li>';
 }).join('');
 var joined='<li class="v9-tl"><span class="v9-tl-mark" aria-hidden="true" style="--b1:#fff;--b2:#fff"></span><div class="v9-tl-body"><div><p class="v9-tl-title">입관</p><p class="v9-sub">'+esc(x.joined?tkdKoDateY(x.joined):'입관일 미입력')+'</p></div></div></li>';
 return '<div class="v9">'
 +'<h2 class="v9-title">성장 기록</h2>'
 +'<p class="v9-lead">'+esc([since,i>=0?(TKD_ORD[i]||(i+1))+' 번째 띠를 맸어요':''].filter(Boolean).join(', '))+'</p>'
 +'<section class="v9-card"><div class="v9-stagerow"><div class="v9-stage">'+tkdBeltFigure(x.belt,88)+'</div><div><p class="v9-beltname">'+esc(x.belt||'띠 미입력')+(b?' '+esc(b.grade):'')+(rank?', '+esc(rank):'')+'</p>'+(b&&b.poomsae?'<p class="v9-sub">품새 '+esc(b.poomsae)+'</p>':'')+'</div></div>'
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
