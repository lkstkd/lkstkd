/* 경희 이기성 태권도 — 띠 체계 + 라인 아이콘 (v8.0)
 * 1) 도장 수련도표 기준 14단계 띠(색·급·품새)와 도복 띠 그림
 * 2) 화면에 남아 있는 이모지를 한 세트의 선 아이콘으로 바꿈
 */
(function(){
/* ---------- 1. 띠 체계 (도장 수련도표 기준) ---------- */
var C={white:'#ffffff',yellow:'#f3e21b',orange:'#f4a36a',purple:'#7343c6',green:'#3f9e4f',blue:'#3f97e6',brown:'#8c4a3b',red:'#e0575a',black:'#2b1f1d'};
// key는 저장값(기존 자료와 호환), name은 수련도표 표기
var BELTS=[
 {key:'하얀띠',name:'흰띠',grade:'무급',poomsae:'기본기',c:[C.white,C.white]},
 {key:'흰노띠',name:'흰노띠',grade:'11급',poomsae:'태극 1장',c:[C.white,C.yellow]},
 {key:'노란띠',name:'노랑띠',grade:'10급',poomsae:'태극 1·2장',c:[C.yellow,C.yellow]},
 {key:'주황띠',name:'주황띠',grade:'9급',poomsae:'태극 1·2장',c:[C.orange,C.orange]},
 {key:'보라띠',name:'보라띠',grade:'8급',poomsae:'태극 2·3장',c:[C.purple,C.purple]},
 {key:'초록띠',name:'초록띠',grade:'7급',poomsae:'태극 2·3장',c:[C.green,C.green]},
 {key:'초파띠',name:'초파띠',grade:'6급',poomsae:'태극 3·4장',c:[C.green,C.blue]},
 {key:'파란띠',name:'파랑띠',grade:'5급',poomsae:'태극 4·5장',c:[C.blue,C.blue]},
 {key:'파밤띠',name:'파밤띠',grade:'4급',poomsae:'태극 5·6장',c:[C.blue,C.brown]},
 {key:'밤띠',name:'밤띠',grade:'3급',poomsae:'태극 6·7장',c:[C.brown,C.brown]},
 {key:'밤빨띠',name:'밤빨띠',grade:'2급',poomsae:'태극 7·8장',c:[C.brown,C.red]},
 {key:'빨간띠',name:'빨강띠',grade:'1급',poomsae:'국기원',c:[C.red,C.red]},
 {key:'품띠',name:'품띠',grade:'1품',poomsae:'고려',c:[C.black,C.red]},
 {key:'검은띠',name:'검정띠',grade:'2품~단',poomsae:'',c:[C.black,C.black]}
];
var ALIAS={'흰띠':'하얀띠','흰색띠':'하얀띠','노랑띠':'노란띠','파랑띠':'파란띠','빨강띠':'빨간띠','검정띠':'검은띠','흰노':'흰노띠','초파':'초파띠','파밤':'파밤띠','밤빨':'밤빨띠'};
function find(v){
 v=String(v||'').trim();
 var b=BELTS.find(function(x){return x.key===v||x.name===v});
 if(b)return b;
 for(var k in ALIAS)if(v.indexOf(k)>=0)return BELTS.find(function(x){return x.key===ALIAS[k]});
 // 긴 이름을 먼저 비교해 '밤빨띠'가 '밤띠'로 잡히지 않게 함
 return BELTS.slice().sort(function(a,b){return b.key.length-a.key.length}).find(function(x){return v.indexOf(x.key)>=0})||null;
}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
window.TKD_BELTS=BELTS;
window.TKD_BELT_KEYS=BELTS.map(function(b){return b.key});
window.tkdBeltInfo=find;
window.tkdIsColorBelt=function(v){var b=find(v);return !!b&&BELTS.indexOf(b)<BELTS.findIndex(function(x){return x.key==='품띠'})};
window.tkdBeltOptions=function(cur){
 var hit=find(cur),list=BELTS.map(function(b){
  var label=b.key+' · '+b.grade+(b.poomsae?' · '+b.poomsae:'');
  return '<option value="'+b.key+'"'+(hit&&hit.key===b.key?' selected':'')+'>'+esc(label)+'</option>';
 }).join('');
 // 목록에 없는 예전 값은 지우지 않고 그대로 보여 줌
 if(cur&&!hit)list='<option value="'+esc(cur)+'" selected>'+esc(cur)+'</option>'+list;
 return list;
};
// 띠를 고르면 수련도표의 급수를 자동으로 채움(직접 수정 가능)
window.tkdBeltAutoGrade=function(sel){
 var b=find(sel.value),f=sel.form&&sel.form.elements.gradeLevel;
 if(!b||!f)return;var n=parseInt(b.grade,10);
 if(/급$/.test(b.grade)&&n)f.value=n;
};
// 띠 고르기: 14개 띠 색 상자(관원 정보 입력·수정)
window.tkdBeltPicker=function(cur){
 var hit=find(cur);
 return '<div class="v9-beltgrid" role="group" aria-label="띠 선택">'+BELTS.map(function(b){
  var on=hit&&hit.key===b.key;
  return '<button type="button" class="v9-beltbtn'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="tkdPickBelt(this,\''+b.key+'\')"><i style="--b1:'+b.c[0]+';--b2:'+b.c[1]+'"></i><span>'+b.name+'</span></button>';
 }).join('')+'</div>';
};
window.tkdPickBelt=function(btn,key){
 var form=btn.closest('form'),sel=form&&form.elements.belt;if(!sel)return;
 sel.value=key;sel.dispatchEvent(new Event('change',{bubbles:true}));
 btn.parentNode.querySelectorAll('.v9-beltbtn').forEach(function(x){var on=x===btn;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
};
// 목록·표에 쓰는 작은 띠 표시
window.tkdBeltChip=function(v){
 var b=find(v);
 if(!v)return '<span class="tkd-belt-chip is-empty">미입력</span>';
 var c=b?b.c:['#e6e4df','#e6e4df'];
 return '<span class="tkd-belt-chip"><i style="--b1:'+c[0]+';--b2:'+c[1]+'"></i>'+esc(v)+'</span>';
};
// 도복 + 띠 그림 (v8.4: 🥋처럼 좁은 어깨, 아래로 내려온 소매)
var seq=0;
window.tkdBeltFigure=function(v,size){
 size=size||64;var b=find(v)||BELTS[0],c1=b.c[0],c2=b.c[1],id='tkdb'+(++seq);
 var hasWhite=(c1===C.white||c2===C.white),edge=hasWhite?'rgba(60,52,40,.24)':'rgba(0,0,0,.16)';
 var k1='#ffffff',k2='#eeebe4',kEdge='rgba(60,52,40,.16)';
 if(b.key==='품띠'){k1=C.red;k2=C.black;kEdge='none'}else if(b.key==='검은띠'){k1='#2b2b2b';k2='#1b1716';kEdge='none'}
 var body='M47 16 60 23 73 16 85 19 110 51 98 64 85 42 84 60 92 97 28 97 36 60 35 42 22 64 10 51 35 19Z';
 function half(n,a,c){return '<linearGradient id="'+id+n+'" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="'+a+'"/><stop offset=".5" stop-color="'+c+'"/></linearGradient>'}
 function ke(){return kEdge!=='none'?' stroke="'+kEdge+'" stroke-width=".8" stroke-linejoin="round"':''}
 return '<svg class="tkd-belt-figure" viewBox="0 0 120 120" width="'+size+'" height="'+size+'" role="img" aria-label="'+esc(b.key)+' 도복">'
 +'<defs>'
 +'<linearGradient id="'+id+'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ebe8e1"/></linearGradient>'
 +'<linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf7"/><stop offset="1" stop-color="#e0ddd4"/></linearGradient>'
 +'<linearGradient id="'+id+'s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>'
 +half('v',c1,c2)
 +'<clipPath id="'+id+'c"><path d="'+body+'"/></clipPath></defs>'
 // 몸판 + 아래로 내려온 소매
 +'<path d="'+body+'" fill="url(#'+id+'a)" stroke="rgba(60,52,40,.28)" stroke-width="1" stroke-linejoin="round"/>'
 +'<g clip-path="url(#'+id+'c)">'
 +'<path d="M73 16 85 19 110 51 98 64 85 42 84 60 92 97 46 97 52 60Z" fill="url(#'+id+'b)"/>'
 +'<path d="M73 16 52 60 46 97 42 97 48 60 69 16Z" fill="url(#'+id+'s)"/>'
 +'<path d="M35 42 36 22M85 42 84 22M22 64 10 51M98 64 110 51" stroke="rgba(60,52,40,.16)" stroke-width="1"/>'
 +'<rect x="28" y="68" width="64" height="4" fill="#000" opacity=".08"/>'
 +'</g>'
 // 깃
 +'<path d="M47 16 53 16 64 37 61 41Z" fill="'+k2+'"'+ke()+'/>'
 +'<path d="M67 16 73 16 52.5 59 46.5 59Z" fill="'+k1+'"'+ke()+'/>'
 +(b.key==='품띠'?'<path d="M70 16 73 16 52.5 59 49.5 59Z" fill="'+k2+'"/>':'')
 // 띠
 +'<rect x="35.5" y="58" width="49" height="10" fill="url(#'+id+'v)"/>'
 +'<rect x="35.5" y="58" width="49" height="10" fill="none" stroke="'+edge+'" stroke-width=".8"/>'
 // 꼬리
 +'<path d="M54.5 70 57.5 70 52.8 94.6 49.3 94Z" fill="'+c1+'"/><path d="M57.5 70 60.5 70 56.3 95.2 52.8 94.6Z" fill="'+c2+'"/>'
 +'<path d="M54.5 70 60.5 70 56.3 95.2 49.3 94Z" fill="none" stroke="'+edge+'" stroke-width=".8" stroke-linejoin="round"/>'
 +'<path d="M65.5 70 62.5 70 67.2 94.6 70.7 94Z" fill="'+c1+'"/><path d="M62.5 70 59.5 70 63.7 95.2 67.2 94.6Z" fill="'+c2+'"/>'
 +'<path d="M65.5 70 59.5 70 63.7 95.2 70.7 94Z" fill="none" stroke="'+edge+'" stroke-width=".8" stroke-linejoin="round"/>'
 // 매듭
 +'<rect x="53" y="56" width="14" height="16" rx="2" fill="url(#'+id+'v)" stroke="'+edge+'" stroke-width=".8"/>'
 +'<path d="M53 64 67 64" stroke="rgba(0,0,0,.18)" stroke-width=".7"/>'
 +'</svg>';
};

/* ---------- 2. 이모지 → 선 아이콘 ---------- */
var P={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
 award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 8 5-3 5 3-1.5-8"/>',
 sprout:'<path d="M12 21v-9"/><path d="M12 12C12 8 9.5 5 4 5c0 4 3 7 8 7z"/><path d="M12 14c0-3 2.5-6 8-6 0 3.5-3 6-8 6z"/>',
 megaphone:'<path d="m3 11 15-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
 chart:'<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
 settings:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
 alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 heart:'<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>'
};
var MAP={'🏠':'home','👥':'users','👨‍👩‍👦':'users','👤':'user','📅':'calendar','💳':'card','🏆':'award','🏅':'award','🌱':'sprout','📣':'megaphone','📢':'megaphone','🔗':'link','🛡️':'shield','🛡':'shield','📊':'chart','⚙️':'settings','⚙':'settings','⭐':'star','⚠️':'alert','⚠':'alert','✅':'check','⚡':'zap','🤖':'bulb','📝':'edit','💚':'heart','💌':'mail','✉':'mail','♙':'lock','☰':'menu','✕':'x'};
window.tkdIcon=function(name,size){var p=P[name];if(!p)return '';size=size||18;return '<svg class="tkd-ico" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var keys=Object.keys(MAP).sort(function(a,b){return b.length-a.length});
var RE=new RegExp('('+keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')\\uFE0F?','g');
var STRIP=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?(\u200D[\u{1F300}-\u{1FAFF}]\uFE0F?)*/gu;
// 아이콘 자리: 이모지 하나만 들어 있는 상자
var RE_T=new RegExp(RE.source),STRIP_T=new RegExp(STRIP.source,'u');
var SLOT='.icon,.emoji,.heroemoji,.childicon,.tkd-parent-promo-icon,.quickgrid span,#bottom b,.tkd-mobile-menu-grid span:first-child,.auth-field-icon,.tkd-mobile-menu-head button';
var SKIP={INPUT:1,TEXTAREA:1,SCRIPT:1,STYLE:1};
function fix(root){
 if(!root||root.nodeType!==1)return;
 root.querySelectorAll?root.querySelectorAll(SLOT).forEach(slot):0;
 if(root.matches&&root.matches(SLOT))slot(root);
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,list=[];
 while((n=w.nextNode()))if(STRIP_T.test(n.nodeValue)||RE_T.test(n.nodeValue))list.push(n);
 list.forEach(text);
}
function slot(el){
 var t=(el.textContent||'').trim();if(!t||el.querySelector('svg'))return;
 var m=MAP[t]||MAP[t.replace(/\uFE0F/g,'')];
 if(m){el.innerHTML=tkdIcon(m,20);el.classList.add('tkd-has-ico');}
 else if(STRIP_T.test(t)){el.textContent='';el.classList.add('tkd-ico-empty');}
}
function text(n){
 var p=n.parentNode;if(!p||SKIP[p.nodeName])return;
 var v=n.nodeValue;
 // 메뉴 버튼 맨 앞의 이모지는 아이콘으로, 그 밖의 문장 속 이모지는 지움
 if(p.closest&&p.closest('#nav button')){
  var m=v.match(/^\s*(\S+?)\uFE0F?\s/);var k=m&&(MAP[m[1]]||MAP[m[1].replace(/\uFE0F/g,'')]);
  if(k){var s=document.createElement('span');s.className='tkd-nav-ico';s.innerHTML=tkdIcon(k,18);p.insertBefore(s,n);v=v.slice(m[0].length);}
 }
 v=v.replace(RE,'').replace(STRIP,'').replace(/\u00a0/g,' ').replace(/^\s+/, p.firstChild===n?'':' ').replace(/\s{2,}/g,' ');
 if(p.nodeName==='OPTION'||p.nodeName==='TITLE')v=v.trim();
 n.nodeValue=v;
}
function start(){
 fix(document.body);
 new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(x){if(x.nodeType===1)fix(x);else if(x.nodeType===3&&x.parentNode)fix(x.parentNode)})})}).observe(document.body,{childList:true,subtree:true});
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
