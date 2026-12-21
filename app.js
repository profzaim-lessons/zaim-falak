(function(){
"use strict";
var HJ=window.HJ;
var MN=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
var GM=['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var CITY=null,DB=null,MODEL='odeh',LUN=29.530588861;
function $(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function pad(n){return (n<10?'0':'')+n;}
function dn(y,m,d){return Math.round(Date.UTC(y,m-1,d)/864e5);}
function fromDn(n){var t=new Date(n*864e5);return {y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()};}
var fmtCache={};
function maOff(ms){ // Maroc: GMT PERMANENT depuis le 20 sept 2026 01:00 UTC (decret 2.26.530, fin definitive de l'heure additionnelle, cg.gov.ma). Avant: GMT+1 sauf Ramadan (GMT+0).
  if(ms>=Date.UTC(2026,8,20,1))return 0;
  if(ms<Date.UTC(2026,2,22,2))return null;
  for(var k=1;k<=14;k++){var st=Date.UTC(2026,1,18)+k*354.3671*864e5;if(ms>=st-864e5&&ms<st+29*864e5)return 0;}
  return 60;}
function tzParts(ms,tz){
  if(tz.indexOf('FIX:')===0){var fo=+tz.slice(4),ft=new Date(ms+fo*60000);return {year:ft.getUTCFullYear(),month:ft.getUTCMonth()+1,day:ft.getUTCDate(),hour:ft.getUTCHours(),minute:ft.getUTCMinutes(),second:ft.getUTCSeconds()};}
  var maMode=false;if(tz.indexOf('MA:')===0){maMode=true;tz=tz.slice(3);}
  if(maMode&&(tz==='Africa/Casablanca'||tz==='Africa/El_Aaiun')){var mo=maOff(ms);if(mo!==null){var t=new Date(ms+mo*60000);return {year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate(),hour:t.getUTCHours(),minute:t.getUTCMinutes(),second:t.getUTCSeconds()};}}
  var f=fmtCache[tz]||(fmtCache[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
  var o={};f.formatToParts(new Date(ms)).forEach(function(p){if(p.type!=='literal')o[p.type]=+p.value;});
  if(o.hour===24)o.hour=0;return o;
}
function tzOff(ms,tz){var p=tzParts(ms,tz);return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(ms/1000)*1000)/60000;}
function localDn(ms,tz){var p=tzParts(ms,tz);return dn(p.year,p.month,p.day);}
function fT(ms,tz,sec){var p=tzParts(ms,tz);return pad(p.hour)+':'+pad(p.minute)+(sec?':'+pad(p.second):'');}
function fD(n,withWd){var x=fromDn(n);return (withWd?WD[(((n+4)%7)+7)%7]+' ':'')+x.d+' '+GM[x.m-1]+' '+x.y;}
function fDT(ms,tz){return fD(localDn(ms,tz),true)+' — '+fT(ms,tz,true);}
function msOfJD(j){return (j-2440587.5)*864e5;}
function jdOfMs(ms){return ms/864e5+2440587.5;}
function nf(x,d){return (x===null||x===undefined||isNaN(x))?'—':x.toFixed(d===undefined?2:d);}
function sgn(x){return (x<0)?'\u2212':'+';}
function hm(h){var s=h<0?'−':'';h=Math.abs(h);var H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0;}return s+H+' س '+M+' د';}
// ---- tabular Hijri (approximate, for anchoring only) ----
function tabJD(y,m,d){return d-1+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439.5;}
function tabFromDn(n){var jd=n+2440587.5;var y=Math.floor((jd-1948439.5)/354.367)+1;
  while(tabJD(y+1,1,1)<=jd)y++;while(tabJD(y,1,1)>jd)y--;
  var m=1;while(m<12&&tabJD(y,m+1,1)<=jd)m++;var d=Math.floor(jd-tabJD(y,m,1))+1;return {y:y,m:m,d:d};}
function kOf(y,m){return HJ.kNear(tabJD(y,m,1)-1.5);}
// ---- observation geometry ----
function sunsetDn(n){
  var tz=CITY.tz,lat=CITY.lat,lon=CITY.lon;
  var ms=n*864e5+12*3600000-tzOff(n*864e5+12*3600000,tz)*60000;
  var g=jdOfMs(ms)+0.25;
  var s=HJ.sunsetOnLocalDate? null:null;
  var jd=g;
  for(var i=0;i<40;i++){var a=HJ.sunAlt(jd,lat,lon).alt+0.8333,a2=HJ.sunAlt(jd+0.001,lat,lon).alt+0.8333,sl=(a2-a)/0.001;if(!sl)return null;var dj=-a/sl;if(Math.abs(dj)>0.3)dj=dj>0?0.3:-0.3;jd+=dj;if(Math.abs(dj)<1e-7)break;}
  var chk=HJ.sunAlt(jd,lat,lon).alt+0.8333;
  if(Math.abs(chk)>0.01)return null;
  if(HJ.sunAlt(jd+0.001,lat,lon).alt>HJ.sunAlt(jd-0.001,lat,lon).alt)return null;
  if(Math.abs(localDn(msOfJD(jd),tz)-n)>0)return null;
  return jd;
}
function conjBefore(jd){var k=Math.floor((jd-2451550.09766)/LUN),best=null,kk=null;for(var i=-1;i<=2;i++){var c=HJ.jdFromDate(HJ.conjunctionDate(k+i));if(c<=jd&&(best===null||c>best)){best=c;kk=k+i;}}return {jd:best,k:kk};}
function nextConj(jd){var k=Math.floor((jd-2451550.09766)/LUN);for(var i=-1;i<=3;i++){var c=HJ.jdFromDate(HJ.conjunctionDate(k+i));if(c>jd)return {jd:c,k:k+i};}}
function moonsetLag(jdS,lat,lon){
  var fast=null;
  function f(t){var q=HJ.moonTopo(t,lat,lon);return q.alt+0.5667+0.2725076*q.par;}
  (function(){})();
  // fast path: secant iteration from the typical lag (moon altitude is smooth over a few hours)
  (function(){var t0=jdS,f0=f(t0),t1=jdS+0.03,f1=f(t1);for(var it=0;it<10;it++){if(f1===f0)break;var t2=t1-f1*(t1-t0)/(f1-f0);if(Math.abs(t2-jdS)>0.35)break;t0=t1;f0=f1;t1=t2;f1=f(t1);if(Math.abs(f1)<2e-5&&f1===f1){var sl=(f1-f0)/(t1-t0);if(sl<0){fast=t1;}break;}}})();
  if(fast!==null)return {jd:fast,lag:(fast-jdS)*1440};
  var step=1/96,t,lo,hi,j;
  if(f(jdS)>=0){t=jdS;for(var i=0;i<44;i++){var t2=t+step;if(f(t2)<0){lo=t;hi=t2;for(j=0;j<14;j++){var mid=(lo+hi)/2;if(f(mid)>=0)lo=mid;else hi=mid;}return {jd:(lo+hi)/2,lag:((lo+hi)/2-jdS)*1440};}t=t2;}return {jd:null,lag:null};}
  t=jdS;for(var i2=0;i2<44;i2++){var t3=t-step;if(f(t3)>=0){lo=t3;hi=t;for(j=0;j<14;j++){var m2=(lo+hi)/2;if(f(m2)>=0)lo=m2;else hi=m2;}return {jd:(lo+hi)/2,lag:((lo+hi)/2-jdS)*1440};}t=t3;}
  return {jd:null,lag:null};
}
var EVC={};
function evening(n,conjJD){
  var key=CITY.key+'|'+n+'|'+Math.round(conjJD*1000);if(EVC[key])return EVC[key];
  var jdS=sunsetDn(n),r={dn:n,conj:conjJD};
  if(jdS===null){r.noSunset=true;EVC[key]=r;return r;}
  var lat=CITY.lat,lon=CITY.lon,ms=moonsetLag(jdS,lat,lon);
  var e=HJ.evalCrescent(jdS,conjJD,lat,lon);
  var tb=(ms.lag!==null&&ms.lag>0)?jdS+(4/9)*ms.lag/1440:jdS;
  var eb=HJ.evalCrescent(tb,conjJD,lat,lon);
  r.jdS=jdS;r.msS=msOfJD(jdS);r.moonset=ms.jd?msOfJD(ms.jd):null;r.lag=ms.lag;r.e=e;r.eb=eb;r.tb=msOfJD(tb);
  r.ageH=(jdS-conjJD)*24;r.illum=(1-Math.cos(e.elongG*Math.PI/180))/2*100;
  r.conjBeforeSunset=conjJD<jdS;
  r.sunDep=(r.moonset!==null)?(-HJ.sunAlt(jdOfMs(r.moonset),lat,lon).alt):null;
  r.models=MODELS.map(function(m){var x=m.f(r);if(x.cls==='y'&&e.elongG<=CLEAR_ELONG){x.cls='o';x.lvl=CAT.o;x.v+=' · لكن الاستطالة ≤ 10°';}return x;});
  EVC[key]=r;return r;
}
// verdict: cls 'y' possible naked eye, 'o' optical aid only, 'n' impossible/not met ; pass = naked-eye pass used for month start
var CAT={y:'الرؤية واضحة ومؤكدة',o:'الرؤية فيها شك وغموض',n:'الرؤية مستحيلة'};
var CLEAR_ELONG=10;
/* ===== معيار الأستاذ سفيان زعيم (المعيار المغربي): كل عتبة ومصدرها في هذا المكان وحده =====
   عمر الهلال يُعرض ولا يدخل الحكم: قرار «شرط قاطع أم مؤشر» لم يُحسم بعد (ageGates:false). */
var HISM='app3'; /* كل حساب الهجري والمناسبات والحكم يمر من هنا: معايير الأستاذ سفيان زعيم */
var HIS_RULE={
  elong:10,      // الاستطالة المحسوبة بـβ — الشرط المعتمد
  lagMin:48,     // المكث بالدقائق — ابن عبد الرازق المراكشي، العذب الزلال
  arcl:10,       // قوس النور بالدرجات — العلمي الحسني
  moonAlt:8,     // ارتفاع القمر بالدرجات — ابن عبد الرازق، العذب الزلال
  sunDep:8,      // قوس الرؤية بالتعريف المغربي: انخفاض الشمس تحت الأفق عند غروب القمر — ابن عبد الرازق
  ageH:24,       // عمر الهلال بالساعات — يُعرض فقط
  ageGates:false // هل عمر الهلال شرط قاطع؟ لم يُحسم
};
HIS_RULE.band=0.5;HIS_RULE.bandLag=5;
try{var _bd=parseFloat(localStorage.getItem('hjBandDeg'));if(isFinite(_bd)&&_bd>=0)HIS_RULE.band=_bd;}catch(e){}
try{var _bm=parseFloat(localStorage.getItem('hjBandMin'));if(isFinite(_bm)&&_bm>=0)HIS_RULE.bandLag=_bm;}catch(e){}
var HIS_SRC={elong:'الشرط المعتمد في التطبيق (الاستطالة المحسوبة بـβ)',lagMin:'ابن عبد الرازق المراكشي، العذب الزلال',arcl:'العلمي الحسني (نظمه في التوقيت، شرحه خربوش الإفراني)',moonAlt:'ابن عبد الرازق المراكشي، العذب الزلال',sunDep:'ابن عبد الرازق المراكشي، العذب الزلال (قوس الرؤية بالتعريف المغربي)',ageH:'البتاني/البيروني — يُعرض فقط'};
function R(id,pass,cls,v,val){return {id:id,pass:pass,cls:cls,lvl:CAT[cls],v:v,val:val};}
var MODELS=[
{id:'app3',n:'معيارك (الأستاذ سفيان زعيم): الاستطالة بـβ + المكث + قوس النور + ارتفاع القمر + قوس الرؤية',c:'خمسة ضوابط، ولكل عتبة مصدرها: الاستطالة المحسوبة بـβ أكبر من '+HIS_RULE.elong+'° (الشرط المعتمد) · المكث '+HIS_RULE.lagMin+' دقيقة (ابن عبد الرازق، العذب الزلال) · قوس النور '+HIS_RULE.arcl+'° (العلمي الحسني) · ارتفاع القمر '+HIS_RULE.moonAlt+'° (ابن عبد الرازق) · قوس الرؤية '+HIS_RULE.sunDep+'° بالتعريف المغربي: انخفاض الشمس تحت الأفق عند غروب القمر (ابن عبد الرازق). وعمر الهلال أكثر من '+HIS_RULE.ageH+' ساعة يُعرض ولا يدخل الحكم بعد.',s:'المعيار المغربي: العلمي الحسني وابن عبد الرازق المراكشي (العذب الزلال)',f:function(r){var el=r.e.elongG,lg=r.lag,arcl=r.e.ARCL,alt=r.e.alt,sd=r.sunDep;var bd=HIS_RULE.band,bm=HIS_RULE.bandLag;function st(v,t,band,strict){if(v===null||v===undefined||isNaN(v))return 0;if(strict?v>t+band:v>=t+band)return 2;if(v>=t-band)return 1;return 0;}var S=[['الاستطالة',st(el,HIS_RULE.elong,bd,true)],['المكث',st(lg,HIS_RULE.lagMin,bm,false)],['قوس النور',st(arcl,HIS_RULE.arcl,bd,false)],['ارتفاع القمر',st(alt,HIS_RULE.moonAlt,bd,false)],['قوس الرؤية',st(sd,HIS_RULE.sunDep,bd,false)]];var mn=2;S.forEach(function(x){if(x[1]<mn)mn=x[1];});var no=S.filter(function(x){return x[1]===0;}).map(function(x){return x[0];});var qq=S.filter(function(x){return x[1]===1;}).map(function(x){return x[0];});var v=(mn===2)?'يُرى الهلال: الضوابط الخمسة متحققة بفارق عن العتبة':((mn===1)?('مشكوك فيه: '+qq.join('، ')+' داخل هامش الشك'):('غير مرئي: '+no.join('، ')+' دون العتبة'));var cls=(mn===2)?'y':((mn===1)?'o':'n');var all=(mn===2);return R('app3',all,cls,v,'الاستطالة بـβ '+nf(el,2)+'°/'+HIS_RULE.elong+'°، المكث '+nf(lg,0)+'/'+HIS_RULE.lagMin+' د، قوس النور '+nf(arcl,2)+'°/'+HIS_RULE.arcl+'°، ارتفاع القمر '+nf(alt,2)+'°/'+HIS_RULE.moonAlt+'°، قوس الرؤية (مغربي) '+nf(sd,2)+'°/'+HIS_RULE.sunDep+'°، عمر الهلال '+nf(r.ageH,1)+' س (يُعرض فقط)، هامش الشك ±'+nf(bd,1)+'° و±'+nf(bm,0)+' د');}},{id:'conj',n:'الاقتران قبل الغروب',c:'العتبة: يقع الاقتران (القمر الجديد) قبل غروب الشمس في المكان. إن لم يقع فالرؤية مستحيلة.',s:'معيار فلكي بسيط، شرط لازم لا كافٍ',
 f:function(r){var ok=r.conjBeforeSunset;return R('conj',ok,ok?'y':'n',ok?'الاقتران قبل الغروب':'الاقتران بعد الغروب',(r.ageH<0?'قبل الاقتران بـ ':'عمر القمر ')+hm(Math.abs(r.ageH)));}},
{id:'uq',n:'أم القرى (الشرط المنشور)',c:'العتبة: الاقتران قبل الغروب، وغروب القمر بعد غروب الشمس (المكث > 0).',s:'التقويم السعودي أم القرى؛ هنا تطبيق الشرط على المدينة المختارة وليس جدول التقويم الرسمي',
 f:function(r){var ok=r.conjBeforeSunset&&r.lag!==null&&r.lag>0;return R('uq',ok,ok?'y':'n',ok?'الشرطان متحققان':'الشرطان غير متحققين','المكث '+nf(r.lag,0)+' د');}},
{id:'danjon',n:'حد دانجون',c:'العتبة: الاستطالة ≥ 7° (قوس النور) في قراءة دانجون 1932. أقل من ذلك تستحيل رؤية الهلال بالعين المجردة. شرط لازم لا كافٍ. (المعيار الرباعي أعلاه يعتمد 6.4° وفق عودة 2004.)',s:'أندريه دانجون 1932، ومراجعة Ilyas وGuessoum',
 f:function(r){var el=r.e.elongG,ok=el>=7;return R('danjon',ok,ok?'o':'n',ok?'فوق حد دانجون: الرؤية غير مستبعدة':'دون حد دانجون',' الاستطالة '+nf(el,2)+'°');}},
{id:'istanbul',n:'إسطنبول 1978',c:'العتبة: ارتفاع القمر ≥ 5° والاستطالة ≥ 8° عند الغروب (القراءة الشائعة؛ بعض المراجع تذكرهما بأو).',s:'مؤتمر تحديد بدايات الأشهر القمرية، إسطنبول 1978',
 f:function(r){var ok=r.e.alt>=5&&r.e.elongG>=8;var near=!ok&&r.e.elongG>=7&&r.e.alt>0;return R('istanbul',ok,ok?'y':(near?'o':'n'),ok?'العتبتان متحققتان':(near?'دون المعيار، فوق حد دانجون':'دون المعيار'),'الارتفاع '+nf(r.e.alt,2)+'°، الاستطالة '+nf(r.e.elongG,2)+'°');}},
{id:'mabims',n:'مابيمس الجديد 2021',c:'العتبة: ارتفاع ≥ 3° واستطالة ≥ 6.4° عند الغروب.',s:'وزراء الشؤون الدينية في بروناي وإندونيسيا وماليزيا وسنغافورة 2021 (BRIN)',
 f:function(r){var ok=r.e.alt>=3&&r.e.elongG>=6.4;var near=!ok&&r.e.elongG>=6&&r.e.alt>0;return R('mabims',ok,ok?'y':(near?'o':'n'),ok?'العتبتان متحققتان':(near?'دون المعيار بقليل':'دون المعيار'),'الارتفاع '+nf(r.e.alt,2)+'°، الاستطالة '+nf(r.e.elongG,2)+'°');}},
{id:'yallop',n:'يالوب 1997 (q)',c:'q = (ARCV − (11.8371 − 6.3226W + 0.7319W² − 0.1018W³)) / 10 عند الزمن الأفضل. A: q > 0.216 · B: > −0.014 · C: > −0.160 · D: > −0.232 · E: > −0.293 · F: أقل.',s:'B. D. Yallop، NAO Technical Note 69 (1997)',
 f:function(r){var q=r.eb.q,z=HJ.yallopZone(q),ok=(z==='A'||z==='B');var cls=z==='A'?'y':((z==='B'||z==='C'||z==='D')?'o':'n');
  var txt={A:'سهلة بالعين المجردة',B:'بالعين المجردة في ظروف مثالية',C:'قد تحتاج منظارًا لإيجاد الهلال',D:'بالمنظار فقط',E:'لا تُرى حتى بالمنظار',F:'دون حد دانجون'}[z];
  return R('yallop',ok,cls,'المنطقة '+z+': '+txt,'q = '+nf(q,3));}},
{id:'odeh',n:'عودة 2004 (V) — المناطق A–D',c:'V = ARCV − (7.1651 − 6.3226W + 0.7319W² − 0.1018W³) عند الزمن الأفضل (الغروب + 4/9 المكث). ARCV = ارتفاع القمر − ارتفاع الشمس (ظاهريان، بلا انكسار)، ARCL = الزاوية بين القمر والشمس من موقع الراصد، W = عرض الهلال بالدقائق القوسية = نصف قطر القمر × (1 − cos ARCL). التصنيف: A إذا V ≥ 5.65 (بالعين المجردة) · B إذا 2 ≤ V < 5.65 (بآلة بصرية وقد تُرى بالعين) · C إذا −0.96 ≤ V < 2 (بآلة بصرية فقط) · D إذا V < −0.96 (لا تُرى حتى بآلة).',s:'M. Sh. Odeh، New Criterion for Lunar Crescent Visibility، Experimental Astronomy 18 (2004) 39–64', f:function(r){var eb=r.eb,V=eb.V,arcl=eb.ARCL,arcv=eb.ARCV,W=eb.W;var q=(arcv-(11.8371-6.3226*W+0.7319*W*W-0.1018*W*W*W))/10;var z=(V>=5.65)?'A':((V>=2)?'B':((V>=-0.96)?'C':'D'));var cls=(z==='A'||z==='B')?'y':(z==='C'?'o':'n');var ok=(z==='A'||z==='B');var txt={A:'بالعين المجردة',B:'بآلة بصرية وقد تُرى بالعين',C:'بآلة بصرية فقط',D:'لا تُرى حتى بآلة'}[z];var out=R('odeh',ok,cls,'المنطقة '+z+': '+txt+' — قوس الرؤية '+nf(arcv,2)+'° · قوس النور '+nf(arcl,2)+'° · عرض الهلال '+nf(W,2)+'′','V = '+nf(V,2)+' · q = '+nf(q,3));out.lvl=(z==='A'||z==='B')?'يُرى':(z==='C'?'مشكوك فيه':'غير مرئي');return out;}}];
function modelById(id){return MODELS.filter(function(m){return m.id===id;})[0]||MODELS[MODELS.length-1];}
function modelPass(r,id){var x=r.models.filter(function(m){return m.id===id;})[0];return x&&x.pass;}
// month start for tabular (y,m)
var MSC={};
function monthStart(y,m,mid){
  var key=CITY.key+'|'+y+'|'+m+'|'+mid;if(MSC[key])return MSC[key];
  var k=kOf(y,m),cj=HJ.jdFromDate(HJ.conjunctionDate(k)),cms=msOfJD(cj);
  var d1=localDn(cms,CITY.tz),e1=evening(d1,cj);
  if(!e1.noSunset&&cj>e1.jdS)d1+=1;
  var evs=[],start=null,i;
  for(i=0;i<3;i++){var e=evening(d1+i,cj);evs.push(e);if(start===null&&!e.noSunset&&modelPass(e,mid))start=d1+i+1;}
  if(start===null)start=d1+3;
  var r={y:y,m:m,k:k,conj:cj,conjMs:cms,evs:evs,start:start,obsDn:start-1};MSC[key]=r;return r;
}
var CSS='<style>.inds{display:block;margin:10px 0 6px}.indh{font-size:13px;color:#f3d27a;font-weight:700;margin:2px 0 4px}.indl{margin:0 18px 6px 0;padding:0;font-size:12.5px;color:#c3d0ee;line-height:1.75}.indl li{margin:2px 0}.indn{font-size:12.5px;color:#e8ecf6;background:#ffffff0d;border-radius:10px;padding:6px 8px;margin:4px 0;line-height:1.7}.indv{font-size:13px;font-weight:700;padding:4px 0 2px}.indv.y{color:#7ee2a8}.indv.o{color:#ffd166}.indv.n{color:#ff8a8a}.ind{border:1px solid #ffffff1a;border-radius:14px;padding:8px 8px 2px;background:#ffffff08;margin:8px 0;overflow:visible}.ind svg{display:block;width:100%;height:auto}.glb{border:1px solid rgba(212,175,55,.4);background:#ffffff0d;color:#f3d27a;border-radius:18px;padding:8px 12px;font:inherit;font-size:12.5px;font-weight:700}.hj .fm div{white-space:pre-wrap;overflow-wrap:normal;word-break:normal}.hj .fm bdi,.hj .ph bdi{white-space:nowrap}.hj .fm{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.hj .ph bdi{unicode-bidi:isolate}.hj .lg{background:rgba(243,210,122,.07);border:1px solid rgba(243,210,122,.22);border-radius:10px;padding:6px 10px;margin:8px 0}.hj .lgt{font-size:12.5px;color:#f3d27a;font-weight:700;margin-bottom:2px}.hj .lgr{font-size:12.5px;line-height:1.9;color:#e9eef0;border-top:1px dashed rgba(255,255,255,.08);padding:2px 0}.hj .lgr:first-of-type{border-top:0}.hj .lgs{display:inline-block;min-width:34px;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;color:#ffe9a8;font-weight:700;background:rgba(255,255,255,.07);border-radius:6px;padding:0 6px;margin-left:6px}.hj .lgv{color:#9ff0c0;font-family:ui-monospace,Menlo,Consolas,monospace}@keyframes hjdraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes hjrot{from{transform:rotate(0)}to{transform:rotate(var(--a))}}@keyframes hjfade{from{opacity:0}to{opacity:1}}@keyframes hjpop{0%{opacity:0;transform:scale(.2)}70%{transform:scale(1.25)}100%{opacity:1;transform:scale(1)}}@keyframes hjsx{from{transform:scaleX(.05);opacity:.2}to{transform:scaleX(1);opacity:1}}@keyframes hjrise{from{transform:translateY(var(--dy));opacity:.3}to{transform:translateY(0);opacity:1}}.an-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:hjdraw 1.6s ease-out .2s both}.an-rot{animation:hjrot 2s cubic-bezier(.3,.7,.3,1) .2s both}.an-fade{animation:hjfade 1s ease-out 1.2s both}.an-pop{transform-box:fill-box;transform-origin:center;animation:hjpop .9s ease-out 1.3s both}.an-sx{animation:hjsx 1.4s ease-out .2s both}.an-rise{animation:hjrise 1.8s ease-out .2s both}@media (prefers-reduced-motion:reduce){.an-draw,.an-rot,.an-fade,.an-pop,.an-sx,.an-rise{animation:none}}'+'<style>.hj{overflow-wrap:anywhere;word-break:break-word;max-width:100vw}.hj pre,.hj .card{overflow-wrap:anywhere;max-width:100%}.hj details.pf{margin:2px 0 6px}.hj details.pf summary{display:inline-block;font-size:11.5px;color:#1b1300;background:linear-gradient(135deg,#f3d27a,#b98a1f);border-radius:12px;padding:2px 10px;cursor:pointer;list-style:none}.hj details.pf summary::-webkit-details-marker{display:none}.hj .pfb{background:rgba(0,0,0,.28);border:1px solid rgba(243,210,122,.25);border-radius:12px;padding:8px 10px;margin-top:6px}.hj .ph{font-size:13px;line-height:2;color:#e9eef0;margin:4px 0}.hj .fm{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.85;color:#ffe9a8;background:rgba(255,255,255,.05);border-radius:8px;padding:6px 8px;margin:6px 0;text-align:left;overflow-x:auto}#pg-hijri{padding-bottom:20px}.hj{padding:0 14px;position:relative;z-index:1}.hj .card{background:rgba(10,20,28,.86);border:1px solid rgba(212,175,55,.3);border-radius:14px;padding:12px;margin:10px 0;color:#e9eef0}.hj h4{margin:0 0 8px;color:#e8c76a;font-size:15px}.hj label{display:block;font-size:12px;color:#e8c76a;margin:6px 2px 3px;font-weight:700}.hj select,.hj input{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(212,175,55,.45);background:rgba(8,16,22,.9);color:#fff;font:inherit;font-size:14px}.hj .row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hj .warn{background:rgba(200,120,30,.16);border:1px solid rgba(240,160,60,.5);border-radius:12px;padding:10px;font-size:12.5px;line-height:1.85;color:#ffe2b8}.hj .kv{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:13.5px}.hj .kv b{color:#fff;text-align:left;direction:ltr;unicode-bidi:plaintext}.hj .kv span{color:#b9c6cc}.hj .m{border-top:1px dashed rgba(212,175,55,.3);margin-top:8px;padding-top:8px;overflow-x:clip}.hj .m .t{font-weight:800;font-size:13.5px;color:#fff}.hj .m .sm{display:block;max-width:100%;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.75;margin-top:3px;text-align:right}.hj .chip{display:inline-block;border-radius:20px;padding:2px 9px;font-size:12px;font-weight:700;margin:3px 0}.hj .y{background:rgba(40,160,90,.25);color:#9ff0c0}.hj .o{background:rgba(230,170,40,.25);color:#ffd98a}.hj .n{background:rgba(220,70,70,.25);color:#ffb3b3}.hj .sm{font-size:11.5px;color:#9fb0b8;line-height:1.7}.hj button.b{background:linear-gradient(135deg,#d4af37,#a9801d);color:#1a1200;border:0;border-radius:10px;padding:10px 14px;font:inherit;font-weight:800;cursor:pointer}.hj .two{display:grid;grid-template-columns:1fr;gap:8px}.hj details summary{cursor:pointer;color:#e8c76a;font-weight:700}.hj pre{white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.9;margin:6px 0}.hj .st{font-size:15px;font-weight:800;color:#f0d68a}.hj .sres{margin-top:4px}.hj .sres button{display:block;width:100%;text-align:start;background:rgba(255,255,255,.06);border:1px solid rgba(212,175,55,.3);border-radius:10px;padding:9px 11px;margin:4px 0;color:#fff;font:inherit;font-size:13.5px;cursor:pointer}.hj .sres button b{color:#f3d27a}.hj .sres .sm{padding:2px}.hj .curcity{background:rgba(212,175,55,.1);border:1px solid rgba(212,175,55,.35);border-radius:10px;padding:8px 10px;margin-top:8px;font-size:13.5px;color:#ffe9a8}.hj .curcity b{color:#fff}.hj .vlab{font-size:12.5px;color:#e8c76a;font-weight:700;margin-bottom:6px}.hj .vbig{font-size:19px;font-weight:800;padding:11px 8px;border-radius:14px;text-align:center;margin:4px 0 6px}.hj .vbig.y{background:rgba(40,160,90,.28);color:#9ff0c0;border:1px solid rgba(40,160,90,.55)}.hj .vbig.o{background:rgba(230,170,40,.24);color:#ffd98a;border:1px solid rgba(230,170,40,.5)}.hj .vbig.n{background:rgba(220,70,70,.24);color:#ffb3b3;border:1px solid rgba(220,70,70,.5)}.hj .vsub{text-align:center;font-size:12.5px;color:#b9c6cc;margin:0 0 8px;line-height:1.8}.hj details.dsec{border:1px solid rgba(212,175,55,.25);border-radius:12px;margin:8px 0;background:rgba(0,0,0,.18)}.hj details.dsec>summary{padding:11px 12px;font-size:13.5px;font-weight:800;color:#e8c76a}.hj details.dsec>.db{padding:0 6px 10px}.hj .calnav{display:flex;align-items:center;gap:8px;margin:6px 0}.hj .calnav button{flex:0 0 auto;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.12);color:#f3d27a;border-radius:10px;padding:8px 14px;font:inherit;font-weight:800;cursor:pointer;font-size:15px}.hj .calnav .t{flex:1;text-align:center;font-weight:800;font-size:15px;color:#fff}.hj .cseg{display:flex;gap:6px;margin:2px 0 8px}.hj .cseg button{flex:1;border:1px solid rgba(212,175,55,.35);background:transparent;color:#d8e0f5;border-radius:20px;padding:8px;font:inherit;font-weight:700;cursor:pointer}.hj .cseg button.on{background:linear-gradient(135deg,#f3d27a,#b98a1f);color:#1b1300;border-color:transparent}.hj table.cal{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed}.hj table.cal th{font-size:10.5px;color:#e8c76a;padding:4px 0;font-weight:700}.hj table.cal td{position:relative;overflow:hidden;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07);border-radius:9px;padding:5px 1px;text-align:center;vertical-align:top;cursor:pointer}.hj table.cal td.off{opacity:.3;cursor:default;background:transparent}.hj table.cal td .g{display:block;font-size:14px;font-weight:800;color:#fff;line-height:1.3}.hj table.cal td .h{display:block;font-size:9px;color:#b9c6cc;line-height:1.4}.hj table.cal td.today{border-color:#f3d27a;box-shadow:0 0 0 1px #f3d27a inset}.hj table.cal td.h1 .h{color:#ffd98a;font-weight:800}.hj table.cal td.occ .h{color:#ffe9a8}.hj table.cal td.occ::after{content:"";position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:5px;height:5px;border-radius:50%;background:#f3d27a}.hj table.cal td:active{background:rgba(243,210,122,.18)}.hj .occl{font-size:11.5px;color:#ffd98a;margin-top:8px;line-height:1.9}</style>';
function cityHtml(){return '<div class="hj" id="hjPickI"><div class="card"><h4>1) المكان: الدولة والمدينة</h4><label>الدولة</label><select id="hjCo"></select><label>المدينة</label><select id="hjCi"></select><div class="hjsearch" style="margin-top:10px"><label>ابحث عن مدينة أو قرية (بالعربية أو بالحروف اللاتينية)</label><input id="hjCs" type="text" autocomplete="off" placeholder="مثال: مراكش أو Marrakesh"><div class="sres" id="hjSres"></div><div class="curcity" id="hjCur"></div></div><div id="hjTzBadge" style="margin-top:8px;padding:8px 12px;border-radius:12px;background:#1c2c6e;border:1px solid #d4af37;color:#f3d27a;font-weight:700;font-size:15px"></div><div class="sm" id="hjCinfo" style="margin-top:6px"></div><label>توقيت العرض (الساعة المستعملة)</label><select id="hjTz"></select><div class="sm" id="hjTzInfo" style="margin-top:4px;line-height:1.8"></div><details style="margin-top:8px"><summary class="sm" style="cursor:pointer;color:#f3d27a">النموذج المعتمد لبداية الشهر (متقدم)</summary><select id="hjMo"></select></details></div></div>';}
// ---- «الإثبات الرياضي»: physics + mathematics derivations with the live values plugged in ----
function pfCtx(e){
  var lat=CITY.lat,lon=CITY.lon,s=HJ.sunAlt(e.jdS,lat,lon),m=HJ.moonTopo(e.jdS,lat,lon);
  var gm=HJ.gmst(e.jdS),Hs=((gm+lon-s.ra)%360+360)%360,Hm=((gm+lon-m.geoRa)%360+360)%360;
  return {lat:lat,lon:lon,s:s,m:m,gm:gm,Hs:Hs,Hm:Hm,dT:HJ.deltaT(2000+(e.jdS-2451545)/365.25),pi:m.par*60,sd:0.2725076*m.par*60};
}
var LTRRE=/[A-Za-z0-9\u03b1-\u03c9\u0391-\u03a9\u2609\u263e\u2080-\u209c\u1d62\u2070-\u2079\u00b2\u00b3\u2032\u2033\u00b0\u00b7=+\u2212\u00d7\/()\[\],.:\u2265\u2264\u2248\u2192\u2190\u21d2|_\- ]+/g;
function iso(t){return t.split(/(<[^>]+>)/).map(function(x){return x.charAt(0)==='<'?x:isoT(x);}).join('');}
function isoT(t){return t.replace(LTRRE,function(m){var mm=m.match(/^([ :,.]*)([\s\S]*?)([ :,.]*)$/),lead=mm[1],tr=mm[2],trail=mm[3];while(tr.charAt(0)===')'){lead+=')';tr=tr.slice(1);}while(tr.charAt(tr.length-1)==='('){trail='('+trail;tr=tr.slice(0,-1);}if(!/[A-Za-z0-9\u03b1-\u03c9\u0391-\u03a9\u2609\u263e]/.test(tr)||tr.length<2)return m;if(/^[0-9.,:\- ]+$/.test(tr)&&tr.length<4)return m;return lead+'<bdi dir="ltr">'+tr+'</bdi>'+trail;});}
function isoS(t){return t.replace(LTRRE,function(m){var mm=m.match(/^([ :,.]*)([\s\S]*?)([ :,.]*)$/),lead=mm[1],tr=mm[2],trail=mm[3];if(!/[A-Za-z0-9\u03b1-\u03c9\u0391-\u03a9\u2609\u263e]/.test(tr))return m;return lead+'\u2066'+tr+'\u2069'+trail;});}
function F(t){return '<div class="fm">'+t.split('\n').map(function(l){return (/^[\u0600-\u06ff]/.test(l)&&l.indexOf('=')<0)?'<div dir="rtl" style="text-align:right;white-space:normal">'+iso(l)+'</div>':'<div dir="ltr">'+l+'</div>';}).join('')+'</div>';}
function P(t){return '<div class="ph" dir="rtl">'+iso(t)+'</div>';}
var PF={
sunset:function(e,c){var cosH0=(Math.sin(-0.8333*Math.PI/180)-Math.sin(c.lat*Math.PI/180)*Math.sin(c.s.dec*Math.PI/180))/(Math.cos(c.lat*Math.PI/180)*Math.cos(c.s.dec*Math.PI/180));
 return P('<b>الفيزياء:</b> الغروب هو لحظة بلوغ الحافة العليا لقرص الشمس الأفق الظاهري. الغلاف الجوي ينكسر الضوء فيرفع الصورة بنحو 34′ عند الأفق، ونصف قطر القرص الظاهري نحو 16′، فالمركز الهندسي يكون عند h₀ = −(34′+16′) = −0.8333°.')
 +P('<b>الرياضيات:</b> من المثلث الكروي نحصل على ارتفاع الشمس h بدلالة الزاوية الساعية H، ثم نحل المعادلة h(t) = h₀ بطريقة نيوتن:')
 +F('sin h = sin φ·sin δ + cos φ·cos δ·cos H\nH = GAST + λ − α\nt ← t − (h(t) − h₀) / (dh/dt)\ndh/dt = −cos φ·cos δ·sin H·ω')
 +P('حيث ω هي سرعة دوران الأرض، وتساوي 15.0411 درجة في الساعة.')
 +F('φ = '+nf(c.lat,4)+'°, λ = '+nf(c.lon,4)+'°E\nα☉ = '+nf(c.s.ra,4)+'°, δ☉ = '+nf(c.s.dec,4)+'°\nGAST = '+nf(c.gm,4)+'°  ⇒  H = GAST+λ−α☉ = '+nf(c.Hs,4)+'°\nsin h = sin('+nf(c.lat,3)+'°)sin('+nf(c.s.dec,3)+'°) + cos('+nf(c.lat,3)+'°)cos('+nf(c.s.dec,3)+'°)cos('+nf(c.Hs,3)+'°) = '+nf(Math.sin(c.s.alt*Math.PI/180),6)+'\nh = '+nf(c.s.alt,4)+'°  (target h₀ = −0.8333°)\ncos H₀ (hour angle at sunset) = (sin h₀ − sin φ sin δ)/(cos φ cos δ) = '+nf(cosH0,5)+'\nsunset = '+fT(e.msS,CITY.tz,true)+' (local legal time), ΔT = '+nf(c.dT,1)+' s');},
moonset:function(e,c){var h0=-0.5667-0.2725076*c.m.par;
 return P('<b>الفيزياء:</b> القمر قريب (نحو 384 ألف كم) فلقرصه اختلاف منظر أفقي π = arcsin(Rₑ/r) ≈ 0.95° يخفض موضعه المرئي عن الموضع المركزي بالأرض. نصف القطر الظاهري s = 0.2725076·π، والانكسار 34′. القمر يغرب حين تبلغ حافته العليا الأفق: h₀ = −34′ − s.')
 +P('<b>الرياضيات:</b> نحسب الارتفاع المرصدي للقمر h′ بعد تصحيح اختلاف المنظر (Meeus ch.40) ثم نحل h′(t) = h₀ بتقسيم المجال على نصفين (30 تكرارًا، دقة أفضل من 10⁻⁹ يوم).')
 +F('r = '+nf(c.m.r,3)+' Rₑ ⇒ π = arcsin(1/r) = '+nf(c.m.par,4)+'° = '+nf(c.pi,2)+'′\ns = 0.2725076·π = '+nf(c.sd,2)+'′\nh₀ = −0.5667° − s = '+nf(h0,4)+'°\nmoonset = '+(e.moonset?fT(e.moonset,CITY.tz,true):'—'));},
lag:function(e,c){return P('<b>الفيزياء:</b> القمر يدور حول الأرض شرقًا بنحو 13.18°/يوم، والأرض تدور تحت الأفق بنحو 360.99°/يوم نجميًا، فيتأخر غروب القمر عن اليوم السابق بنحو 50 دقيقة في المتوسط (24 ساعة·13.18/(360+13.18−0.99) تقريبًا). كلما ازداد القمر شرقًا عن الشمس (استطالة أكبر) ازداد المكث، وهو لذلك مؤشر على بعد القمر عن الشمس وعلى ارتفاعه وقت الغروب.')
 +P('<b>الرياضيات:</b> المكث هو الفرق بين وقتي الغروب. والتقدير الأولي من فرق موقعي القمر والشمس على الكرة السماوية:')
 +F('Δt = t_moonset − t_sunset\nΔt ≈ (α☾ − α☉) / 15.04   (approx.)')
 +P('أما الحساب الفعلي فيجد غروب كلٍّ منهما على حدة بدقة.')
 +F('t_sunset = '+fT(e.msS,CITY.tz,true)+'\nt_moonset = '+(e.moonset?fT(e.moonset,CITY.tz,true):'—')+'\nΔt = '+nf(e.lag,2)+' min\nestimate = (α☾−α☉)/15.04 = ('+nf(c.m.geoRa-c.s.ra,3)+'°)/15.04 س = '+nf((((c.m.geoRa-c.s.ra)+540)%360-180)/15.0411*60,1)+' دقيقة (بدون تصحيح الميل)');},
conj:function(e,c){var k=HJ.kNear(e.conj);return P('<b>الفيزياء:</b> الاقتران لحظة تساوي خط الطول الإكليلي الظاهري للقمر والشمس (λ☾ = λ☉) أي حين يقعان على نفس خط الطول السماوي، والقمر مظلم الوجه المرئي. الاقتران حدث هندسي مستقل عن المكان (جيوسنتري).')
 +P('<b>الرياضيات:</b> تقدير أولي بخوارزمية Meeus الواردة في الفصل 49 ثم تصحيح بطريقة نيوتن (5 تكرارات):')
 +F('JDE = 2451550.09766 + 29.530588861·k + periodic terms\nf(t) = λ☾(t) − λ☉(t) = 0\nf′ = 12.1907°/day\nUT = TT − ΔT')
 +P('القمر λ☾ من نظرية ELP/MPP02 والشمس λ☉ من VSOP87D، مع الاضطراب النتوئي Δψ والزيغ الضوئي للشمس وزمن الضوء للقمر.')
 +F('k = '+k+'   (lunation number since 2000-01-06)\nλ☾ − λ☉ = 0 ⇒ t_conj = '+fDT(msOfJD(e.conj),CITY.tz)+'\nΔT = '+nf(c.dT,1)+' s (TT − UT)');},
age:function(e,c){return P('<b>الفيزياء:</b> عمر الهلال هو الزمن المنقضي منذ الاقتران؛ كلما زاد زادت الاستطالة (القمر يبتعد عن الشمس 0.508″/ث = 12.19°/يوم) فيزداد الجزء المضاء.')
 +P('<b>الرياضيات:</b> عمر الهلال بالساعات، ثم تقدير الاستطالة منه (هندسيًا، دون أثر الميل واختلاف المنظر):')
 +F('A = t_sunset − t_conj\nELONG ≈ 12.19° × A / 24')
 +F('A = t_sunset − t_conj = '+nf(e.ageH,3)+' h = '+hm(e.ageH)+'\nELONG ≈ 12.19°·'+nf(e.ageH/24,3)+' = '+nf(12.19*e.ageH/24,2)+'°  (الفعلي '+nf(e.e.elongG,2)+'°)');},
alt:function(e,c){var dec=c.m.dec;return P('<b>الفيزياء:</b> الارتفاع زاوية جسم فوق الأفق المحلي. الأرض كروية مفلطحة (f = 1/298.257) والقمر قريب فيجب تصحيح اختلاف المنظر اليومي: الراصد على سطح الأرض لا في مركزها، فيُرى القمر أخفض بنحو π·cos h ≤ 0.95°.')
 +P('<b>الرياضيات:</b> نحوّل موضع القمر من مركز الأرض إلى موضع الراصد على السطح بثلاث خطوات:')
 +F('(1) u = arctan(0.99664719·tan φ)\n    ρ·cos φ′ = cos u\n    ρ·sin φ′ = 0.99664719·sin u\n(2) tan Δα = −ρcosφ′·sin π·sin H / (cos δ − ρcosφ′·sin π·cos H)\n    δ′ = atan2[(sin δ − ρsinφ′·sin π)·cos Δα , cos δ − ρcosφ′·sin π·cos H]\n(3) H′ = H − Δα\n    sin h = sin φ·sin δ′ + cos φ·cos δ′·cos H′')
 +F('الإحداثيات الجيومركزية للقمر: α = '+nf(c.m.geoRa,4)+'°, δ = '+nf(c.m.geoDec,4)+'°\nH = '+nf(c.Hm,4)+'°, π = '+nf(c.m.par,4)+'°\nالمرصدية: α′ = '+nf(c.m.ra,4)+'°, δ′ = '+nf(c.m.dec,4)+'°\nh = '+nf(e.e.alt,3)+'°   (geometric, no refraction)');},
az:function(e,c){var H=Hp(c),ph=c.lat*Math.PI/180,dl=c.m.dec*Math.PI/180,hr=H*Math.PI/180,t1=-Math.sin(hr),t2=Math.tan(dl)*Math.cos(ph),t3=Math.sin(ph)*Math.cos(hr),bt=t2-t3,Ac=((Math.atan2(t1,bt)*180/Math.PI)+360)%360;
 return P('<b>الفيزياء:</b> السمت زاوية الاتجاه الأفقي للقمر من الشمال (0°) نحو الشرق (90°) ثم الجنوب (180°) ثم الغرب (270°). وقت غروب الشمس يقع الهلال غالبًا قرب سمت الشمس (غربًا).')
 +P('<b>الرياضيات:</b> نحسب الزاوية بدالة atan2 من ثلاثة أرقام شرحناها في الجدول أسفل الرسم: خط عرض مدينتك، وميل القمر، والزاوية الساعية. القانون:')
 +F('A = atan2( −sin H′ ,\n        tan δ′·cos φ − sin φ·cos H′ )')
 +P('<b>نعوّض الأرقام الفعلية:</b>')
 +F('H′ = '+nf(H,2)+'°\nδ′ = '+nf(c.m.dec,2)+'°\nφ = '+nf(c.lat,2)+'°\n−sin H′ = −sin('+nf(H,2)+'°) = '+nf(t1,4)+'\ntan δ′·cos φ = tan('+nf(c.m.dec,2)+'°)·cos('+nf(c.lat,2)+'°) = '+nf(t2,4)+'\nsin φ·cos H′ = sin('+nf(c.lat,2)+'°)·cos('+nf(H,2)+'°) = '+nf(t3,4)+'\ndenominator = '+nf(t2,4)+' − ('+nf(t3,4)+') = '+nf(bt,4)+'\nA = atan2('+nf(t1,4)+' , '+nf(bt,4)+') = '+nf(Ac,3)+'°\nA (app value) = '+nf(e.e.az,3)+'°');},
elong:function(e,c){return P('<b>الفيزياء:</b> الاستطالة ψ هي الزاوية بين اتجاهي الشمس والقمر من مركز الأرض؛ هي التي تحدد طور القمر (زاوية الطور i تساوي 180° ناقص ψ). عند استطالة أقل من 7° (حد دانجون) يضيق الهلال حتى يتعذر رؤيته بالعين المجردة.')
 +P('<b>الرياضيات:</b> قانون جيب التمام الكروي:')
 +F('cos ψ = sin δ₁·sin δ₂ + cos δ₁·cos δ₂·cos(α₁ − α₂)')
 +F('cos ψ = sin('+nf(c.m.geoDec,3)+'°)sin('+nf(c.s.dec,3)+'°) + cos('+nf(c.m.geoDec,3)+'°)cos('+nf(c.s.dec,3)+'°)cos('+nf(c.m.geoRa-c.s.ra,3)+'°)\n= '+nf(Math.cos(e.e.elongG*Math.PI/180),6)+'\nψ = '+nf(e.e.elongG,4)+'°');},
arcl:function(e,c){return P('<b>الفيزياء:</b> قوس النور ARCL هو الاستطالة المحسوبة من موقع الراصد (باستعمال القمر المرصدي المصحَّح بالمنظر)، وهي ما يحدد فعليًا الجزء المضاء المرئي منه واتساع الهلال. تختلف عن الجيومركزية بنحو π·cos(h)، وقد تصل إلى درجة واحدة.')
 +P('<b>الرياضيات:</b> نستعمل الإحداثيات المرصدية للقمر (α′ وδ′) كما في الجدول أسفل الرسم:')
 +F('cos ARCL = sin δ′·sin δ☉ + cos δ′·cos δ☉·cos(α′ − α☉)')
 +F('cos ARCL = sin('+nf(c.m.dec,3)+'°)sin('+nf(c.s.dec,3)+'°) + cos('+nf(c.m.dec,3)+'°)cos('+nf(c.s.dec,3)+'°)cos('+nf(c.m.ra-c.s.ra,3)+'°)\nARCL = '+nf(e.e.ARCL,4)+'°');},
arcv:function(e,c){return P('<b>الفيزياء:</b> قوس الرؤية ARCV هو فرق الارتفاع بين القمر والشمس؛ كلما كان أكبر كان الهلال أعلى في السماء المعتمة بعد الغروب فيقل تأثير تشتت الشفق على التباين.')
 +P('<b>الرياضيات:</b> قوس الرؤية هو الفرق بين ارتفاعي القمر والشمس (ارتفاعان هندسيان مرصديان بلا انكسار):')
 +F('ARCV = h☾ − h☉')
 +F('ARCV = '+nf(e.e.alt,3)+'° − ('+nf(e.e.sunAlt,3)+'°) = '+nf(e.e.ARCV,3)+'°');},
w:function(e,c){return P('<b>الفيزياء:</b> الجزء المضاء من القرص يُحدّه الفاصل الضوئي (terminator) وهو نصف دائرة عظمى تُرى من الأرض نصف قطع ناقص محوره الأصغر R·|cos i|. عرض الجزء المضاء عند وسط القوس يتناسب مع (1 + cos i) حيث i هي زاوية الطور.')
 +P('<b>الرياضيات:</b> عرض الهلال يُحسب من نصف القطر الظاهري ومن قوس النور، ووحدته الدقيقة القوسية:')
 +F('W = SD·(1 − cos ARCL)\nSD = 0.2725076·π′')
 +F('SD = 0.2725076 × '+nf(c.pi,3)+'′ = '+nf(c.sd,3)+'′\nW = '+nf(c.sd,3)+'′ × (1 − cos '+nf(e.e.ARCL,3)+'°) = '+nf(e.e.W,3)+'′');},
illum:function(e,c){return P('<b>الفيزياء:</b> القمر يعكس ضوء الشمس؛ يرى الراصد نصف كرة القمر المُضاءة مقطوعة بالزاوية i بين الشمس والراصد عند القمر. الجزء المضاء المرئي من القرص k تابع لزاوية الطور فقط.')
 +P('<b>الرياضيات:</b> النسبة المضاءة تعتمد على زاوية الطور فقط:')
 +F('k = (1 + cos i) / 2\ni ≈ 180° − ψ\nk = (1 − cos ψ) / 2')
 +P('الدقة: تصحيح المسافة الشمسية المحدودة نحو 0.15° في الزاوية i، وقد أهملناه.')
 +F('k = (1 − cos '+nf(e.e.elongG,3)+'°)/2 = '+nf(e.illum/100,6)+'  ⇒  '+nf(e.illum,3)+'%');},
beta:function(e,c){var D=Math.PI/180,b=e.e.beta,dl=e.e.lamDiff;
 var cosE=Math.cos(b*D)*Math.cos(dl*D);
 return P('<b>الفيزياء:</b> الشمس تبقى على مستوى مسير الشمس (دائرة البروج) فعرضها الفلكي صفر تقريبًا، أما مدار القمر فمائل على هذا المستوى بنحو 5.15°، فيبتعد القمر عنه شمالًا بعلامة + أو جنوبًا بعلامة − بزاوية β لا تتجاوز نحو 5.3°. لذلك البعد الزاوي الحقيقي بين القمر والشمس ليس فرق خطّي الطول وحده: β هو الحد الثاني في معادلة الاستطالة، وهو الذي يحوّل الفرق في خط الطول إلى زاوية على قبة السماء.')
 +P('<b>الأهمية:</b> عند خطوط العرض الشمالية (المغرب منها) يرفع β الموجب القمر فوق مسير الشمس وقت الغروب فيزيد ارتفاعه والمكث ويحسّن فرصة الرؤية، ويهبطه β السالب فيقلّص المكث ويصعّبها؛ ولهذا قد يختلف حكمان لليلتين متساويتين في الاستطالة. وأثره الفعلي يتوقف على ميل مسير الشمس على الأفق في تلك الليلة وفي ذلك البلد. فـβ يدخل في قوس الرؤية ARCV عبر ارتفاع القمر، وفي قوس النور ARCL عبر البعد الزاوي بينه وبين الشمس.')
 +P('<b>الرياضيات:</b> البعد الزاوي E بين اتجاهين على الكرة السماوية من إحداثياتهما البروجية (خط الطول λ وخط العرض β):')
 +F('cos E = sinβ☾·sinβ☉ + cosβ☾·cosβ☉·cos Δλ\nΔλ = λ☾ − λ☉\nβ☉ ≈ 0  ⇒  cos E ≈ cosβ☾·cos Δλ')
 +P('<b>من مركز الأرض ومن موقع الراصد:</b> β المعروضة أعلاه جيومركزية، وهي التي تدخل في الاستطالة E. ومن موقع الراصد تنخفض قليلًا لأن القمر قريب: اختلاف المنظر يغيّر خط العرض البروجي بنحو 0.4° عند ارتفاع منخفض، وهو نفسه سبب الفرق بين الاستطالة E وقوس النور ARCL.')
 +F('β☾ (من الموقع) = '+sgn(e.e.betaTopo)+nf(Math.abs(e.e.betaTopo),4)+'°\nλ☾ (من الموقع) − λ☉ = '+nf(((e.e.lamDiffTopo%360)+360)%360,4)+'°\nARCL = '+nf(e.e.ARCL,4)+'°')
 +F('β☾ = '+sgn(b)+nf(Math.abs(b),4)+'°\nλ☾ = '+nf(((e.e.lamMoon%360)+360)%360,4)+'°, λ☉ = '+nf(((e.e.lamSun%360)+360)%360,4)+'°\nλ☾ − λ☉ = '+nf(((dl%360)+360)%360,4)+'°\ncos E = cos('+nf(Math.abs(b),4)+'°)·cos('+nf(((dl%360)+360)%360,4)+'°) = '+nf(Math.cos(b*D)*Math.cos(dl*D),6)+'\nE = '+nf(Math.acos(Math.max(-1,Math.min(1,cosE)))/D,4)+'°  (الاستطالة المعروضة '+nf(e.e.elongG,2)+'°)');},
best:function(e,c){return P('<b>الفيزياء:</b> بعد غروب الشمس يشتد تباين الهلال مع الشفق تدريجيًا بينما يهبط القمر نحو الأفق ويزداد امتصاص الغلاف الجوي. تُظهر دراسات Bruin وYallop أن أفضل رصد يقع قبل غروب القمر بنحو 5/9 من المكث، أي بعد غروب الشمس بـ 4/9 المكث.')
 +P('<b>الرياضيات:</b> الزمن الأفضل للرصد يقع بعد غروب الشمس بأربعة أتساع المكث. ثم نحسب عنده قوس الرؤية والعرض ومؤشري يالوب وعودة:')
 +F('t_best = t_sunset + (4/9)·Δt')
 +F('t_best = '+fT(e.msS,CITY.tz,false)+' + (4/9)·'+nf(e.lag,1)+' د = '+fT(e.tb,CITY.tz,false)+'\nq = '+nf(e.eb.q,4)+'  ,  V = '+nf(e.eb.V,3));}
};
// ---- original explanatory SVG diagrams, live values labelled ----
function svgO(w,h,inner){return '<svg viewBox="0 0 '+w+' '+h+'" dir="ltr" style="width:100%;max-width:330px;display:block;margin:4px auto 8px;background:rgba(255,255,255,.04);border:1px solid rgba(243,210,122,.15);border-radius:10px" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>';}
function sT(x,y,t,c,s,a){var ar=/[\u0600-\u06ff]/.test(t),an=a||'middle';if(ar){t=isoS(t);an=an==='start'?'end':(an==='end'?'start':an);}return '<text x="'+x+'" y="'+y+'" fill="'+(c||'#e9eef0')+'" font-size="'+(s||10)+'" text-anchor="'+an+'" direction="'+(ar?'rtl':'ltr')+'" font-family="sans-serif">'+t+'</text>';}
function sL(x1,y1,x2,y2,c,w,d){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||'#8fa3bf')+'" stroke-width="'+(w||1)+'"'+(d?' stroke-dasharray="'+d+'"':'')+'/>';}
function sArc(x,y,r,a1,a2,c){var p1=[x+r*Math.cos(a1),y+r*Math.sin(a1)],p2=[x+r*Math.cos(a2),y+r*Math.sin(a2)];return '<path d="M '+p1[0].toFixed(1)+' '+p1[1].toFixed(1)+' A '+r+' '+r+' 0 0 1 '+p2[0].toFixed(1)+' '+p2[1].toFixed(1)+'" fill="none" stroke="'+(c||'#f3d27a')+'" stroke-width="1.4" pathLength="1" class="an-draw"/>';}
function horizonScene(e,c,extra){var yh=72;
 return '<rect x="0" y="'+yh+'" width="240" height="48" fill="#0a1430"/>'+sL(8,yh,232,yh,'#8fa3bf',1.6)+sT(14,yh+14,'الأفق','#8fa3bf',8.5,'start')
 +'<circle cx="186" cy="'+(yh+13)+'" r="11" fill="#f3c74a" opacity=".85"/>'+sT(186,yh+32,'الشمس','#f3c74a',8.5)
 +extra;}
var SVG={
sunset:function(e,c){return svgO(240,120,horizonScene(e,c,
  sL(186,72,186,98,'#ffd98a',1,'3,2')+sT(172,96,'h₀ = −0.8333°','#ffd98a',8.5,'end')
  +sArc(120,72,26,Math.PI*1.5,Math.PI*1.85,'#f3d27a')+sT(78,50,'انكسار 34′','#c6d0e8',8)+sT(78,61,'+ نصف القطر 16′','#c6d0e8',8)
  +sT(30,20,'الغروب: '+fT(e.msS,CITY.tz,false),'#fff',9.5,'start')));},
moonset:function(e,c){var h0=-0.5667-0.2725076*c.m.par;return svgO(240,120,horizonScene(e,c,
  '<circle cx="150" cy="58" r="9" fill="#cfd8e3"/><circle cx="153" cy="56" r="8" fill="#0a1430"/>'
  +sL(150,72,150,98,'#cfd8e3',1,'3,2')+sT(144,96,'h₀ = '+nf(h0,3)+'°','#cfd8e3',8.5,'end')
  +sT(14,14,'اختلاف المنظر π = '+nf(c.pi,1)+'′','#c6d0e8',8.5,'start')
  +sT(14,26,'نصف القطر الظاهري s = '+nf(c.sd,1)+'′','#c6d0e8',8.5,'start')
  +sT(14,38,'انكسار الأفق 34′','#c6d0e8',8.5,'start')));},
lag:function(e,c){var x1=88,x2=e.lag!==null&&e.lag>0?Math.min(215,88+e.lag*1.6):88;return svgO(240,86,
  sL(20,46,225,46,'#8fa3bf',1.2)
  +sL(x1,36,x1,56,'#f3c74a',2)+sT(x1-4,26,'غروب الشمس','#f3c74a',8.5,'end')+sT(x1-4,68,fT(e.msS,CITY.tz,false),'#f3c74a',8.5,'end')
  +(e.moonset?sL(x2,36,x2,56,'#cfd8e3',2)+sT(x2>160?x2-4:x2+4,26,'غروب القمر','#cfd8e3',8.5,x2>160?'end':'start')+sT(x2>160?x2-4:x2+4,68,fT(e.moonset,CITY.tz,false),'#cfd8e3',8.5,x2>160?'end':'start'):sT(190,26,'لا غروب للقمر','#cfd8e3',8.5))
  +(e.lag!==null&&e.lag>0?sArc((x1+x2)/2,46,(x2-x1)/2,Math.PI,0,'#9ff0c0')+sT(120,84,'المكث = '+nf(e.lag,1)+' دقيقة','#9ff0c0',9):''));},
conj:function(e,c){return svgO(240,110,
  sL(15,80,225,80,'#8fa3bf',1.2,'4,3')+sT(14,74,'دائرة البروج','#8fa3bf',8,'start')
  +'<circle cx="120" cy="80" r="13" fill="#f3c74a"/>'+sT(120,108,'الشمس λ☉','#f3c74a',8.5)
  +'<circle cx="120" cy="34" r="8" fill="#cfd8e3"/>'+sT(150,38,'القمر λ☾','#cfd8e3',8.5,'start')
  +sL(120,42,120,67,'#9ff0c0',1.4,'3,2')
  +sT(120,16,'λ☾ = λ☉ : نفس خط الطول','#9ff0c0',9));},
age:function(e,c){var h=Math.abs(e.ageH),x2=Math.min(200,50+h*5);return svgO(240,86,
  sL(20,46,225,46,'#8fa3bf',1.2)
  +sL(50,36,50,56,'#cfd8e3',2)+sT(50,26,'الاقتران','#cfd8e3',8.5)+sT(50,68,fDT(msOfJD(e.conj),CITY.tz).split(' — ')[1]||'','#cfd8e3',8.5)
  +sL(x2,36,x2,56,'#f3c74a',2)+sT(x2,26,'غروب الشمس','#f3c74a',8.5)+sT(x2,68,fT(e.msS,CITY.tz,false),'#f3c74a',8.5)
  +sT((50+x2)/2,80,'العمر = '+hm(h)+(e.ageH<0?' (قبل الاقتران!)':''),'#9ff0c0',9));},
alt:function(e,c){var a=Math.max(-8,Math.min(60,e.e.alt)),yh=92,ox=40,xe=ox+170*Math.cos(a*Math.PI/180),ye=yh-170*Math.sin(a*Math.PI/180)/2.2;return svgO(240,120,
  '<rect x="0" y="'+yh+'" width="240" height="28" fill="#0a1430"/>'+sL(8,yh,232,yh,'#8fa3bf',1.6)+sT(120,yh+13,'الأفق','#8fa3bf',8.5)
  +'<circle cx="'+ox+'" cy="'+yh+'" r="3" fill="#fff"/>'+sT(ox,yh+24,'الراصد','#fff',8)
  +'<line x1="'+ox+'" y1="'+yh+'" x2="'+Math.min(230,xe)+'" y2="'+Math.max(12,ye)+'" stroke="#f3d27a" stroke-width="1.2" pathLength="1" class="an-draw"/>'
  +'<g class="an-rise" style="--dy:'+(yh-Math.max(12,ye)).toFixed(1)+'px"><circle cx="'+Math.min(230,xe)+'" cy="'+Math.max(12,ye)+'" r="7" fill="#cfd8e3"/><circle cx="'+(Math.min(230,xe)+2.5)+'" cy="'+(Math.max(12,ye)-2)+'" r="6" fill="#12203f"/></g>'
  +sArc(ox,yh,42,-a*Math.PI/180,0,'#9ff0c0')
  +sT(ox+52,yh-14,'h = '+nf(e.e.alt,2)+'°','#9ff0c0',9.5,'start'));},
az:function(e,c){var cx=120,cy=66,r=44,A=e.e.az,a=A*Math.PI/180;return svgO(240,160,
  '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#8fa3bf" stroke-width="1.2"/>'
  +sT(cx,cy-r-5,'ش 0°','#c6d0e8',8.5)+sT(cx+r+15,cy+3,'ق 90°','#c6d0e8',8.5)+sT(cx,cy+r+14,'ج 180°','#c6d0e8',8.5)+sT(cx-r-16,cy+3,'غ 270°','#c6d0e8',8.5)
  +sArc(cx,cy,r-9,-Math.PI/2,-Math.PI/2+a,'#9ff0c0')
  +'<g class="an-rot" style="transform-origin:'+cx+'px '+cy+'px;--a:'+A.toFixed(2)+'deg">'+sL(cx,cy,cx,cy-r,'#f3d27a',1.8)+'<circle cx="'+cx+'" cy="'+(cy-r)+'" r="5" fill="#cfd8e3"/></g>'
  +'<circle cx="'+cx+'" cy="'+cy+'" r="2.5" fill="#fff"/>'
  +sT(cx,cy+r+34,'A = '+nf(A,1)+'°','#9ff0c0',11)+sT(cx,cy+r+48,'السمت: من الشمال نحو الشرق مع عقارب الساعة','#c6d0e8',8));},
elong:function(e,c){var ex=120,ey=96,sx=30,sy=30,mx=205,my=42;return svgO(240,124,
  sL(ex,ey,sx,sy,'#f3c74a',1.3)+sL(ex,ey,mx,my,'#cfd8e3',1.3)+sL(sx,sy,mx,my,'#8fa3bf',.8,'3,3')
  +'<circle cx="'+sx+'" cy="'+sy+'" r="12" fill="#f3c74a"/>'+sT(sx,sy-17,'الشمس','#f3c74a',8.5)
  +'<circle cx="'+mx+'" cy="'+my+'" r="8" fill="#cfd8e3"/><circle cx="'+(mx+2.5)+'" cy="'+(my-2)+'" r="6.5" fill="#12203f"/>'+sT(mx,my-14,'القمر','#cfd8e3',8.5)
  +'<circle cx="'+ex+'" cy="'+ey+'" r="9" fill="#4a90d9"/><circle cx="'+(ex+3)+'" cy="'+(ey-2)+'" r="3" fill="#2f6ac6"/>'+sT(ex,ey+20,'الأرض','#4a90d9',8.5)
  +sArc(ex,ey,26,Math.atan2(sy-ey,sx-ex),Math.atan2(my-ey,mx-ex),'#9ff0c0')
  +sT(ex-4,ey-30,'ψ = '+nf(e.e.elongG,2)+'°','#9ff0c0',9.5,'end'));},
arcl:function(e,c){var mh=Math.max(4,Math.min(55,e.e.alt)),yh=96,mx=150,my=yh-mh*1.3;return svgO(240,124,
  '<rect x="0" y="'+yh+'" width="240" height="28" fill="#0a1430"/>'+sL(8,yh,232,yh,'#8fa3bf',1.6)+sT(232,yh+13,'الأفق','#8fa3bf',8.5,'end')
  +'<circle cx="60" cy="'+(yh+8)+'" r="11" fill="#f3c74a" opacity=".85"/>'+sT(60,yh+24,'الشمس','#f3c74a',8)
  +'<circle cx="'+mx+'" cy="'+my+'" r="7" fill="#cfd8e3"/><circle cx="'+(mx+2.5)+'" cy="'+(my-2)+'" r="6" fill="#12203f"/>'+sT(mx+12,my-8,'القمر','#cfd8e3',8)
  +'<path d="M 60 '+(yh-8)+' Q 105 20 '+mx+' '+my+'" fill="none" stroke="#9ff0c0" stroke-width="1.5" pathLength="1" class="an-draw"/>'
  +sT(105,26,'ARCL = '+nf(e.e.ARCL,2)+'°','#9ff0c0',9.5)
  +sT(120,14,'قوس النور: البعد الزاوي المرئي من موقع الراصد','#c6d0e8',8));},
arcv:function(e,c){var yh=96,sh=yh-8,mh=Math.max(4,Math.min(60,e.e.alt)),my=yh-mh*1.3;return svgO(240,124,
  '<rect x="0" y="'+yh+'" width="240" height="28" fill="#0a1430"/>'+sL(8,yh,232,yh,'#8fa3bf',1.6)+sT(232,yh+13,'الأفق','#8fa3bf',8.5,'end')
  +'<circle cx="70" cy="'+sh+'" r="10" fill="#f3c74a" opacity=".85"/>'+sL(70,sh,150,sh,'#f3c74a',.9,'3,3')+sT(70,sh+22,'الشمس h☉ = '+nf(e.e.sunAlt,2)+'°','#f3c74a',8)
  +'<circle cx="150" cy="'+my+'" r="7" fill="#cfd8e3"/><circle cx="152.5" cy="'+(my-2)+'" r="6" fill="#12203f"/>'+'<line x1="150" y1="'+sh+'" x2="150" y2="'+my+'" stroke="#9ff0c0" stroke-width="1.6" pathLength="1" class="an-draw"/>'
  +sT(232,16,'القمر h☾ = '+nf(e.e.alt,2)+'°','#cfd8e3',8.5,'end')
  +sT(232,29,'قوس الرؤية ARCV = '+nf(e.e.ARCV,2)+'°','#9ff0c0',9,'end'));},
w:function(e,c){var r=34,cx=78,cy=60,i=(180-e.e.ARCL)*Math.PI/180,ci=Math.cos(i),rx=Math.max(.5,Math.abs(r*ci)),gib=ci<0;
  var d='M '+cx+' '+(cy-r)+' A '+r+' '+r+' 0 0 1 '+cx+' '+(cy+r)+' A '+rx.toFixed(1)+' '+r+' 0 0 '+(gib?1:0)+' '+cx+' '+(cy-r)+' Z';
  return svgO(240,124,
  '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#1a2438" stroke="#8fa3bf" stroke-width="1"/>'
  +'<path d="'+d+'" fill="#ffe9a8" class="an-sx" style="transform-origin:'+cx+'px '+cy+'px"/>'
  +sL(cx,cy-r-8,cx,cy+r+8,'#8fa3bf',.7,'2,3')
  +sT(232,44,'عرض الهلال عند وسط القوس:','#c6d0e8',8.5,'end')+sT(232,58,'W = '+nf(e.e.W,2)+'′','#ffe9a8',10.5,'end')
  +sT(232,74,'SD = '+nf(c.sd,2)+'′','#c6d0e8',8.5,'end')+sT(232,86,'W = SD·(1 − cos ARCL)','#c6d0e8',8.5,'end')
  +sT(cx,110,'رسم تخطيطي بمقياس مبالغ فيه','#8fa3bf',7.5));},
illum:function(e,c){var r=34,cx=78,cy=60,i=(180-e.e.elongG)*Math.PI/180,ci=Math.cos(i),rx=Math.max(.5,Math.abs(r*ci)),gib=ci<0;
  var d='M '+cx+' '+(cy-r)+' A '+r+' '+r+' 0 0 1 '+cx+' '+(cy+r)+' A '+rx.toFixed(1)+' '+r+' 0 0 '+(gib?1:0)+' '+cx+' '+(cy-r)+' Z';
  return svgO(240,124,
  '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#1a2438" stroke="#8fa3bf" stroke-width="1"/>'
  +'<path d="'+d+'" fill="#ffe9a8" class="an-sx" style="transform-origin:'+cx+'px '+cy+'px"/>'
  +sT(232,52,'الجزء المضاء من القرص:','#c6d0e8',8.5,'end')+sT(232,68,'k = '+nf(e.illum,2)+'%','#ffe9a8',12,'end')
  +sT(232,84,'k = (1 − cos ψ)/2','#c6d0e8',8.5,'end')
  +sT(cx,110,'رسم تخطيطي بمقياس مبالغ فيه','#8fa3bf',7.5));},
beta:function(e,c){var b=e.e.beta,y0=80,dy=Math.max(10,Math.min(46,Math.abs(b)*11)),my=b>=0?y0-dy:y0+dy;
 return svgO(240,124,
  sL(14,y0,206,y0,'#f3d27a',1.2,'5,3')
  +sT(206,y0-7,'مسير الشمس','#f3d27a',8.5,'end')
  +sL(150,y0,150,my,'#7ec8ff',1.4)
  +'<circle cx="150" cy="'+my.toFixed(1)+'" r="10" fill="#cfd8e3"/><circle cx="153.5" cy="'+(my-1.5).toFixed(1)+'" r="9" fill="#0a1430"/>'
  +sT(166,my+3,'القمر','#cfd8e3',9,'start')
  +sT(144,(y0+my)/2+3,sgn(b)+nf(Math.abs(b),2)+'°','#7ec8ff',10.5,'end')
  +sT(120,112,'β: بعد القمر عن مسير الشمس، موجب شمالًا وسالب جنوبًا','#c6d0e8',8.5));},
best:function(e,c){var x1=88,x3=e.lag!==null&&e.lag>0?Math.min(220,88+e.lag*1.5):220,x2=e.lag!==null&&e.lag>0?x1+(x3-x1)*4/9:120;return svgO(240,92,
  sL(20,48,225,48,'#8fa3bf',1.2)
  +sL(x1,38,x1,58,'#f3c74a',2)+sT(x1-4,28,'غروب الشمس','#f3c74a',8.5,'end')+sT(x1-4,70,fT(e.msS,CITY.tz,false),'#f3c74a',8.5,'end')
  +(e.moonset?sL(x3,38,x3,58,'#cfd8e3',2)+sT(x3>160?x3+4:x3-4,28,'غروب القمر','#cfd8e3',8.5,x3>160?'end':'start')+sT(x3>160?x3+4:x3-4,70,fT(e.moonset,CITY.tz,false),'#cfd8e3',8.5,x3>160?'end':'start'):'')
  +'<path class="an-pop" d="M '+x2+' 32 l 3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 Z" fill="#9ff0c0"/>'
  +sT(120,84,'الزمن الأفضل '+fT(e.tb,CITY.tz,false)+' = الغروب + 4/9 المكث','#9ff0c0',8.5));}
};
function LG(rows){if(!rows||!rows.length)return '';return '<div class="lg" dir="rtl"><div class="lgt">ماذا يعني كل رقم؟</div>'+rows.map(function(r){return '<div class="lgr"><bdi dir="ltr" class="lgs">'+r[0]+'</bdi> <bdi dir="ltr" class="lgv">'+r[1]+'</bdi> ← '+r[2]+'</div>';}).join('')+'</div>';}
function Hp(c){return ((c.gm+c.lon-c.m.ra)%360+360)%360;}
var LGM={
sunset:function(e,c){return [['φ',nf(c.lat,4)+'°','خط عرض مدينتك (شمالًا موجب)'],['λ',nf(c.lon,4)+'°','خط طول مدينتك (شرقًا موجب)'],['α☉',nf(c.s.ra,3)+'°','المطلع المستقيم للشمس: موضعها شرقًا على الكرة السماوية (يشبه خط الطول)'],['δ☉',nf(c.s.dec,3)+'°','ميل الشمس: موضعها شمالًا أو جنوبًا (يشبه خط العرض)'],['GAST',nf(c.gm,3)+'°','الزمن النجمي: زاوية دوران الأرض عند هذه اللحظة'],['H',nf(c.Hs,3)+'°','الزاوية الساعية: كم قطعت الشمس بعد مرورها بخط الزوال'],['h',nf(c.s.alt,3)+'°','ارتفاع مركز الشمس فوق الأفق'],['h₀','−0.8333°','الارتفاع الذي يُعدّ عنده غروبًا (انكسار + نصف القطر)'],['ΔT',nf(c.dT,1)+' ث','الفرق بين زمن الديناميكا وزمن الأرض']];},
moonset:function(e,c){return [['r',nf(c.m.r,3)+' Rₑ','بعد القمر عنا بوحدة نصف قطر الأرض'],['π',nf(c.m.par,4)+'°','اختلاف المنظر الأفقي: كم يبدو القمر منخفضًا بسبب أننا على السطح لا في المركز'],['s',nf(c.sd,2)+'′','نصف القطر الظاهري للقمر (بالدقائق القوسية)'],['h₀',nf(-0.5667-0.2725076*c.m.par,4)+'°','ارتفاع مركز القمر عند الغروب']];},
lag:function(e,c){return [['t_sunset',e.msS?fT(e.msS,CITY.tz,true):'—','وقت غروب الشمس'],['t_moonset',e.moonset?fT(e.moonset,CITY.tz,true):'—','وقت غروب القمر'],['Δt',nf(e.lag,2)+' د','المكث: كم دقيقة يتأخر القمر عن الشمس في الغروب'],['α☾−α☉',nf(c.m.geoRa-c.s.ra,3)+'°','الفرق بين موضعي القمر والشمس شرقًا']];},
conj:function(e,c){return [['k',''+HJ.kNear(e.conj),'رقم الدورة القمرية'],['λ☾','','خط طول القمر على دائرة البروج'],['λ☉','','خط طول الشمس على دائرة البروج'],['ΔT',nf(c.dT,1)+' ث','الفرق بين زمن الديناميكا والزمن العالمي']];},
age:function(e,c){return [['A',nf(e.ageH,3)+' س','عمر الهلال: الساعات من الاقتران حتى غروب الشمس'],['ψ',nf(e.e.elongG,2)+'°','الاستطالة الفعلية (البعد الزاوي بين الشمس والقمر)']];},
alt:function(e,c){return [['φ',nf(c.lat,3)+'°','خط عرض مدينتك'],['α, δ',nf(c.m.geoRa,3)+'°, '+nf(c.m.geoDec,3)+'°','موضع القمر كما يُرى من مركز الأرض (مطلع مستقيم، ميل)'],['H',nf(c.Hm,3)+'°','الزاوية الساعية للقمر من مركز الأرض'],['π',nf(c.m.par,4)+'°','اختلاف المنظر الأفقي للقمر'],['Δα',nf(c.Hm-Hp(c),3)+'°','التغير في المطلع المستقيم بسبب اختلاف المنظر'],['α′, δ′',nf(c.m.ra,3)+'°, '+nf(c.m.dec,3)+'°','موضع القمر كما نراه نحن من سطح الأرض'],['H′',nf(Hp(c),3)+'°','الزاوية الساعية للقمر بعد تصحيح اختلاف المنظر (H′ = H − Δα)'],['h',nf(e.e.alt,3)+'°','ارتفاع القمر فوق الأفق (النتيجة)'],['ρ, φ′','','نصف القطر وخط العرض الجيومركزي: تصحيح لأن الأرض مفلطحة']];},
az:function(e,c){return [['φ',nf(c.lat,2)+'°','خط عرض مدينتك'],['δ′',nf(c.m.dec,2)+'°','ميل القمر كما نراه من سطح الأرض (سالب = جنوب خط الاستواء السماوي)'],['H′',nf(Hp(c),2)+'°','الزاوية الساعية للقمر: كم درجة مضت منذ عبور القمر لخط الزوال (0° = على خط الزوال، والموجب = بعده غربًا)'],['A',nf(e.e.az,2)+'°','السمت: اتجاه القمر من الشمال باتجاه الشرق (النتيجة)']];},
elong:function(e,c){return [['δ☾',nf(c.m.geoDec,3)+'°','ميل القمر'],['δ☉',nf(c.s.dec,3)+'°','ميل الشمس'],['α☾−α☉',nf(c.m.geoRa-c.s.ra,3)+'°','فرق المطلع المستقيم بينهما'],['ψ',nf(e.e.elongG,3)+'°','الاستطالة: الزاوية بين الشمس والقمر من مركز الأرض (النتيجة)']];},
arcl:function(e,c){return [['δ′',nf(c.m.dec,3)+'°','ميل القمر المرصدي'],['δ☉',nf(c.s.dec,3)+'°','ميل الشمس'],['α′−α☉',nf(c.m.ra-c.s.ra,3)+'°','فرق المطلع المستقيم'],['ARCL',nf(e.e.ARCL,3)+'°','قوس النور: البعد الزاوي بين الشمس والقمر كما يراه الراصد']];},
arcv:function(e,c){return [['h☾',nf(e.e.alt,3)+'°','ارتفاع القمر'],['h☉',nf(e.e.sunAlt,3)+'°','ارتفاع الشمس (سالب = تحت الأفق)'],['ARCV',nf(e.e.ARCV,3)+'°','قوس الرؤية: الفرق بين الارتفاعين']];},
w:function(e,c){return [['π′',nf(c.pi,3)+'′','اختلاف المنظر الأفقي بالدقائق القوسية'],['SD',nf(c.sd,3)+'′','نصف القطر الظاهري للقمر'],['ARCL',nf(e.e.ARCL,3)+'°','قوس النور'],['W',nf(e.e.W,3)+'′','عرض الهلال عند وسطه (النتيجة)']];},
illum:function(e,c){return [['ψ',nf(e.e.elongG,3)+'°','الاستطالة'],['k',nf(e.illum,3)+'%','نسبة المضاء من قرص القمر (النتيجة)']];},
beta:function(e,c){return [['β',sgn(e.e.beta)+nf(Math.abs(e.e.beta),3)+'°','عرض القمر: بعده الزاوي عن مستوى مسير الشمس (النتيجة)'],['λ☾',nf(((e.e.lamMoon%360)+360)%360,3)+'°','خط طول القمر على دائرة البروج'],['λ☉',nf(((e.e.lamSun%360)+360)%360,3)+'°','خط طول الشمس على دائرة البروج'],['λ☾−λ☉',nf(((e.e.lamDiff%360)+360)%360,3)+'°','فرق خطّي الطول: كم يسبق القمر الشمس شرقًا'],['β☉','0°','عرض الشمس: صفر لأنها على مستوى المسير'],['β (من الموقع)',sgn(e.e.betaTopo)+nf(Math.abs(e.e.betaTopo),3)+'°','عرض القمر من موقع الراصد: هذا هو الذي يدخل في قوس النور ARCL']];},
best:function(e,c){return [['t_sunset',fT(e.msS,CITY.tz,false),'غروب الشمس'],['Δt',nf(e.lag,1)+' د','المكث'],['t_best',fT(e.tb,CITY.tz,false),'أفضل وقت للرصد = الغروب + 4/9 المكث'],['q',nf(e.eb.q,4),'مؤشر يالوب'],['V',nf(e.eb.V,3),'مؤشر عودة']];}
};
function pfBtn(key,e,c){return '<details class="pf"><summary>الإثبات الرياضي والرسم التوضيحي</summary><div class="pfb">'+(SVG[key]?SVG[key](e,c):'')+PF[key](e,c)+(LGM[key]?LG(LGM[key](e,c)):'')+'</div></details>';}
var EXPL={sunset:'لحظة اختفاء قرص الشمس تحت الأفق في مدينتك. منها يبدأ الرصد.',moonset:'لحظة غروب القمر. يجب أن تكون بعد غروب الشمس وإلا لن يظهر الهلال في السماء.',lag:'= غروب القمر − غروب الشمس. كلما طال كان الهلال أطول وقتًا في السماء المظلمة. صفر أو أقل: مستحيل.',conj:'لحظة يكون القمر بين الأرض والشمس. قبلها لا يمكن أن يُرى هلال جديد.',age:'الزمن منذ الاقتران إلى لحظة الغروب. الهلال الأصغر عمرًا أصعب رؤية.',alt:'ارتفاع مركز القمر فوق الأفق لحظة الغروب. قرب الأفق يمتص الجو الضوء فيصعب الرؤية.',az:'اتجاه القمر على الأفق بالدرجات (0° شمال، 90° شرق، 180° جنوب، 270° غرب). الهلال يكون قرب الغرب.',elong:'الزاوية بين القمر والشمس في السماء. هي أهم رقم: أكبر من 10° شرط «الواضحة»، وأقل من 7° مستحيلة.',arcl:'الزاوية بين القمر والشمس كما تُرى من موقعك. تدخل في معادلات يالوب وعودة.',arcv:'فرق الارتفاع بين القمر والشمس عند الغروب. كلما زاد كان الهلال أبعد عن وهج الشفق.',w:'عرض الجزء المضيء من الهلال. كلما اتسع كان أسهل رؤية.',illum:'نسبة القرص المضاءة. تكون صغيرة جدًا للهلال الجديد.',beta:'عرض القمر β: كم درجة يبعد مركز القمر عن مستوى مسير الشمس، موجب شمالًا وسالب جنوبًا. هو الحدّ الثاني في معادلة الاستطالة، فتصبح cos E ≈ cosβ·cos(λ☾−λ☉) بدل فرق خطّي الطول وحده. شمال يرفع القمر ويسهّل الرؤية، وجنوب يخفضه ويصعّبها. (القيمة المعروضة جيومركزية مثل الاستطالة؛ وقيمة موقع الراصد في «الإثبات الرياضي».)'};
function evMeasures(e,tz){
  var h='',cx=pfCtx(e);function kv(a,b,k){h+='<div class="kv"><span>'+a+'</span><b>'+b+'</b></div>'+(EXPL[k]?'<div class="sm" style="margin:0 2px 4px;color:#9fb0d8;line-height:1.8">'+EXPL[k]+'</div>':'')+(k?pfBtn(k,e,cx):'');}
  kv('غروب الشمس','<span class="st">'+fT(e.msS,tz,true)+'</span>','sunset');
  kv('غروب القمر',e.moonset?fT(e.moonset,tz,true)+(e.lag<0?' (قبل الشمس)':''):'—','moonset');
  kv('المكث (المدة بين غروب الشمس والقمر)',e.lag===null?'—':nf(e.lag,1)+' دقيقة','lag');
  kv('الاقتران (القمر الجديد)',fDT(msOfJD(e.conj),tz),'conj');
  kv('عمر القمر عند الغروب',e.ageH<0?'قبل الاقتران بـ '+hm(-e.ageH):hm(e.ageH),'age');
  kv('ارتفاع القمر (من الأفق)',nf(e.e.alt,2)+'°','alt');
  kv('سمت القمر (السمت)',nf(e.e.az,1)+'°','az');
  kv('الاستطالة (مركزية الأرض)',nf(e.e.elongG,2)+'°','elong');
  kv('عرض القمر β (بُعده عن مسير الشمس)',sgn(e.e.beta)+nf(Math.abs(e.e.beta),2)+'°','beta');
  kv('قوس النور ARCL (من الموقع)',nf(e.e.ARCL,2)+'°','arcl');
  kv('قوس الرؤية ARCV',nf(e.e.ARCV,2)+'°','arcv');
  kv('عرض الهلال W',nf(e.e.W,2)+' دقيقة قوسية','w');
  kv('الجزء المضاء من القرص',nf(e.illum,2)+'%','illum');
  h+='<div class="sm" style="margin:6px 0">الزمن الأفضل للرصد (Yallop/Odeh): '+fT(e.tb,tz,false)+'</div>'+pfBtn('best',e,cx);
  return h;
}

/* ===== رسوم توضيحية للمؤشرات الخمسة (SVG ثابت، مساحات محجوزة للنص) ===== */
function indSVG(kind,r){
  var W=320,H=176,hy=104;
  var el=r.e.elongG, lg=(r.lag===null?null:r.lag), arcl=r.e.ARCL, alt=r.e.alt, sd=r.sunDep;
  var out='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block" dir="ltr" font-family="sans-serif">';
  function T(x,y,t,a,size,fill){out+='<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'" font-size="'+(size||11)+'" fill="'+(fill||'#c3d0ee')+'">'+esc(t)+'</text>';}
  function box(x,y,w,h){out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="#0b1330" stroke="#f3d27a66"/>';}
  function hz(){out+='<line x1="10" y1="'+hy+'" x2="'+(W-10)+'" y2="'+hy+'" stroke="#8ea2c8" stroke-width="1.5"/>';T(32,hy+15,'الأفق','middle',10,'#8ea2c8');}
  function sun(x,y){out+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="#f3c14e"/>';}
  function moon(x,y){out+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="#e8ecf6" stroke="#9fb0d8" stroke-width="1"/>';}
  if(kind==='elong'){
    T(W/2,18,'الاستطالة — الزاوية بين الشمس والقمر من موقع الراصد','middle',11,'#f3d27a');
    hz(); sun(54,hy); moon(226,64); T(226,48,'القمر','middle',10);
    out+='<circle cx="160" cy="'+(hy+2)+'" r="3.5" fill="#7ee2a8"/>';
    out+='<line x1="160" y1="'+(hy+2)+'" x2="54" y2="'+hy+'" stroke="#f3c14e" stroke-width="1.2"/>';
    out+='<line x1="160" y1="'+(hy+2)+'" x2="226" y2="64" stroke="#e8ecf6" stroke-width="1.2"/>';
    out+='<path d="M 128 '+(hy-4)+' A 36 36 0 0 0 140 '+(hy-24)+'" fill="none" stroke="#7ee2a8" stroke-width="1.6"/>';
    box(96,hy-62,110,22); T(151,hy-47,'الاستطالة '+nf(el,1)+'°','middle',11,'#7ee2a8');
    T(54,hy+30,'الشمس','middle',10);
    T(W/2,H-8,'الزاوية بين مركزي الشمس والقمر كما تُرى من الراصد','middle',10,'#9fb0d8');
  } else if(kind==='lag'){
    T(W/2,18,'المكث — المدة بين غروب الشمس وغروب القمر','middle',11,'#f3d27a');
    hz(); sun(64,hy); moon(256,hy);
    out+='<line x1="64" y1="'+(hy-46)+'" x2="256" y2="'+(hy-46)+'" stroke="#7ee2a8" stroke-width="1.4" stroke-dasharray="4 3"/>';
    out+='<path d="M64 '+(hy-46)+' l10 -5 v10 z" fill="#7ee2a8"/><path d="M256 '+(hy-46)+' l-10 -5 v10 z" fill="#7ee2a8"/>';
    box(112,hy-72,96,22); T(160,hy-57,'المكث '+(lg===null?'—':nf(lg,0)+' دقيقة'),'middle',11,'#7ee2a8');
    T(64,hy+30,'غروب الشمس','middle',10); T(256,hy+30,'غروب القمر','middle',10);
    T(W/2,H-8,'من غروب الشمس إلى غروب القمر في نفس المساء','middle',10,'#9fb0d8');
  } else if(kind==='arcl'){
    T(W/2,18,'قوس النور — امتداد الجزء المضيء على حدّ الهلال','middle',11,'#f3d27a');
    out+='<path d="M 104 44 A 30 30 0 1 0 104 96 A 23 23 0 1 1 104 44 Z" fill="#e8ecf6"/>';
    out+='<line x1="102" y1="46" x2="102" y2="94" stroke="#7ee2a8" stroke-width="1.4" stroke-dasharray="4 3"/>';
    box(150,52,150,22); T(225,67,'قوس النور '+nf(arcl,1)+'°','middle',11,'#7ee2a8');
    T(150,110,'من طرف الهلال إلى طرفه','start',10,'#9fb0d8');
    T(W/2,H-8,'طول القوس المضيء كما يُرى من موقع الراصد','middle',10,'#9fb0d8');
  } else if(kind==='alt'){
    T(W/2,18,'ارتفاع القمر — الزاوية فوق الأفق عند غروب الشمس','middle',11,'#f3d27a');
    hz(); moon(226,66); T(226,50,'القمر','middle',10);
    out+='<line x1="226" y1="'+hy+'" x2="226" y2="66" stroke="#7ee2a8" stroke-width="1.2" stroke-dasharray="4 3"/>';
    out+='<path d="M 226 '+hy+' A 52 52 0 0 1 254 '+(hy-26)+'" fill="none" stroke="#7ee2a8" stroke-width="1.4"/>';
    box(248,74,58,20); T(277,88,nf(alt,1)+'°','middle',11,'#7ee2a8');
    T(W/2,H-8,'الزاوية بين القمر والأفق عند لحظة غروب الشمس','middle',10,'#9fb0d8');
  } else {
    T(W/2,18,'قوس الرؤية — انخفاض الشمس تحت الأفق عند غروب القمر','middle',11,'#f3d27a');
    hz(); moon(252,hy); T(252,hy-14,'القمر يغرب','middle',10);
    out+='<circle cx="64" cy="'+(hy+30)+'" r="8" fill="#f3c14e" opacity="0.9"/>';
    out+='<line x1="64" y1="'+hy+'" x2="64" y2="'+(hy+30)+'" stroke="#f3c14e" stroke-width="1.2" stroke-dasharray="4 3"/>';
    out+='<path d="M 64 '+hy+' A 30 30 0 0 0 90 '+(hy+16)+'" fill="none" stroke="#7ee2a8" stroke-width="1.4"/>';
    box(150,hy+10,150,20); T(225,hy+24,'قوس الرؤية '+(sd===null?'—':nf(sd,1)+'°'),'middle',11,'#7ee2a8');
    T(64,hy+50,'الشمس','middle',10,'#f3c14e');
    T(W/2,H-4,'الزاوية بين اتجاه الشمس واتجاه الأفق عند غروب القمر','middle',10,'#9fb0d8');
  }
  out+='</svg>';
  return out;
}
function indExplain(kind,r){
  var tz=(typeof CITY!=='undefined'&&CITY&&CITY.tz)?CITY.tz:'UTC';
  var el=r.e.elongG, lg=r.lag, arcl=r.e.ARCL, alt=r.e.alt, sd=r.sunDep;
  var bd=HIS_RULE.band, bm=HIS_RULE.bandLag;
  var ss=fT(r.msS,tz,false), ms=(r.moonset!==null?fT(r.moonset,tz,false):'—');
  function verdict(v,t,band,strict){
    if(v===null||v===undefined||isNaN(v))return ['غير مكتمل','n'];
    if(strict?v>t+band:v>=t+band)return ['كامل','y'];
    if(v>=t-band)return ['غير مكتمل — داخل هامش الشك','o'];
    return ['غير مكتمل','n'];
  }
  var steps=[],res,val;
  if(kind==='elong'){
    val=el;
    steps=['نحدد مكان الشمس ومكان القمر في السماء فوق المدينة في هذه الليلة.',
           'الاستطالة هي الزاوية بين الشمس والقمر من عين الراصد: هذه الليلة '+nf(el,2)+'°.',
           'نأخذ عرض القمر عن مسار الشمس (β = '+sgn(r.e.beta)+nf(Math.abs(r.e.beta),2)+'°) في نفس الحساب، لأن القمر ليس دائمًا على نفس خط الشمس، وهذا يغيّر الزاوية الحقيقية.'];
    res=verdict(el,HIS_RULE.elong,bd,true);
  } else if(kind==='lag'){
    val=lg;
    steps=['غروب الشمس اليوم فالمدينة: '+ss+'.',
           'غروب القمر فنفس المساء: '+ms+'.',
           'المكث هو الفرق بيناتهم: '+(lg===null?'—':nf(lg,0)+' دقيقة')+'.'];
    res=verdict(lg,HIS_RULE.lagMin,bm,false);
  } else if(kind==='arcl'){
    val=arcl;
    steps=['قوس النور هو طول الجزء المضيء من الهلال كما يُرى من المدينة، من طرفه إلى طرفه.',
           'نحسبه من الزاوية بين القمر والشمس ومن حجم قرص القمر: هذه الليلة '+nf(arcl,2)+'°.',
           'كلما كان الهلال أرق كان القوس أقصر، وكلما كان أبعد عن الشمس كان أطول.'];
    res=verdict(arcl,HIS_RULE.arcl,bd,false);
  } else if(kind==='alt'){
    val=alt;
    steps=['نحسب أين يكون القمر عند غروب الشمس: '+ss+'.',
           'ارتفاع القمر فوق الأفق في تلك اللحظة: '+nf(alt,2)+'°.',
           'كلما كان القمر منخفضًا، غرق ضوؤه في الأفق فلم يُرَ.'];
    res=verdict(alt,HIS_RULE.moonAlt,bd,false);
  } else {
    val=sd;
    steps=['نحسب أين تكون الشمس عند غروب القمر: '+ms+'.',
           'قوس الرؤية عندنا هو مقدار انخفاض الشمس تحت الأفق في تلك اللحظة: '+(sd===null?'—':nf(sd,2)+'°')+'.',
           'كلما زاد انخفاض الشمس، زاد الظلام الكافي لرؤية الهلال.'];
    res=verdict(sd,HIS_RULE.sunDep,bd,false);
  }
  var limit={elong:'أكبر من '+HIS_RULE.elong+'°',lag:HIS_RULE.lagMin+' دقيقة',arcl:HIS_RULE.arcl+'°',alt:HIS_RULE.moonAlt+'°',arcv:HIS_RULE.sunDep+'°'}[kind];
  var h='<div class="indh">كيف نحسبها</div><ol class="indl">';
  steps.forEach(function(x){h+='<li>'+esc(x)+'</li>';});
  h+='</ol><div class="indn">أرقام هذه الليلة: '+(kind==='lag'?('الغروب '+ss+' · غروب القمر '+ms+' → المكث '+(lg===null?'—':nf(lg,0)+' دقيقة')):
      ('القيمة '+nf(val,2)+'° · الحد '+limit))+'</div>';
  h+='<div class="indv '+res[1]+'">النتيجة: '+esc(res[0])+'</div>';
  var src={elong:'ifrani-poem',lag:'azb-kush',arcl:'ilmi-10',alt:'azb-shatir',arcv:'azb-def'}[kind];
  if(src)h+='<div style="margin:2px 0 8px"><button type="button" data-libopen="'+src+'" style="background:rgba(126,200,255,.12);color:#9fd8ff;border:1px solid rgba(126,200,255,.4);border-radius:10px;padding:5px 10px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer">النص الذي يدعم هذا المؤشر ←</button></div>';
  return h;
}

function indStrip(r){
  var items=[['elong','الاستطالة'],['lag','المكث'],['arcl','قوس النور'],['alt','ارتفاع القمر'],['arcv','قوس الرؤية']];
  var h='<div class="inds">';
  items.forEach(function(it){h+='<div class="ind">'+indSVG(it[0],r)+indExplain(it[0],r)+'</div>';});
  return h+'</div>';
}

function evModels(e){
  var tl={y:0,o:0,n:0};e.models.forEach(function(x){tl[x.cls]++;});
  var h='<div class="m"><div class="t">الخلاصة بين '+e.models.length+' نماذج</div><span class="chip y">'+CAT.y+': '+tl.y+'</span> <span class="chip o">'+CAT.o+': '+tl.o+'</span> <span class="chip n">'+CAT.n+': '+tl.n+'</span></div>';
  e.models.forEach(function(mr,i){var m=MODELS[i];h+='<div class="m"><div class="t">'+m.n+'</div><span class="chip '+mr.cls+'">'+esc(mr.lvl)+'</span> <span class="sm">'+esc(mr.v)+' · '+esc(mr.val)+'</span>'+(m.id==='app3'?indStrip(e):'')+'<div class="sm">'+esc(m.c)+'<br>المصدر: '+esc(m.s)+'</div></div>';});
  return h;
}
function whyV(e,mr,m){
  var el=e.e.elongG,lg=e.lag,C=mr.cls,s='<div class="vsub" style="line-height:1.9">';
  var nums='الاستطالة '+nf(el,1)+'° والمكث '+(lg===null?'—':nf(lg,0))+' دقيقة وعرض القمر β '+sgn(e.e.beta)+nf(Math.abs(e.e.beta),1)+'°';
  if(C==='y')s+='لماذا «'+CAT.y+'»؟ '+nums+'، أي فوق عتبات معيارك الخمس كلها (الاستطالة بـβ > '+HIS_RULE.elong+'°، المكث ≥ '+HIS_RULE.lagMin+' د، قوس النور ≥ '+HIS_RULE.arcl+'°، الارتفاع ≥ '+HIS_RULE.moonAlt+'°، قوس الرؤية المغربي ≥ '+HIS_RULE.sunDep+'°)، ونموذج «'+esc(m.n)+'» يوافق. يُرى غالبًا بالعين المجردة في سماء صافية.';
  else if(C==='n')s+='لماذا «'+CAT.n+'»؟ '+nums+'. '+((lg!==null&&lg<=0)?'القمر يغرب قبل الشمس أو معها فلا يظهر بعد الغروب. ':'')+(el<7?'الاستطالة أقل من 7°، وهي دون الحد الأدنى الفيزيائي. ':'')+'أو أن شرط نموذج «'+esc(m.n)+'» لم يتحقق.';
  else s+='لماذا «'+CAT.o+'»؟ '+nums+'، أي داخل هامش الشك (±'+nf(HIS_RULE.band,1)+'° و±'+nf(HIS_RULE.bandLag,0)+' دقيقة) حول إحدى عتبات معيارك، أو بين الحدّ الأدنى الفيزيائي (7° ومكث موجب) والعتبة. قد يُرى بمنظار أو بتصوير ولا يُضمن بالعين المجردة.';
  s+='</div><details class="dsec"><summary>تعمّق: القاعدة والمصدر</summary><div class="db"><div class="sm" style="line-height:1.9">'
   +'<b>القواعد الثلاث المعتمدة في التطبيق:</b><br>• الحكم بمعايير الأستاذ سفيان زعيم: يُرى إذا تحققت الخمس كلها بفارق عن العتبة؛ مشكوك فيه إذا كانت إحداها داخل هامش الشك؛ غير مرئي إذا كانت إحداها دون العتبة.<br>• العتبات: الاستطالة المحسوبة بـβ > '+HIS_RULE.elong+'° · المكث '+HIS_RULE.lagMin+' دقيقة (ابن عبد الرازق، العذب الزلال) · قوس النور '+HIS_RULE.arcl+'° (العلمي الحسني) · ارتفاع القمر '+HIS_RULE.moonAlt+'° (ابن عبد الرازق) · قوس الرؤية '+HIS_RULE.sunDep+'° بالتعريف المغربي عند غروب القمر (ابن عبد الرازق).<br>• عمر الهلال يُعرض بالرقم ولا يرفض وحده.<br>• «عودة 2004» معيار قائم بذاته (المنطقة A–F، q، V، ARCV، W) يُعرض ويُحسب مثل باقي المعايير.<br>• قاعدة «الاستطالة أكبر من 10°» قاعدة الأستاذ سفيان زعيم، وهي أشدّ من مناطق عودة التي قد تسمح بالرؤية عند استطالة أقل؛ ومناطق عودة (A–D) معيار قائم بذاته يُعرض مثل باقي المعايير.<br>'
   +'<b>النموذج المختار:</b> '+esc(m.n)+'<br>'+esc(m.c)+'<br>المصدر: '+esc(m.s)+'<br>'
   +'<b>ملاحظة:</b> العتبات الخمس هي معايير الأستاذ سفيان زعيم ومصادرها مذكورة أعلاه؛ والإعلان الرسمي في بلدك هو المعتمد. لكل رقم شرح وإثبات رياضي في «القياسات التفصيلية».'
   +'</div></div></details>';
  return s;
}
function evSummary(e,tz){
  if(e.noSunset)return '<div class="vbig n">لا يوجد غروب عادي لهذه المدينة في هذا اليوم</div>';
  var his=null;e.models.forEach(function(x){if(x.id==='app3')his=x;});
  if(!his)his=e.models[0];
  var mr=his,m=modelById('app3');
  var tl={y:0,o:0,n:0};e.models.forEach(function(x){tl[x.cls]++;});
  return '<div class="vbig '+mr.cls+'">'+mr.lvl+'</div>'
   +'<div class="vsub"><b>معايير الأستاذ سفيان زعيم:</b> الاستطالة المحسوبة بـβ &gt; '+HIS_RULE.elong+'° · المكث '+HIS_RULE.lagMin+' دقيقة (ابن عبد الرازق، العذب الزلال) · قوس النور '+HIS_RULE.arcl+'° (العلمي الحسني) · ارتفاع القمر '+HIS_RULE.moonAlt+'° (ابن عبد الرازق) · قوس الرؤية '+HIS_RULE.sunDep+'° بالتعريف المغربي: انخفاض الشمس تحت الأفق عند غروب القمر (ابن عبد الرازق). وعمر الهلال يُعرض بالرقم ولا يرفض وحده. الحكم ثلاثي: مرئي / مشكوك فيه / غير مرئي، وهامش الشك ±'+nf(HIS_RULE.band,1)+'° و±'+nf(HIS_RULE.bandLag,0)+' دقيقة (قابل للتعديل من أعلى الصفحة).<br>الحكم بالتفصيل في بطاقة «معيارك» أدناه، وهو ثلاثي: مرئي / مشكوك فيه / غير مرئي. الاستطالة المعروضة هي البعد الزاوي الحقيقي بين الشمس والقمر، محسوبًا بعرض القمر β عبر cos E = cosβ·cos(λ☾−λ☉)؛ لو أُسقط β لتغيّر الرقم.</div>'

   +'<div class="vsub">إجماع النماذج: <span class="chip y">'+CAT.y+': '+tl.y+'</span> <span class="chip o">'+CAT.o+': '+tl.o+'</span> <span class="chip n">'+CAT.n+': '+tl.n+'</span></div>'
   +'<div class="vsub">غروب الشمس '+fT(e.msS,tz,false)+' · غروب القمر '+(e.moonset?fT(e.moonset,tz,false):'—')+' · عمر القمر '+(e.ageH<0?'قبل الاقتران بـ '+hm(-e.ageH):hm(e.ageH))+'</div>'+whyV(e,mr,m);
}
function evHtml(e,label,tz){
  if(e.noSunset)return '<div class="card"><h4>'+label+'</h4><div class="sm">لا يوجد غروب عادي لهذه المدينة في هذا اليوم.</div></div>';
  return '<div class="card"><h4>'+label+': '+fD(e.dn,true)+'</h4>'+evMeasures(e,tz)+evModels(e)+'</div>';
}

function legend(){return '<div class="sm" style="margin:4px 2px"><span class="chip y">'+CAT.y+': عتبات معيارك الخمس كلها متحققة بفارق عن الهامش</span> <span class="chip o">'+CAT.o+': إحدى العتبات داخل هامش الشك ±'+nf(HIS_RULE.band,1)+'° / ±'+nf(HIS_RULE.bandLag,0)+' دقيقة</span> <span class="chip n">'+CAT.n+': إحدى العتبات دون قيمتها</span></div>';}
var HC=null;
function curDn(){return localDn(Date.now(),CITY.tz);}
function renderNow(){
  var inp=$('hjDate');if(!inp)return;
  if(!inp.dataset.init){inp.dataset.init=1;var nc=nextConj(jdOfMs(Date.now()));var cd=localDn(msOfJD(nc.jd),CITY.tz);var js0=sunsetDn(cd);if(js0!==null&&nc.jd>js0)cd+=1;var x=fromDn(cd);inp.value=x.y+'-'+pad(x.m)+'-'+pad(x.d);}
  var v=inp.value;var n;if(v){var p=v.split('-');n=dn(+p[0],+p[1],+p[2]);}else n=curDn();
  var es=[];
  for(var i=0;i<2;i++){
    var nn=n+i,js=sunsetDn(nn);var cj;
    if(js===null)cj=conjBefore(HJ.jdFromDate(new Date(nn*864e5+12*3600000))).jd;else cj=conjBefore(js).jd;
    var useC=cj;if(js!==null){var nx=nextConj(js);if((nx.jd-js)*24<30)useC=nx.jd;}
    es.push(evening(nn,useC));
  }
  var e0=es[0],e1=es[1],tz=CITY.tz;
  $('hjNowOut').innerHTML=legend()
   +'<div class="card"><div class="vlab">3) النتيجة — مساء '+fD(e0.dn,true)+'</div>'+evSummary(e0,tz)+'</div>'
   +'<details class="dsec"><summary>القياسات التفصيلية (لكل قيمة زر «الإثبات الرياضي» ورسم توضيحي)</summary><div class="db">'+evMeasures(e0,tz)+'</div></details>'
   +'<details class="dsec"><summary>نتائج النماذج بالتفصيل</summary><div class="db">'+evModels(e0)+'</div></details>'
   +'<details class="dsec"><summary>اليوم التالي: '+fD(e1.dn,true)+'</summary><div class="db">'+evSummary(e1,tz)+evMeasures(e1,tz)+evModels(e1)+'</div></details>';
}
function renderMonths(){
  var sel=$('hjYear');if(!sel)return;var y=Math.min(1571,Math.max(1010,Math.round(+sel.value)||1447));sel.value=y;var mid=MODEL,tz=CITY.tz;
  var out=legend();
  for(var m=1;m<=12;m++){
    var r=monthStart(y,m,mid);
    out+='<div class="card"><h4>'+MN[m-1]+' '+y+' هـ</h4><div class="kv"><span>بداية الشهر المحسوبة ('+modelById(mid).n+')</span><b><span class="st">'+fD(r.start,true)+'</span></b></div><div class="kv"><span>الاقتران</span><b>'+fDT(r.conjMs,tz)+'</b></div>';
    out+='<details><summary>تفاصيل يوم الرصد واليوم التالي ونتائج كل النماذج</summary>'+evHtml(r.evs[0],'يوم الرصد',tz)+evHtml(r.evs[1],'اليوم التالي',tz)+'</details>';
    // side by side per model: start date
    out+='<div class="sm" style="margin-top:8px"><b>بداية الشهر بحسب كل نموذج:</b></div>';
    MODELS.forEach(function(md){var rr=monthStart(y,m,md.id);out+='<div class="kv"><span>'+md.n+'</span><b>'+fD(rr.start,true)+'</b></div>';});
    out+='</div>';
  }
  $('hjMonthsOut').innerHTML=out;
}
function startOfHijri(y,m){return monthStart(y,m,HISM).start;}
function g2h(n){var t=tabFromDn(n),cand=[];
  for(var d=-2;d<=1;d++){var mm=t.m+d,yy=t.y;while(mm<1){mm+=12;yy--;}while(mm>12){mm-=12;yy++;}var s=startOfHijri(yy,mm);if(s<=n)cand.push({y:yy,m:mm,s:s});}
  cand.sort(function(a,b){return b.s-a.s;});var c=cand[0];return {y:c.y,m:c.m,d:n-c.s+1,tab:t};}
function renderConv(){
  var o='';
  var gi=$('hjG'),hy=$('hjHY'),hm_=$('hjHM'),hd=$('hjHD');
  var n;if(gi&&gi.value){var p=gi.value.split('-');n=dn(+p[0],+p[1],+p[2]);}else n=curDn();
  var r=g2h(n);var t=r.tab;
  $('hjConvG').innerHTML='<div class="kv"><span>التاريخ الميلادي</span><b>'+fD(n,true)+'</b></div><div class="kv"><span>الهجري (فلكي، '+modelById(MODEL).n+')</span><b><span class="st">'+r.d+' '+MN[r.m-1]+' '+r.y+'</span></b></div><div class="kv"><span>الهجري الجدولي التقريبي</span><b>'+t.d+' '+MN[t.m-1]+' '+t.y+'</b></div>';
  var y=Math.min(1571,Math.max(1010,Math.round(+hy.value)||1447));var m=+hm_.value,d=+hd.value;var s=startOfHijri(y,m);var len=startOfHijri(m===12?y+1:y,m===12?1:m+1)-s;
  var g=s+d-1;
  $('hjConvH').innerHTML='<div class="kv"><span>'+d+' '+MN[m-1]+' '+y+' هـ (فلكي)</span><b><span class="st">'+fD(g,true)+'</span></b></div><div class="kv"><span>طول الشهر المحسوب</span><b>'+len+' يومًا</b></div>'+(d>len?'<div class="sm">هذا اليوم خارج طول الشهر المحسوب.</div>':'');
}
function renderOcc(){
  var y=Math.min(1571,Math.max(1010,Math.round(+$('hjOY').value)||1447));$('hjOY').value=y;
  var items=[['رأس السنة الهجرية (1 محرم)',1,1],['عاشوراء (10 محرم)',1,10],['المولد النبوي (12 ربيع الأول، حسب المشهور)',3,12],['الإسراء والمعراج (27 رجب، حسب المشهور)',7,27],['ليلة النصف من شعبان (15 شعبان)',8,15],['أول رمضان',9,1],['ليلة القدر المرجّحة (27 رمضان)',9,27],['عيد الفطر',10,1],['يوم عرفة',12,9],['عيد الأضحى',12,10]];
  var o='<div class="card"><h4>المناسبات لعام '+y+' هـ</h4>';
  items.forEach(function(it){
    var st=startOfHijri(y,it[1]),day=st+it[2]-1;
    o+='<div class="kv" style="display:block;padding:10px 0"><span style="display:block;font-weight:700;color:#f3e7c0;line-height:1.8">'+it[0].replace(/\s*\([^)]*\)/,'')+(it[0].indexOf('حسب المشهور')>=0?' (حسب المشهور)':'')+'</span>'
      +'<div style="display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:3px;line-height:1.8"><b style="white-space:normal">'+fD(day,true)+' م</b><b style="white-space:normal;color:#f3d27a">'+it[2]+' '+MN[it[1]-1]+' '+y+' هـ</b></div></div>';
  });
  o+='<div class="sm" style="margin-top:8px;line-height:1.9">تاريخ كل مناسبة محسوب بمعيار الأستاذ سفيان زعيم: بداية كل شهر هجري تُحسب بالضوابط الخمسة، ثم تُعدّ أيام الشهر منها. الحكم التفصيلي لكل ليلة في قسم «رؤية الهلال». الإعلان الرسمي في بلدك هو المعتمد.</div></div>';
  $('hjOccOut').innerHTML=o;
}
var MNS=['محرم','صفر','ربيع1','ربيع2','جماد1','جماد2','رجب','شعبان','رمضان','شوال','ذو ق','ذو ح'];
var GMS=['ينا','فبر','مار','أبر','ماي','يون','يول','غشت','شت','أكت','نون','دجن'];
var OCC=[[1,1,'رأس السنة الهجرية'],[1,10,'عاشوراء'],[3,12,'المولد النبوي'],[7,27,'الإسراء والمعراج'],[8,15,'ليلة النصف من شعبان'],[9,1,'أول رمضان'],[9,27,'ليلة القدر المرجّحة'],[10,1,'عيد الفطر'],[12,9,'يوم عرفة'],[12,10,'عيد الأضحى']];
var CAL={mode:'g',y:0,m:0,hy:0,hm:0};
function occOf(hm,hd){for(var i=0;i<OCC.length;i++)if(OCC[i][0]===hm&&OCC[i][1]===hd)return OCC[i][2];return null;}
function openDay(n){var inp=$('hjDate');if(!inp)return;var x=fromDn(n);inp.value=x.y+'-'+pad(x.m)+'-'+pad(x.d);inp.dataset.init=1;renderNow();if(window.hjGoTab)window.hjGoTab('hjNow');}
function calNav(d){
  if(CAL.mode==='g'){CAL.m+=d;if(CAL.m<1){CAL.m=12;CAL.y--;}if(CAL.m>12){CAL.m=1;CAL.y++;}}
  else{CAL.hm+=d;if(CAL.hm<1){CAL.hm=12;CAL.hy--;}if(CAL.hm>12){CAL.hm=1;CAL.hy++;}}
  renderCal();
}
function renderCal(){
  var out=$('hjCalOut');if(!out||!CITY)return;
  if(!CAL.y){var t0=curDn(),g0=fromDn(t0);CAL.y=g0.y;CAL.m=g0.m;var h0=g2h(t0);CAL.hy=h0.y;CAL.hm=h0.m;}
  var today=curDn();
  var seg='<div class="cseg"><button type="button" id="hjCalG"'+(CAL.mode==='g'?' class="on"':'')+'>شهر ميلادي</button><button type="button" id="hjCalH"'+(CAL.mode==='h'?' class="on"':'')+'>شهر هجري</button></div>';
  var head='<tr>'+['اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت','أحد'].map(function(d){return '<th>'+d+'</th>';}).join('')+'</tr>';
  var title,cells='',occL=[],r,c,n;
  function wd(n){return ((n+4)%7+7)%7;}
  if(CAL.mode==='g'){
    var y=CAL.y,m=CAL.m;title=GM[m-1]+' '+y+' م';
    var first=dn(y,m,1),last=dn(y,m+1,1)-1,off=(wd(first)+6)%7,rows=Math.ceil((off+(last-first+1))/7),k=1-off;
    for(r=0;r<rows;r++){cells+='<tr>';for(c=0;c<7;c++,k++){
      if(k<1||k>(last-first+1)){cells+='<td class="off"></td>';continue;}
      n=first+k-1;var g=g2h(n),oc=occOf(g.m,g.d);
      var cls='';if(n===today)cls+='today ';if(g.d===1)cls+='h1 ';if(oc)cls+='occ';
      cells+='<td data-dn="'+n+'"'+(cls?' class="'+cls.trim()+'"':'')+'><span class="g">'+k+'</span><span class="h">'+(g.d===1?MNS[g.m-1]:g.d+' '+MNS[g.m-1])+'</span></td>';
      if(oc)occL.push(k+' '+GM[m-1]+': '+oc+' ('+g.d+' '+MN[g.m-1]+')');
    }cells+='</tr>';}
  }else{
    var hy=CAL.hy,hm2=CAL.hm;title=MN[hm2-1]+' '+hy+' هـ';
    var ms=monthStart(hy,hm2,MODEL),ms2=monthStart(hm2===12?hy+1:hy,hm2===12?1:hm2+1,MODEL),len=ms2.start-ms.start;
    var off2=(wd(ms.start)+6)%7,rows2=Math.ceil((off2+len)/7),k2=1-off2;
    for(r=0;r<rows2;r++){cells+='<tr>';for(c=0;c<7;c++,k2++){
      if(k2<1||k2>len){cells+='<td class="off"></td>';continue;}
      n=ms.start+k2-1;var x=fromDn(n),oc2=occOf(hm2,k2);
      var cls2='';if(n===today)cls2+='today ';if(k2===1)cls2+='h1 ';if(oc2)cls2+='occ';
      cells+='<td data-dn="'+n+'"'+(cls2?' class="'+cls2.trim()+'"':'')+'><span class="g">'+k2+'</span><span class="h">'+x.d+' '+GMS[x.m-1]+'</span></td>';
      if(oc2)occL.push(k2+' '+MN[hm2-1]+': '+oc2+' ('+fD(n)+')');
    }cells+='</tr>';}
  }
  out.innerHTML=seg+'<table class="cal">'+head+cells+'</table>';
  $('hjCalT').textContent=title;
  $('hjCalM').textContent=modelById(HISM).n+' + عودة (مناطق A–D)';
  $('hjCalOcc').innerHTML=occL.length?('المناسبات هذا الشهر: '+occL.join(' · ')):'';
  $('hjCalG').onclick=function(){if(CAL.mode!=='g'){CAL.mode='g';renderCal();}};
  $('hjCalH').onclick=function(){if(CAL.mode!=='h'){CAL.mode='h';renderCal();}};
  $('hjCalP').onclick=function(){calNav(-1);};
  $('hjCalN').onclick=function(){calNav(1);};
  if(!out._wired){out._wired=1;out.addEventListener('click',function(ev){var t=ev.target;while(t&&t!==out&&!(t.tagName==='TD'&&t.getAttribute('data-dn')))t=t.parentNode;if(t&&t.getAttribute&&t.getAttribute('data-dn'))openDay(+t.getAttribute('data-dn'));});}
}

function mathHtml(){return '<div class="card"><h4>الطريقة والمعادلات</h4><pre>1) الاقتران (القمر الجديد): تقدير أولي بخوارزمية Jean Meeus الفصل 49 (JDE = 2451550.09766 + 29.530588861·k + حدود دورية)، ثم تدقيق بطريقة نيوتن على f(t) = λ☾(t) − λ☉(t) = 0 (خطا الطول الإكليلي الظاهريان) بمعدل 12.1907°/يوم. التحويل من زمن الديناميكا إلى التوقيت العالمي: UT = TT − ΔT.\n2) موضع الشمس والقمر (دقة عالية): الشمس بنظرية VSOP87D (Bretagnon وFrancou) للأرض مع الاضطراب النتوئي Δψ (1980 IAU) والزيغ الضوئي −20.4898″/R. القمر بنظرية ELP/MPP02 (Chapront وFrancou، متوافقة مع DE405) مع Δψ وزمن الضوء. التحويل إلى الاستواء بالميل الحقيقي ε = ε₀ + Δε. الزمن النجمي الظاهري GAST = GMST + Δψ cos ε. المكتبة: astronomia (MIT).\n3) الارتفاع والسمت: sin(h) = sinφ·sinδ + cosφ·cosδ·cosH، مع تصحيح اختلاف المنظر للقمر (Meeus الفصل 40).\n4) غروب الشمس: حين يكون ارتفاع مركز الشمس −0.8333° (انكسار 34′ + نصف القطر 16′)، بطريقة نيوتن.\n5) غروب القمر: حين يكون ارتفاع المركز الظاهري −0.5667° تقريبًا؛ المكث = غروب القمر − غروب الشمس.\n6) الاستطالة: cos E = sinδ₁·sinδ₂ + cosδ₁·cosδ₂·cos(α₁−α₂) بالإحداثيات الاستوائية، وبالإحداثيات البروجية cos E = sinβ☾·sinβ☉ + cosβ☾·cosβ☉·cos(λ☾−λ☉) حيث β عرض القمر عن مسير الشمس وβ☉ ≈ 0. قوس النور ARCL هي الزاوية بين مركزي الشمس والقمر من موقع الراصد؛ قوس الرؤية ARCV = ارتفاع القمر − ارتفاع الشمس.\n7) عرض الهلال: W = SD·(1 − cos ARCL) بالدقائق القوسية، حيث SD نصف القطر الظاهري للقمر (0.2725 × اختلاف المنظر الأفقي).\n8) الجزء المضاء: k = (1 − cos E)/2.\n9) يالوب: q = (ARCV − (11.8371 − 6.3226W + 0.7319W² − 0.1018W³)) / 10، وعودة: V = ARCV − (7.1651 − 6.3226W + 0.7319W² − 0.1018W³)، عند الزمن الأفضل = غروب الشمس + (4/9) المكث.\n10) بداية الشهر المحسوبة: أول مساء بعد الاقتران يحقق شرط النموذج المختار يكون يوم الرصد، واليوم التالي له أول الشهر. ربط الأشهر بالسنوات الهجرية يتم بتقويم جدولي تقريبي ثم يُصحَّح بأقرب اقتران.\n11) «الإثبات الرياضي»: لكل قيمة في تبويب «الهلال عند الغروب» زر يعرض الاشتقاق الفيزيائي والرياضي بالأرقام الفعلية لمدينتك وتاريخك.</pre></div><div class="card"><h4>الدقة والتحقق</h4><div id="hjAcc" class="sm" style="font-size:13px;line-height:1.9"></div></div><div class="card"><h4>المصادر</h4><div class="sm" style="font-size:12.5px;line-height:2">• Jean Meeus، Astronomical Algorithms، الطبعة الثانية (الفصول 25، 40، 47، 49).<br>• Yallop B. D.، NAO Technical Note No. 69 (1997): https://webspace.science.uu.nl/~gent0113/islam/islam_lunvis_method.htm<br>• Odeh M. Sh.، New Criterion for Lunar Crescent Visibility، Experimental Astronomy 18 (2004).<br>• معايير يالوب وعودة بجداولها: https://github.com/hsravat-4590/moon-sighting<br>• حد دانجون 7°: Danjon 1932، ومراجعته في Ilyas وGuessoum: https://astronomycenter.net/pdf/guessoum_2000.pdf<br>• قرارات إسطنبول 1978 (قراءات متفاوتة: «و» أو «أو» بين الارتفاع والاستطالة): https://jurnal.umsu.ac.id/index.php/alhisab/article/download/21764/pdf_1<br>• مابيمس 2021 (3° و6.4°): https://www.brin.go.id/en/news/117816/indonesia-applies-new-criteria-for-determining-the-hijri-month<br>• نظريات الحركة: VSOP87D (Bretagnon وFrancou 1988) وELP/MPP02 (Chapront وFrancou 2003) عبر مكتبة astronomia (رخصة MIT): https://github.com/commenthol/astronomia<br>• التحقق: JPL DE440s (ناسا، بيانات عامة) عبر مكتبة Skyfield (MIT): https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/de440s.bsp<br>• المدن والإحداثيات والمناطق الزمنية: GeoNames (cities15000، رخصة CC BY 4.0): https://download.geonames.org/export/dump/</div></div>';}
var ACC='';
var HJDN=null;
function dispNames(){var L=(window.I18N&&I18N.lang)||'ar';if(!HJDN||HJDN.__l!==L){try{HJDN=new Intl.DisplayNames([L],{type:'region'});HJDN.__l=L;}catch(e){try{HJDN=new Intl.DisplayNames(['ar'],{type:'region'});HJDN.__l='ar';}catch(e2){HJDN=null;}}}return HJDN;}
function coName(cc){var n=dispNames();if(n){try{var x=n.of(cc);if(x)return x;}catch(e){}}return DB.ctry[cc][0];}
function normAr(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[ً-ْٰـ]/g,'');}
function buildPick(){
  var co=$('hjCo');
  var codes=Object.keys(DB.ctry).sort(function(a,b){return coName(a).localeCompare(coName(b),(window.I18N&&I18N.lang)||'ar');});
  co.innerHTML=codes.map(function(c){return '<option value="'+c+'">'+esc(coName(c))+' ('+DB.ctry[c][1].length+')</option>';}).join('');
  var saved=null;try{saved=JSON.parse(localStorage.getItem('hjCity')||'null');}catch(e){}
  co.value=(saved&&DB.ctry[saved.cc])?saved.cc:'MA';
  fillCities(saved&&saved.cc===co.value?saved.i:0);
  co.onchange=function(){$('hjCs').value='';$('hjSres').innerHTML='';fillCities(0);};
  $('hjCi').onchange=function(){setCity();};
  $('hjCs').oninput=function(){renderSearch();};
  var mo=$('hjMo');mo.innerHTML=MODELS.map(function(m){return '<option value="'+m.id+'">'+m.n+'</option>';}).join('');mo.value=MODEL;
  mo.onchange=function(){MODEL=mo.value;try{localStorage.setItem('hjModel',MODEL);}catch(e){}refreshAll();};
  var host=mo.parentNode;
  if(host&&!$('hjBandDeg')){
    var bs=document.createElement('div');bs.className='sm';bs.style.cssText='margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px';
    bs.innerHTML='<span>هامش الشك في «معيارك»: زاوية ±</span><input id="hjBandDeg" type="number" min="0" max="5" step="0.5" style="width:72px" value="'+HIS_RULE.band+'"><span>° · زمن ±</span><input id="hjBandMin" type="number" min="0" max="60" step="5" style="width:72px" value="'+HIS_RULE.bandLag+'"><span>دقيقة</span>';
    host.appendChild(bs);
    var bd=$('hjBandDeg'),bm=$('hjBandMin');
    bd.onchange=function(){var v=parseFloat(bd.value);if(!isFinite(v)||v<0)v=1;HIS_RULE.band=v;try{localStorage.setItem('hjBandDeg',String(v));}catch(e){}refreshAll();};
    bm.onchange=function(){var v=parseFloat(bm.value);if(!isFinite(v)||v<0)v=10;HIS_RULE.bandLag=v;try{localStorage.setItem('hjBandMin',String(v));}catch(e){}refreshAll();};
  }
}
function fillCities(sel){
  var cc=$('hjCo').value,list=DB.ctry[cc][1],q=normAr($('hjCs').value).trim();
  var idx=[];list.forEach(function(c,i){if(c[0].indexOf('http')>-1)return;if(!q||normAr(c[0]).indexOf(q)>-1||(c[1]&&normAr(c[1]).indexOf(q)>-1))idx.push(i);});
  var ci=$('hjCi'),AR=(!window.I18N||I18N.lang==='ar');ci.innerHTML=idx.slice(0,800).map(function(i){var c=list[i];return '<option value="'+i+'">'+(AR?(esc(c[1]||c[0])+(c[1]?' — '+esc(c[0]):'')):esc(c[0]||c[1]))+'</option>';}).join('');
  if(sel!==null&&sel!==undefined&&list[sel]){ci.value=String(sel);if(ci.value!==String(sel)){ci.innerHTML+='<option value="'+sel+'">'+esc(list[sel][1]||list[sel][0])+'</option>';ci.value=String(sel);}}
  setCity();
}
function searchCities(q){
  var res=[],codes=Object.keys(DB.ctry),k,i;
  for(k=0;k<codes.length;k++){var cc=codes[k],list=DB.ctry[cc][1];
    for(i=0;i<list.length;i++){var c=list[i];if(c[0].indexOf('http')>-1)continue;
      var la=normAr(c[0]),ar=normAr(c[1]||'');var s=-1;
      if(la.indexOf(q)===0||ar.indexOf(q)===0)s=0;else if(la.indexOf(q)>-1||ar.indexOf(q)>-1)s=1;
      if(s>-1)res.push({cc:cc,i:i,s:s,p:c[5]||0});}}
  res.sort(function(a,b){return a.s-b.s||b.p-a.p;});
  return res;
}
function renderSearch(){
  var box=$('hjSres');var q=normAr($('hjCs').value).trim();
  if(!q){box.innerHTML='';return;}
  var r=searchCities(q).slice(0,12);
  if(!r.length){box.innerHTML='<div class="sm">لا نتائج مطابقة. جرّب صياغة أخرى، بالعربية أو بالحروف اللاتينية.</div>';return;}
  var h='';
  r.forEach(function(x){var c=DB.ctry[x.cc][1][x.i];
    h+='<button type="button" data-cc="'+x.cc+'" data-i="'+x.i+'"><b>'+esc(c[1]||c[0])+'</b>'+(c[1]?' — '+esc(c[0]):'')+' <span class="sm">· '+esc(coName(x.cc))+'</span></button>';});
  box.innerHTML=h;
  Array.prototype.forEach.call(box.querySelectorAll('button'),function(b){b.onclick=function(){pickCity(b.getAttribute('data-cc'),+b.getAttribute('data-i'));};});
}
function pickCity(cc,i){
  if(!DB.ctry[cc]||!DB.ctry[cc][1][i])return;
  $('hjCo').value=cc;$('hjCs').value='';$('hjSres').innerHTML='';
  fillCities(i);
}

function devTz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){return '';}}
function resolveTz(real,mode){
  if(mode&&mode!=='auto'&&!isNaN(+mode))return 'FIX:'+Math.round(+mode*60);
  return real;}
function offLabel(m){var a=Math.abs(m),h=Math.floor(a/60),mm=a%60;return 'GMT'+(m<0?'-':'+')+h+(mm?':'+pad(mm):'');}
function gmtWord(){return ((window.I18N&&I18N.lang)||'ar')==='ar'?'غرينيتش':'Greenwich';}
function offName(m){return gmtWord()+' \u2066'+offLabel(m)+'\u2069';}
function fillTz(){
  var el=$('hjTz');if(!el||!CITY)return;
  var h='<option value="auto">تلقائي (من ساعة الهاتف)</option>';
  for(var k=-12;k<=14;k++)h+='<option value="'+k+'">'+(k===0?gmtWord()+' \u2066GMT+0\u2069':'\u2066GMT'+(k<0?'-':'+')+Math.abs(k)+'\u2069')+'</option>';
  el.innerHTML=h;el.value=CITY.tzMode;showTz();}
function showTz(){
  var i=$('hjTzInfo');if(!i||!CITY)return;
  var now=Date.now(),o=tzOff(now,CITY.tz),dv=-new Date(now).getTimezoneOffset();
  var src=CITY.tzMode==='auto'?'تلقائي: يتبع ساعة هاتفك':'اخترته أنت يدويًا';
  var dvn=(CITY.tzMode!=='auto'&&dv!==o)?'<br>ساعة هذا الجهاز تقرأ الآن '+offLabel(dv)+'.':'';
  var bd=$('hjTzBadge');if(bd)bd.innerHTML='التوقيت المعتمد: <span style="direction:ltr;display:inline-block">'+offName(o)+'</span> — '+(CITY.tzMode==='auto'?'تلقائي':'مختار');
  i.innerHTML='التوقيت المستعمل في كل الأوقات: <b style="color:#f3d27a;direction:ltr;display:inline-block">'+offLabel(o)+'</b> — '+src+'.'+dvn+((CITY.cc==='MA')?'<br>قانونيًا يعتمد المغرب توقيت غرينيتش (GMT) دائمًا منذ 20 شتنبر 2026 (المرسوم 2.26.530). والتوقيت المعروض هنا يتبع اختيارك أو ساعة هاتفك.':'');}
function setTzMode(v){if(!CITY)return;CITY.tzMode=v;try{localStorage.setItem('hjTz|'+CITY.cc+'|'+CITY.i,v);}catch(e){}CITY.tz=resolveTz(CITY.tzReal,v);var p=$('hjPD');if(p)delete p.dataset.init;showTz();refreshAll();}
document.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='hjTz')setTzMode(ev.target.value);});
function setCity(){
  var cc=$('hjCo').value,i=+$('hjCi').value,c=DB.ctry[cc][1][i];if(!c)return;
  var nm=c[1]||c[0];
  var tzReal=DB.tz[c[4]],tzMode='auto';try{tzMode=localStorage.getItem('hjTz|'+cc+'|'+i)||'auto';}catch(e){}
  CITY={key:cc+'|'+i,cc:cc,i:i,name:nm,lat:c[2],lon:c[3],tzReal:tzReal,tzMode:tzMode,tz:resolveTz(tzReal,tzMode)};
  try{localStorage.setItem('hjCity',JSON.stringify({cc:cc,i:i}));}catch(e){}
  $('hjCur').innerHTML='المدينة المختارة: <b>'+esc(nm)+(c[1]?' ('+esc(c[0])+')':'')+' — '+esc(coName(cc))+'</b>';
  $('hjCinfo').textContent='خط العرض '+c[2].toFixed(3)+'°، خط الطول '+c[3].toFixed(3)+'°، المنطقة الزمنية '+CITY.tzReal;
  fillTz();refreshAll();
}
function refreshAll(){if(!CITY)return;renderNow();renderMonths();renderConv();renderOcc();renderCal();renderPray();}
var built=false;
window.hjOpen=function(){
  if(built){refreshAll();return;}
  fetch('hijri/cities.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    DB=j;built=true;try{MODEL=localStorage.getItem('hjModel')||HISM;}catch(e){}
    var sec=$('pg-hijri');
    sec.insertAdjacentHTML('afterbegin',CSS);
    var tg=tabFromDn(Math.round(Date.now()/864e5));
    var yrs='';for(var y=tg.y-65;y<=tg.y+65;y++)yrs+='<option value="'+y+'"'+(y===tg.y?' selected':'')+'>'+y+' هـ</option>';
    var mopt=MN.map(function(n,i){return '<option value="'+(i+1)+'"'+(i+1===tg.m?' selected':'')+'>'+n+'</option>';}).join('');
    var d0=new Date();var iso=d0.getFullYear()+'-'+pad(d0.getMonth()+1)+'-'+pad(d0.getDate());
    var h='<div id="hjPick">'+cityHtml()+'</div>'
     +'<style>#hjSub button{flex:1 1 22%;border:1px solid rgba(212,175,55,.35);background:transparent;color:#d8e0f5;border-radius:20px;padding:9px 4px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}#hjSub button.on{background:linear-gradient(135deg,#f3d27a,#b98a1f);color:#1b1300;border-color:transparent}</style><div id="hjSub" style="display:none;gap:6px;margin:10px 0 4px"><button type="button" data-s="hjCal">شهر</button><button type="button" data-s="hjMonths">بدايات الأشهر</button><button type="button" data-s="hjOcc">المناسبات</button><button type="button" data-s="hjConv">تحويل</button></div><div class="sm" id="hjSubH" style="display:none"></div>'
     +'<div class="hj" id="hjNow"><div class="card"><h4>2) اختر تاريخ يوم الرصد</h4><label>التاريخ الميلادي لمساء الرصد</label><input type="date" id="hjDate" value="'+iso+'"><div class="sm" style="margin-top:6px">تُعرض القيم ليوم الرصد واليوم التالي له. التاريخ الافتراضي هو مساء الاقتران القادم؛ غيّره لأي تاريخ.</div></div><div id="hjNowOut"></div></div>'
     +'<div class="hj" id="hjCal"><div class="card"><h4>التقويم: الهجري والميلادي معًا</h4><div class="calnav"><button type="button" id="hjCalP" title="الشهر السابق">→</button><div class="t" id="hjCalT"></div><button type="button" id="hjCalN" title="الشهر التالي">←</button></div><div id="hjCalOut"></div><div class="occl" id="hjCalOcc"></div><div class="sm" style="margin-top:8px">انقر أي يوم لفتح تفاصيل رؤية الهلال لمسائه. التواريخ الهجرية محسوبة فلكيًا بنموذج «<span id="hjCalM"></span>» للمدينة المختارة، والإعلان الرسمي في بلدك هو المعتمد.</div></div></div>'
     +'<div class="hj" id="hjMonths"><div class="card"><h4>أشهر السنة الهجرية</h4><label>السنة</label><input type="number" id="hjYear" min="1010" max="1571" value="'+tg.y+'"><div class="sm">النطاق المدعوم: 1010 إلى 1571 هـ (نحو 1601 إلى 2149 م)</div></div><div id="hjMonthsOut"></div></div>'
     +'<div class="hj" id="hjConv"><div class="card"><h4>التحويل بين الهجري والميلادي</h4><label>من ميلادي إلى هجري</label><input type="date" id="hjG" value="'+iso+'"><div id="hjConvG"></div><label style="margin-top:10px">من هجري إلى ميلادي</label><div class="row2"><div><select id="hjHM">'+mopt+'</select></div><div><input id="hjHY" type="number" value="'+tg.y+'"></div></div><label>اليوم</label><input id="hjHD" type="number" min="1" max="30" value="1"><div id="hjConvH"></div></div></div>'
     +'<div class="hj" id="hjOcc"><div class="card"><h4>المناسبات</h4><label>السنة الهجرية</label><input type="number" id="hjOY" min="1010" max="1571" value="'+tg.y+'"></div><div id="hjOccOut"></div></div>'
     +'<div class="hj" id="hjPray"><div class="card"><h4>حساب مواقيت الصلاة فلكيًا</h4><div class="sm" style="line-height:1.9">الصلاة مرتبطة بموضع الشمس: الفجر والعشاء بزاوية تحت الأفق، والظهر بزوال الشمس، والعصر بطول الظل، والمغرب بالغروب. نحسب كل وقت من موقع الشمس الفعلي في مدينتك ثم نعرض الخطوات بأرقام اليوم.</div><label style="margin-top:8px">التاريخ</label><input type="date" id="hjPD"><label>طريقة الحساب</label><select id="hjPM"></select><label>العصر</label><select id="hjPA"><option value="1">الظل مثل (الجمهور)</option><option value="2">الظل مثلان (الحنفي)</option></select></div><div id="hjPrayOut"></div></div>'
     +'<div class="hj" id="hjGlobe">'+glHtml()+'</div>'
     +'<div class="hj" id="hjSun">'+suHtml()+'</div>'
     +'<div class="hj" id="hjSky"></div>'
     +'<div class="hj" id="hjMath">'+mathHtml()+'</div>';
    sec.insertAdjacentHTML('beforeend',h);
    $('hjAcc').innerHTML=ACC||'';
    buildPick();
    ['hjDate'].forEach(function(i){$(i).onchange=renderNow;});
    $('hjYear').onchange=renderMonths;['hjG','hjHM','hjHY','hjHD'].forEach(function(i){$(i).onchange=renderConv;$(i).oninput=renderConv;});$('hjOY').onchange=renderOcc;
    if(window.hjAfterBuild)window.hjAfterBuild();
  }).catch(function(){var sec=$('pg-hijri');if(sec&&!built)sec.insertAdjacentHTML('afterbegin','<div class="hj"><div class="warn">تعذّر تحميل بيانات المدن. افتح التطبيق من النشر (يحتاج مجلد hijri).</div></div>');});
};
window.hjSetAcc=function(t){ACC=t;var e=$('hjAcc');if(e)e.innerHTML=t;};
window.HJAPP={g2h:g2h,monthStart:monthStart,setCity:function(c){CITY=c;},tabFromDn:tabFromDn,kOf:kOf,tabJD:tabJD,MODELS:MODELS,evening:evening,sunsetDn:sunsetDn,setModel:function(m){MODEL=m;},fD:fD,dn:dn,startOfHijri:startOfHijri};
/* v5.5: حساب مواقيت الصلاة فلكيا */
var PM={
 MA:{n:'المغرب: على نمط جدول وزارة الأوقاف (اقتراح)',fa:19,ia:17,sr:-3,dh:5,mg:5,asr:1,src:'زوايا 19° و17° ودقائق الاحتياط (الظهر +5، المغرب +5، الشروق −3) مأخوذة من مواقع حساب تقلّد جدول الوزارة (awqatly.com وfajr على GitHub وsalaahdaily.com). الوزارة لا تنشر معاملات حسابها، فهذه نسخة تقريبية وليست رسمية.'},
 MWL:{n:'رابطة العالم الإسلامي',fa:18,ia:17,sr:0,dh:0,mg:0,asr:1,src:'praytimes.org/docs/methods'},
 EG:{n:'الهيئة المصرية العامة للمساحة',fa:19.5,ia:17.5,sr:0,dh:0,mg:0,asr:1,src:'praytimes.org/docs/methods'},
 MK:{n:'جامعة أم القرى (مكة)',fa:18.5,im:90,sr:0,dh:0,mg:0,asr:1,src:'praytimes.org/docs/methods (العشاء 90 دقيقة بعد المغرب، و120 في رمضان ولا يطبّقها التطبيق)'},
 KA:{n:'جامعة العلوم الإسلامية بكراتشي',fa:18,ia:18,sr:0,dh:0,mg:0,asr:1,src:'praytimes.org/docs/methods'},
 NA:{n:'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',fa:15,ia:15,sr:0,dh:0,mg:0,asr:1,src:'praytimes.org/docs/methods'}
};
function pmDefault(cc){return cc==='MA'?'MA':cc==='SA'?'MK':cc==='EG'?'EG':(cc==='PK'||cc==='IN'||cc==='BD'||cc==='AF')?'KA':(cc==='US'||cc==='CA')?'NA':'MWL';}
function prayCalc(dnum,lat,lon,tz,P,asrN){
  var R=Math.PI/180,jd,ms=dnum*864e5+43200000-lon/15*3600000;
  for(var k=0;k<3;k++){
    jd=jdOfMs(ms);
    for(var i=0;i<4;i++){var s=HJ.sunAlt(jd,lat,lon);var HA=((HJ.gmst(jd)+lon-s.ra+540)%360+360)%360-180;jd-=HA/360.9856;}
    ms=msOfJD(jd);var d=localDn(ms,tz);if(d>dnum)ms-=864e5;else if(d<dnum)ms+=864e5;else break;
  }
  var T=HJ.sunAlt(jd,lat,lon),dec=T.dec;
  function alt(j){return HJ.sunAlt(j,lat,lon).alt;}
  function find(tg,before){var lo=before?jd-0.5:jd,hi=before?jd:jd+0.5;var fl=alt(lo)-tg,fh=alt(hi)-tg;
    if(before?!(fl<0&&fh>0):!(fh<0&&fl>0))return null;
    for(var i=0;i<40;i++){var mid=(lo+hi)/2,fm=alt(mid)-tg;if((fm<0)===(fl<0)){lo=mid;fl=fm;}else hi=mid;}
    return (lo+hi)/2;}
  var asrAlt=Math.atan(1/(asrN+Math.tan(Math.abs(lat-dec)*R)))/R;
  var o={jdT:jd,msT:ms,dec:dec,asrAlt:asrAlt,asrN:asrN};
  o.rise=find(-0.8333,true);o.set=find(-0.8333,false);o.fajr=find(-P.fa,true);o.asr=find(asrAlt,false);
  o.isha=P.im?null:find(-P.ia,false);
  return o;
}
function rnd(ms){return Math.round(ms/60000)*60000;}
window.renderPray=renderPray;function renderPray(){
  var out=$('hjPrayOut');if(!out||!CITY)return;
  var mo=$('hjPM'),inp=$('hjPD');
  if(!mo.dataset.init){mo.dataset.init=1;var h='';for(var k in PM)h+='<option value="'+k+'">'+PM[k].n+'</option>';mo.innerHTML=h;}
  if(mo.dataset.cc!==CITY.cc){mo.dataset.cc=CITY.cc;mo.value=pmDefault(CITY.cc);}
  if(!inp.dataset.init){inp.dataset.init=1;var x=fromDn(localDn(Date.now(),CITY.tz));inp.value=x.y+'-'+pad(x.m)+'-'+pad(x.d);}
  var P=PM[mo.value],isDef=(mo.value===pmDefault(CITY.cc)),asrN=+$('hjPA').value;
  var v=inp.value.split('-'),dd=dn(+v[0],+v[1],+v[2]),tz=CITY.tz,lat=CITY.lat,lon=CITY.lon,R=Math.PI/180;
  var c=prayCalc(dd,lat,lon,tz,P,asrN);
  var M=function(j,add){return j===null?null:rnd(msOfJD(j)+(add||0)*60000);};
  var dh=rnd(c.msT+P.dh*60000),sr=M(c.rise,P.sr),fj=M(c.fajr,0),sset=c.set===null?null:msOfJD(c.set),as=M(c.asr,0),mg=sset===null?null:rnd(sset+P.mg*60000),is=P.im?(sset===null?null:rnd(sset+P.mg*60000+P.im*60000)):M(c.isha,0);
  var T=function(ms){return ms===null?'<span class="sm">لا يتحقق اليوم</span>':fT(ms,tz,false);};
  var f2=function(x,d){return x.toFixed(d===undefined?2:d);};
  function hms(h){var t=Math.round(h*3600),a=Math.abs(t);return (t<0?'-':'')+pad(Math.floor(a/3600))+':'+pad(Math.floor(a%3600/60))+':'+pad(a%60);}
  function Hang(alt,dc){var cs=(Math.sin(alt*R)-Math.sin(lat*R)*Math.sin(dc*R))/(Math.cos(lat*R)*Math.cos(dc*R));return {cs:cs,H:Math.acos(cs)/R};}
  var utcMin=((c.msT%864e5)+864e5)%864e5/60000,p=tzParts(c.msT,tz),locMin=p.hour*60+p.minute+p.second/60,off=locMin-utcMin;off=((off+720)%1440+1440)%1440-720;
  var eot=720-4*lon-utcMin+(0);eot=((eot+720)%1440+1440)%1440-720;
  function step(name,time,meaning,body){return '<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#f3d27a;font-size:15px">'+name+'</b><b style="font-size:24px;direction:ltr">'+time+'</b></div><div class="sm" style="line-height:1.9;margin:4px 0">'+meaning+'</div>'+(body?'<details class="dsec"><summary>كيف حُسب؟ الخطوات بأرقام هذا اليوم</summary><div class="db">'+body+'</div></details>':'')+'</div>';}
  function ang(label,alt,dc,ev,isAfter){
    var r=Hang(alt,dc);if(isNaN(r.H))return '<div class="sm">لا تصل الشمس إلى هذه الزاوية اليوم في هذا العرض.</div>';
    return F('الرموز: h ارتفاع الشمس المطلوب، δ ميل الشمس، φ خط عرض المدينة، H زاوية الساعة.\nh = '+f2(alt,3)+'°\nδ = '+f2(dc,3)+'°   φ = '+f2(lat,3)+'°\ncos H = (sin h − sin φ · sin δ) / (cos φ · cos δ)\ncos H = '+f2(r.cs,5)+'\nH = '+f2(r.H,3)+'° = '+hms(r.H/15)+'\n'+ev+': الظهر الفلكي '+(isAfter?'زائد ':'ناقص ')+hms(r.H/15)+' (H مقسومة على 15 تعطي الساعات)');}
  var body=F('الرموز: λ خط الطول، EoT معادلة الزمن (فرق الشمس الحقيقية عن المتوسطة)، δ ميل الشمس.\nDhuhr = 12:00 + UTC offset − λ/15 − EoT\nλ = '+f2(lon,3)+'°  ,  λ/15 = '+hms(lon/15)+'\nUTC offset = '+(off>=0?'+':'')+f2(off/60,2)+' h\nEoT = '+f2(eot,2)+' min\nDhuhr = '+hms(((c.msT+off*60000)%864e5+864e5)%864e5/3600000)+'\nδ = '+f2(c.dec,3)+'°');
  function tms(ms){if(ms===null)return '—';var q=tzParts(ms,tz);return pad(q.hour)+':'+pad(q.minute)+':'+pad(q.second);}
  function dif(ms){var t=Math.abs(Math.round((ms-c.msT)/1000));return pad(Math.floor(t/3600))+':'+pad(Math.floor(t%3600/60))+':'+pad(t%60);}
  function row(nm,ang,calc,raw,adj,fin){return '<div style="padding:9px 0;border-bottom:1px solid #ffffff1c"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:18px;color:#fff">'+nm+'</b><b style="font-size:24px;color:#f3d27a;direction:ltr">'+fin+'</b></div><div style="font-size:14px;color:#c3d0ee;line-height:1.8;margin-top:2px">زاوية الشمس: <b style="direction:ltr;display:inline-block">'+ang+'</b><br>الحساب: <span style="direction:ltr;display:inline-block">'+calc+'</span><br>النتيجة قبل التقريب: <span style="direction:ltr;display:inline-block">'+raw+'</span>'+(adj?' · '+adj:'')+'</div></div>';}
  var noon=tms(c.msT),pm=function(v){return v?(v>0?'+':'')+v+' د احتياط':'';};
  var numCard='<div class="card" style="padding:12px"><h3 style="margin:0 0 4px;font-size:20px;color:#f3d27a">الحساب الرقمي لكل صلاة <span style="font-size:13px;color:#9fe3b0">(اقتراح)</span></h3><div style="font-size:14px;color:#c3d0ee;line-height:1.8">لـ '+esc(CITY.name)+' في '+fD(dd,true)+'. الظهر الفلكي (أعلى نقطة للشمس) = <b style="direction:ltr;display:inline-block;color:#fff">'+noon+'</b>، وميل الشمس δ = <b style="direction:ltr;display:inline-block;color:#fff">'+f2(c.dec,3)+'°</b>. كل صلاة = الظهر الفلكي ± الزمن الذي تحتاجه الشمس لتصل إلى الزاوية المطلوبة. التقريب إلى أقرب دقيقة. الأرقام بتوقيت العرض المعتمد.</div>'
   +row('الفجر','−'+P.fa+'°','الظهر '+noon+' − '+(c.fajr===null?'—':dif(msOfJD(c.fajr))),tms(c.fajr===null?null:msOfJD(c.fajr)),'',T(fj))
   +row('الشروق','−0.833°','الظهر '+noon+' − '+(c.rise===null?'—':dif(msOfJD(c.rise))),tms(c.rise===null?null:msOfJD(c.rise)),pm(P.sr),T(sr))
   +row('الظهر','0° (أعلى نقطة)','الظهر الفلكي '+noon,noon,pm(P.dh),T(dh))
   +row('العصر','+'+f2(c.asrAlt,2)+'° (ظل '+(asrN===2?'مثلان':'مثل')+')','الظهر '+noon+' + '+(c.asr===null?'—':dif(msOfJD(c.asr))),tms(c.asr===null?null:msOfJD(c.asr)),'',T(as))
   +row('المغرب','−0.833°','الظهر '+noon+' + '+(c.set===null?'—':dif(msOfJD(c.set))),tms(c.set===null?null:msOfJD(c.set)),pm(P.mg),T(mg))
   +(P.im?row('العشاء',P.im+' د بعد المغرب','المغرب + '+P.im+' د',tms(is),'',T(is)):row('العشاء','−'+P.ia+'°','الظهر '+noon+' + '+(c.isha===null?'—':dif(msOfJD(c.isha))),tms(c.isha===null?null:msOfJD(c.isha)),'',T(is)))
   +'<div class="sm" style="margin-top:8px;line-height:1.8">اقتراح مقلَّد وليس جدول الأوقاف الرسمي. التفاصيل الكاملة بالمعادلات تحت كل صلاة («كيف حُسب؟»).</div></div>';
  var htm=numCard
   +'<div class="card"><h4>3) أوقات الصلاة: '+esc(CITY.name)+'، '+fD(dd,true)+'</h4><div style="margin:4px 0 8px;padding:6px 10px;border-radius:10px;background:#1c2c6e;border:1px solid #d4af37;color:#f3d27a;font-weight:700">التوقيت المعتمد: <span style="direction:ltr;display:inline-block">'+offName(tzOff(c.msT,tz))+'</span> <span class="sm">(غيّره من القائمة تحت اختيار المدينة)</span></div><div class="sm" style="line-height:1.9">الطريقة: <b>'+esc(P.n)+'</b>'+(isDef?' (الافتراضية المقترحة لهذه الدولة)':'')+'. الزوايا: الفجر '+P.fa+'°'+(P.im?'، العشاء '+P.im+' دقيقة بعد المغرب':'، العشاء '+P.ia+'°')+'. العصر: '+(asrN===2?'الظل مثلان (الحنفي)':'الظل مثل (الجمهور)')+'.</div></div>'
   +step('الفجر',T(fj),'يبدأ حين تكون الشمس '+P.fa+'° تحت الأفق شرقًا، أي حين يظهر الضوء الأول في السماء.',ang('',-P.fa,c.fajr===null?c.dec:HJ.sunAlt(c.fajr,lat,lon).dec,'الفجر',false)+'<div class="sm">الصيغة الأساسية في praytimes.org/calculation</div>')
   +step('الشروق',T(sr),'لحظة ظهور حافة الشمس العليا. ليست وقت صلاة وإنما نهاية وقت الفجر.',ang('',-0.8333,c.rise===null?c.dec:HJ.sunAlt(c.rise,lat,lon).dec,'الشروق',false)+'<div class="sm">0.8333° = انكسار الضوء في الجو (34 دقيقة قوسية) + نصف قطر الشمس (16 دقيقة قوسية).'+(P.sr?' ثم '+(P.sr>0?'+':'')+P.sr+' دقيقة احتياط.':'')+'</div>')
   +step('الظهر',T(dh),'يبدأ بعد زوال الشمس عن وسط السماء. الشمس في أعلى ارتفاع لها عند الظهر الفلكي ثم تميل.',body+(P.dh?'<div class="sm">ثم +'+P.dh+' دقائق احتياط حتى يتأكد الزوال.</div>':''))
   +step('العصر',T(as),'يبدأ حين يصير ظل الشيء '+(asrN===2?'مثليه':'مثله')+' زائدًا ظله وقت الظهر.',(function(){var dc=c.asr===null?c.dec:HJ.sunAlt(c.asr,lat,lon).dec;return F('الرموز: S0 ظل الشيء وقت الظهر، n عدد مرات الظل (1 أو 2)، S الظل المطلوب.\nS0 = tan|φ − δ| = tan|'+f2(lat,3)+' − '+f2(c.dec,3)+'| = '+f2(Math.tan(Math.abs(lat-c.dec)*R),4)+'\nS = n + S0 = '+asrN+' + '+f2(Math.tan(Math.abs(lat-c.dec)*R),4)+' = '+f2(asrN+Math.tan(Math.abs(lat-c.dec)*R),4)+'\nh = arccot(S) = '+f2(c.asrAlt,3)+'°')+ang('',c.asrAlt,dc,'العصر',true);})())
   +step('المغرب',T(mg),'يبدأ بغروب الشمس كاملة تحت الأفق.',(c.set===null?'':ang('',-0.8333,HJ.sunAlt(c.set,lat,lon).dec,'الغروب',true))+'<div class="sm">نفس زاوية الشروق (0.8333°).'+(P.mg?' ثم +'+P.mg+' دقيقة احتياط.':'')+'</div>')
   +step('العشاء',T(is),'يبدأ حين يختفي الشفق في الغرب، وتكون الشمس '+(P.im?'':P.ia+'° ')+'تحت الأفق.',P.im?F('العشاء = المغرب + '+P.im+' دقيقة'):ang('',-P.ia,c.isha===null?c.dec:HJ.sunAlt(c.isha,lat,lon).dec,'العشاء',true))
   +'<div class="warn" style="margin-top:10px"><b>الجدول الرسمي هو المعتمد.</b> هذه حسابات فلكية. في المغرب تعتمد المساجد جدول وزارة الأوقاف والشؤون الإسلامية، ومعاملاته غير منشورة، لذلك الزوايا والدقائق هنا اقتراح مقلَّد وليست رسمية. قد يختلف الوقت دقيقة أو دقيقتين. المصدر: '+esc(P.src)+'</div>';
  out.innerHTML=htm;
}

document.addEventListener('change',function(ev){var id=ev.target&&ev.target.id;if(id==='hjPD'||id==='hjPM'||id==='hjPA')renderPray();});


/* v5.5: الكرة الأرضية (Globe Terre): كرة مجسمة بالإسقاط المتعامد، تُرسم على canvas بلا خرائط خارجية */
var GLG=['أمريكا الشمالية والوسطى','أمريكا الجنوبية','أفريقيا','أوروبا','الشرق الأوسط','آسيا','أوقيانوسيا','القارة القطبية الجنوبية'];
function glGrp(x,y){
  if(y<-60)return 7;
  if(x<-30)return y>=8?0:1;
  if((x>=140&&y<0)||(x>=165&&y<0)||(x>=110&&y<-10)||x>=160&&y<15&&y>-50&&x<180&&false)return 6;
  if((x>=34&&y>=29&&x<57)||(x>=44&&y>=11&&y<33&&x<62))return 4;
  if(y>=35&&x>=-25&&x<=45)return 3;
  if(x>=-26&&x<=52&&y<37&&y>-36)return 2;
  return 5;}
function glCityNext(lat,lon,now){
  var f=function(t){return HJ.sunAlt(jdOfMs(t),lat,lon).alt+.8333;},st=600000,prev=f(now),out={};
  out.up=prev>=0;
  for(var t=now+st;t<=now+30*3600000&&!(out.rise&&out.set);t+=st){var c=f(t);
    if(prev<0&&c>=0&&!out.rise)out.rise=glEvt(lat,lon,t-st/2);
    if(prev>=0&&c<0&&!out.set)out.set=glEvt(lat,lon,t-st/2);
    prev=c;}
  out.alt=HJ.sunAlt(jdOfMs(now),lat,lon).alt;return out;}
function glDur(ms){var m=Math.max(0,Math.round(ms/60000)),h=Math.floor(m/60),d=m%60;return (h?h+' س ':'')+d+' د';}
function glSunCard(now,S,tzs){
  var near=glNearest(S.dec,S.lon,12),lat=S.dec,lon=S.lon;
  var where=near?'فوق أرض '+esc(wname(near))+' أو قريبًا منها':'فوق البحر أو المحيط';
  var h='<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:21px;color:#f3d27a">أين الشمس الآن؟</h3>'
   +'<div style="font-size:17px;color:#fff;line-height:1.8">الشمس عمودية تمامًا على النقطة: خط العرض <b style="direction:ltr;display:inline-block;color:#f3d27a">'+nf(Math.abs(lat),1)+'°'+(lat>=0?'N':'S')+'</b> وخط الطول <b style="direction:ltr;display:inline-block;color:#f3d27a">'+nf(Math.abs(lon),1)+'°'+(lon>=0?'E':'W')+'</b>، '+where+'. هي النقطة الصفراء على الخريطة.</div>';
  if(CITY&&CITY.lat!=null){
    var c=glCityNext(CITY.lat,CITY.lon,now),nowDn=localDn(now,tzs);
    var fx=function(t){var dd=localDn(t,tzs);return fT(t,tzs,false)+(dd<nowDn?' (أمس)':dd>nowDn?' (غدًا)':'');};
    h+='<div style="margin-top:10px;padding-top:10px;border-top:1px solid #ffffff1c"><div style="font-size:15px;color:#c3d0ee">في مدينتك: '+esc(CITY.name)+'</div>';
    var big=function(l,t){return '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:6px 0"><span style="font-size:17px;color:#fff">'+l+'</span><span style="text-align:left"><b style="font-size:22px;color:#f3d27a;direction:ltr;display:inline-block">'+fx(t)+'</b><br><span style="font-size:15px;color:#c3d0ee">بعد '+glDur(t-now)+'</span></span></div>';};
    var state=c.up?'الشمس فوق الأفق الآن (ارتفاعها '+nf(c.alt,1)+'°)':c.alt>-6?'الشمس تحت الأفق: شفق مدني (بين 0° و−6°)':c.alt>-12?'شفق بحري':c.alt>-18?'شفق فلكي':'ليل كامل';
    h+='<div style="font-size:16px;color:#9fe3b0;margin:4px 0">'+state+'</div>';
    if(c.up){if(c.set)h+=big('الغروب القادم',c.set);if(c.rise)h+=big('الشروق بعده',c.rise);}
    else{if(c.rise)h+=big('الشروق القادم',c.rise);if(c.set)h+=big('الغروب بعده',c.set);}
    if(!c.rise&&!c.set)h+='<div style="font-size:15px;color:#c3d0ee">لا شروق ولا غروب خلال الساعات الـ30 القادمة في هذا الموقع.</div>';
    h+='</div>';}
  return h+'</div>';}
var GLCC={'United States of America':'US','Dem. Rep. Congo':'CD','Dominican Rep.':'DO','Falkland Is.':'FK','Timor-Leste':'TL',"Côte d'Ivoire":'CI','Central African Rep.':'CF','Congo':'CG','Eq. Guinea':'GQ','Palestine':'PS','Netherlands':'NL','Solomon Is.':'SB','Bosnia and Herz.':'BA','S. Sudan':'SS','W. Sahara':'EH','Somaliland':'SO','N. Cyprus':'CY'};
var GLTZC={};
/* منطقة التوقيت المحلية للنقطة: أقرب مدينة (من بيانات المدن) داخل نفس الدولة إن وُجدت، وإلا أقرب مدينة في العالم */
function glTz(f,lat,lon){
  var key=f.e+'|'+lat.toFixed(1)+'|'+lon.toFixed(1);if(GLTZC[key])return GLTZC[key];
  if(!DB||!DB.ctry)return {tz:'UTC',id:'UTC',nc:1};
  if(f.e==='Antarctica'||f.e==='Fr. S. Antarctic Lands')return (GLTZC[key]={tz:'UTC',id:'UTC',nc:1});
  var cc=GLCC[f.e]||null;if(!cc){var q=f.e.toLowerCase();for(var k in DB.ctry){if(DB.ctry[k][0].toLowerCase()===q){cc=k;break;}}}
  var Rd=Math.PI/180,best=null,bd=1e9,cl=Math.cos(lat*Rd);
  function scan(list){for(var i=0;i<list.length;i++){var c=list[i],dl=(c[3]-lon+540)%360-180,da=c[2]-lat,d=da*da+dl*dl*cl*cl;if(d<bd){bd=d;best=c;}}}
  if(cc&&DB.ctry[cc])scan(DB.ctry[cc][1]);
  if(!best)for(var k2 in DB.ctry)scan(DB.ctry[k2][1]);
  var tzid=best?DB.tz[best[4]]:'UTC';
  var zs={};if(cc&&DB.ctry[cc])DB.ctry[cc][1].forEach(function(c){zs[c[4]]=1;});
  return (GLTZC[key]={tz:tzid,id:tzid,nc:Object.keys(zs).length});}
var GLBORO={'new york city':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'new york':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'brooklyn':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'queens':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'the bronx':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'staten island':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190},
 'manhattan':{cap:'نيويورك',n:'الولايات المتحدة',tz:'America/New_York',lat:40.7143,lon:-74.006,p:8804190}};
var GLCITY=null;
var __enIso=null;
function __isoFromEn(e){
  if(!e)return null;
  try{
    if(!__enIso){var m={};var dn=null;try{dn=new Intl.DisplayNames(['en'],{type:'region'});}catch(x){}
      if(dn){for(var a=65;a<=90;a++)for(var b=65;b<=90;b++){var cd=String.fromCharCode(a)+String.fromCharCode(b);var nm=null;try{nm=dn.of(cd);}catch(x){}if(nm&&nm!==cd&&!m[nm.toLowerCase()])m[nm.toLowerCase()]=cd;}}
      __enIso=m;}
    var k=String(e).toLowerCase();
    if(__enIso[k])return __enIso[k];
    for(var kk in __enIso){if(kk.indexOf(k)===0||k.indexOf(kk)===0)return __enIso[kk];}
  }catch(x){}
  return null;
}
function wname(f){
  try{if(!window.I18N||I18N.lang==='ar')return f.a;
    var iso=__isoFromEn(f.e||'');
    if(iso){var ln=coName(iso);if(ln)return ln;}
    return f.e||f.a;}catch(x){return f.a;}
}
function latByCoord(la,lo){
  try{if(!window.__cidx){var idx=[];for(var cc in DB.ctry){var L=DB.ctry[cc][1]||[];for(var i=0;i<L.length;i++){var c=L[i];if(!c[0]||String(c[0]).indexOf('http')>-1)continue;idx.push([+c[2],+c[3],c[0],cc]);}}window.__cidx=idx;}
    var best=null,bd=0.12;for(var k=0;k<window.__cidx.length;k++){var e=window.__cidx[k];var d=Math.abs(e[0]-la)+Math.abs(e[1]-lo);if(d<bd){bd=d;best=e;}}
    if(!best)return null;var cn=coName(best[3]);return {name:best[2],country:cn};
  }catch(e){return null;}}
function glCityList(){
  if(GLCITY)return GLCITY;
  var out=[],seen={};
  (window.CAPS||[]).forEach(function(c){var k='c|'+c[0];if(seen[k])return;var gk='g|'+(+c[2]).toFixed(1)+'|'+(+c[3]).toFixed(1);if(seen[gk])return;seen[k]=1;seen[gk]=1;var o={cap:c[0],n:c[1],tz:c[4],lat:c[2],lon:c[3]};if(window.I18N&&I18N.lang!=='ar'){var L=latByCoord(+c[2],+c[3]);if(L){o.cap=L.name;if(L.country)o.n=L.country;}}out.push(o);});
  try{
    var all=[];
    Object.keys(DB.ctry).forEach(function(cc){
      var nm=coName(cc);
      DB.ctry[cc][1].forEach(function(c){
        if(c[0].indexOf('http')>-1)return;
        var pop=c[5]||0;if(pop<250000)return;
        var ar=c[1]||'';if(!ar)return;                 /* بلا اسم عربي: ما نعرضوهش بالحروف اللاتينية */
        var lo=c[0].toLowerCase(),b=GLBORO[lo];
        if(b){all.push({cap:b.cap,n:b.n,tz:b.tz,lat:b.lat,lon:b.lon,p:b.p,key:'boro'});return;}
        all.push({cap:ar,n:nm,tz:DB.tz[c[4]]||'UTC',lat:c[2],lon:c[3],p:pop});
      });
    });
    all.sort(function(a,b){return b.p-a.p;});
    all.slice(0,600).forEach(function(c){var k=c.key||(c.cap+'|'+c.n);if(seen[k])return;var gk='g|'+(+c.lat).toFixed(1)+'|'+(+c.lon).toFixed(1);if(seen[gk])return;seen[k]=1;seen[gk]=1;out.push(c);});
  }catch(e){}
  return (GLCITY=out);
}
function glList(){
  var now=glNow(),S=glSun(now),Rd=Math.PI/180,list=glCityList();
  var rows=[];
  list.forEach(function(c){
    var lat=c.lat,lon=c.lon,sp=Math.sin(lat*Rd),cp=Math.cos(lat*Rd);
    if(Math.abs(cp)<1e-9)return;
    var sd=Math.sin(S.dec*Rd),cd=Math.cos(S.dec*Rd),H=((lon-S.lon+540)%360)-180;
    var c0=(Math.sin(-0.8333*Rd)-sp*sd)/(cp*cd);
    if(c0<-1||c0>1)return;                          /* ليل أو نهار قطبي: لا حدث */
    var H0=Math.acos(c0)/Rd;
    var mR=(-H0-H)*4,mS=(H0-H)*4;                    /* بالدقائق، موجب = بعد، سالب = منذ */
    mR=((mR%1440)+1440)%1440;if(mR>720)mR-=1440;
    mS=((mS%1440)+1440)%1440;if(mS>720)mS-=1440;
    var tR=glEvt(lat,lon,now+mR*60000),tS=glEvt(lat,lon,now+mS*60000);
    rows.push({cap:c.cap,n:c.n,tz:c.tz,y:lat,lo:lon,
      rise:{t:tR,d:tR-now},set:{t:tS,d:tS-now}});
  });
  /* نافذة تتوسع تلقائيًا + حد أقصى لكل بلد حتى تبقى القائمة عالمية متنوعة */
  var W=15,rise=[],set=[];
  function pick(w,cap){
    var evs=[];
    rows.forEach(function(r){
      if(Math.abs(r.rise.d)<=w*60000)evs.push({cap:r.cap,n:r.n,tz:r.tz,t:r.rise.t,y:r.y,lo:r.lo,ty:'rise'});
      if(Math.abs(r.set.d)<=w*60000)evs.push({cap:r.cap,n:r.n,tz:r.tz,t:r.set.t,y:r.y,lo:r.lo,ty:'set'});
    });
    evs.sort(function(a,b){return Math.abs(a.t-now)-Math.abs(b.t-now);});
    var cr={},cs={};rise=[];set=[];
    evs.forEach(function(e){
      var cnt=(e.ty==='rise'?cr:cs);
      if((cnt[e.n]||0)>=cap)return;
      cnt[e.n]=(cnt[e.n]||0)+1;
      (e.ty==='rise'?rise:set).push(e);
    });
  }
  pick(W,2);
  while((rise.length<6||set.length<6)&&W<720){W*=2;pick(W,2);}
  if(rise.length<6||set.length<6)pick(W,4);
  function row(it){
    var d=it.t-now,rel=Math.abs(d)<60000?'الآن':(d>0?'بعد ':'منذ ')+glSpan(d);
    var zn=localDn(now,it.tz),zd=localDn(it.t,it.tz),zdm=zd<zn?' (أمس)':zd>zn?' (غدًا)':'';
    var zt=fT(it.t,it.tz,false)+zdm,zo=tzOff(it.t,it.tz);
    var badge='<span style="display:inline-block;direction:ltr;font-size:14px;font-weight:bold;color:#0b1330;background:#f3d27a;border-radius:8px;padding:1px 7px;margin-inline-start:6px">'+offLabel(zo)+'</span>';
    return '<div style="padding:9px 0;border-bottom:1px solid #ffffff1c"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span><b style="color:#fff;font-size:18px">'+esc(it.cap)+'</b> <span style="color:#9fb0d8;font-size:13px">· '+esc(it.n)+'</span></span><span style="white-space:nowrap"><b style="color:#f3d27a;direction:ltr;display:inline-block;font-size:21px">'+zt+'</b>'+badge+'</span></div><div style="color:#fff;font-size:15px;margin-top:2px"><b>'+rel+'</b> <span style="color:#c3d0ee;font-size:13px">· '+nf(Math.abs(it.y),1)+'° '+(it.y>=0?'شمالًا':'جنوبًا')+'</span></div></div>';
  }
  function lst(a){return a.length?a.map(row).join(''):'<div style="font-size:15px;color:#c3d0ee">لا مدينة في هذه النافذة.</div>';}
  var tzs=CITY?CITY.tz:'UTC';
  var e=document.getElementById('hjGlLists');if(e)e.innerHTML=glMoonCard(now)+glSunCard(now,S,tzs)+'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:21px;color:#f3d27a">الشروق والغروب الآن: العواصم والمدن الكبرى</h3><div style="font-size:14.5px;color:#c3d0ee;line-height:1.7">العواصم كلها + أكبر المدن في العالم (أكثر من 250 ألف نسمة)، كل سطر: المدينة والدولتها، الوقت المحلي مع فرق GMT، والمدة بعد/منذ الحدث. النافذة تبدأ بـ±15 دقيقة وتتوسع تلقائيًا حتى يوجد شروق وغروب، ولا تُعرض أكثر من مدينتين لكل بلد حتى تبقى القائمة عالمية متنوعة. تُحسب اللحظة عدديًا عند ارتفاع −0.8333° من موقع المدينة نفسها.</div></div><div class="card" style="padding:12px"><h4 style="font-size:19px;margin:0 0 4px">الشروق ('+rise.length+')</h4>'+lst(rise)+'</div><div class="card" style="padding:12px"><h4 style="font-size:19px;margin:0 0 4px">الغروب ('+set.length+')</h4>'+lst(set)+'</div>';
  var tt=document.getElementById('hjGlNow');if(tt)tt.innerHTML=(GL.live?'الوقت الحالي':'الوقت المعروض')+' (UTC): '+new Date(now).toISOString().slice(0,16).replace('T',' ')+' · الشمس فوق خط العرض '+nf(S.dec,1)+'° وخط الطول '+nf(S.lon,1)+'°';
  glSyncT();
}
var GLT=0;
function glListSoon(){if(GLT)clearTimeout(GLT);GLT=setTimeout(function(){GLT=0;glList();},300);}
function glSetT(ms){var lo=Date.UTC(1601,0,1),hi=Date.UTC(2149,11,31,23,59);ms=Math.max(lo,Math.min(hi,ms));GL.live=false;GL.t=Math.round(ms/60000)*60000;GL.curves=null;GL.shadeT=0;GL.dirty=1;glSyncT();glListSoon();}
function glLive(){GL.live=true;GL.curves=null;GL.shadeT=0;GL.dirty=1;glList();}
function glAddMonth(ms,k){var d=new Date(ms),y=d.getUTCFullYear(),m=d.getUTCMonth()+k,day=d.getUTCDate();var ty=y+Math.floor(m/12),tm=((m%12)+12)%12,dim=new Date(Date.UTC(ty,tm+1,0)).getUTCDate();return Date.UTC(ty,tm,Math.min(day,dim),d.getUTCHours(),d.getUTCMinutes());}
function glSyncT(){var st=$('hjGlTS'),st2=$('hjGlTS2'),di=$('hjGlTD'),ti=$('hjGlTT');if(!st)return;var n=glNow(),iso=new Date(n).toISOString();
  var act=document.activeElement;if(di&&act!==di)di.value=iso.slice(0,10);if(ti&&act!==ti)ti.value=iso.slice(11,16);
  var big=$('hjGlBig'),bigd=$('hjGlBigD'),hr=$('hjGlHour'),mn=$('hjGlMin'),hl=$('hjGlHL'),ml=$('hjGlML');
  var hh=+iso.slice(11,13),mm=+iso.slice(14,16),p2=function(v){return (v<10?'0':'')+v;};
  if(big)big.textContent=p2(hh)+':'+p2(mm);
  if(bigd)bigd.textContent=iso.slice(0,10)+' · UTC';
  if(hr&&act!==hr)hr.value=String(hh);
  if(mn&&act!==mn)mn.value=String(mm);
  if(hl)hl.textContent=p2(hh);
  if(ml)ml.textContent=p2(mm);
  var h;if(GL.live)h='<span style="color:#7dffa0;font-weight:700">● مباشر الآن: '+'<bdi dir="ltr">'+iso.slice(0,10)+' '+iso.slice(11,16)+' UTC</bdi></span>';
  else{var d=n-Date.now();h='<span style="color:#ffb86b;font-weight:700">⏱ تحويل زمني (غير مباشر): '+'<bdi dir="ltr">'+iso.slice(0,10)+' '+iso.slice(11,16)+' UTC</bdi></span><br><span style="color:#c3d0ee;font-size:13px">('+(Math.abs(d)<6e4?'قريب من الآن':(d>0?'بعد ':'منذ ')+glSpanLong(d))+' من الآن) · اضغط «الآن (مباشر)» للعودة</span>';}
  st.innerHTML=h;if(st2)st2.innerHTML=h;}
function glSpanLong(ms){var m=Math.round(Math.abs(ms)/60000),dd=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60,y=Math.floor(dd/365.25);if(y>=1){dd=Math.round(dd-y*365.25);return (y===1?'سنة':y===2?'سنتين':y<=10?y+' سنوات':y+' سنة')+' و'+dd+' يوم';}var p=[];if(dd)p.push(dd+' يوم');if(h)p.push(h+' ساعة');if(mi||!p.length)p.push(mi+' دقيقة');return p.join(' و');}
/* v5.10: قسم «الشمس والفصول»: ميل الشمس بالنسبة لخط الاستواء + طول النهار والليل خلال السنة لأي مدينة */
var SU={cc:null,i:null,touched:false,sel:null,dec:null,y:0,today:0,now:0};
function suDecAt(ms){return HJ.sunAlt(jdOfMs(ms),0,0).dec;}
function suDay(lat,dec){var Rd=Math.PI/180,c=(Math.sin(-0.8333*Rd)-Math.sin(lat*Rd)*Math.sin(dec*Rd))/(Math.cos(lat*Rd)*Math.cos(dec*Rd));if(c<-1)return 24;if(c>1)return 0;return 2*Math.acos(c)/Rd/15;}
function suHM(h){var m=Math.round(h*60),a=Math.floor(m/60),b=m%60;return a+' س '+(b<10?'0':'')+b+' د';}
function suHMt(h){var m=Math.round(h*60),a=Math.floor(m/60),b=m%60;return (a<10?'0':'')+a+':'+(b<10?'0':'')+b;}
function suEvents(y){
  var out=[],t0=Date.UTC(y-1,11,25,12),prevT=t0,prev=suDecAt(t0),dayMs=864e5;
  for(var t=t0+dayMs;t<=Date.UTC(y+1,0,8,12);t+=dayMs){var d=suDecAt(t);
    if((prev<0)!==(d<0)){var lo=prevT,hi=t,fl=prev;for(var k=0;k<24;k++){var mid=(lo+hi)/2,fm=suDecAt(mid);if((fm<0)===(fl<0)){lo=mid;fl=fm;}else hi=mid;}out.push({t:Math.round((lo+hi)/2),k:d>prev?'eqN':'eqS'});}
    prevT=t;prev=d;}
  [[11,'solS'],[5,'solN']].forEach(function(a){var base=Date.UTC(y+(a[0]===11?-1:0),a[0],21,12),best=null,bd=a[1]==='solN'?-99:99;
    for(var t=base-4*dayMs;t<=base+4*dayMs;t+=3600000){var d=suDecAt(t);if(a[1]==='solN'?d>bd:d<bd){bd=d;best=t;}}
    out.push({t:best,k:a[1],dec:bd});
    var b2=Date.UTC(y+(a[0]===11?0:0),a[0],21,12);if(a[0]===11){base=b2;best=null;bd=99;for(var t=base-4*dayMs;t<=base+4*dayMs;t+=3600000){var d=suDecAt(t);if(d<bd){bd=d;best=t;}}out.push({t:best,k:'solS',dec:bd});}});
  var seen={};out=out.filter(function(e){var key=e.k+'|'+Math.round(e.t/864e5/30);if(seen[key])return false;seen[key]=1;return true;});
  out.sort(function(a,b){return a.t-b.t;});return out;}
var SUK={eqN:'اعتدال الربيع (الشمس تعبر خط الاستواء نحو الشمال)',eqS:'اعتدال الخريف (الشمس تعبر خط الاستواء نحو الجنوب)',solN:'الانقلاب الصيفي في الشمال (أقصى ميل شمالي)',solS:'الانقلاب الشتوي في الشمال (أقصى ميل جنوبي)'};
function suSvgDec(dec,today,evs,y,tz){
  var W=360,Hh=190,L=30,Rr=8,T=10,B=22,iw=W-L-Rr,ih=Hh-T-B,n=dec.length,yp=function(v){return T+(25-v)/50*ih;},xp=function(i){return L+i/(n-1)*iw;};
  var s='<svg viewBox="0 0 '+W+' '+Hh+'" direction="ltr" style="width:100%;display:block;background:#071030;border-radius:10px"><g font-size="9" fill="#9fb0d8" font-family="sans-serif">';
  [-23.44,0,23.44].forEach(function(v){s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+yp(v)+'" y2="'+yp(v)+'" stroke="'+(v===0?'#ffffff88':'#ffffff33')+'" stroke-dasharray="'+(v===0?'':'4 3')+'"/><text x="2" y="'+(yp(v)+3)+'">'+(v===0?'0°':(v>0?'+':'−')+'23.4°')+'</text>';});
  var cum=0,md=[31,(y%4===0&&(y%100!==0||y%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];
  for(var m=0;m<12;m++){var x=xp(cum);s+='<line x1="'+x+'" x2="'+x+'" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#ffffff14"/><text x="'+(xp(cum+md[m]/2)-3)+'" y="'+(Hh-8)+'">'+(m+1)+'</text>';cum+=md[m];}
  var p='';dec.forEach(function(v,i){p+=(i?'L':'M')+xp(i).toFixed(1)+' '+yp(v).toFixed(1);});
  s+='<path d="'+p+'" fill="none" stroke="#f3d27a" stroke-width="2.2"/>';
  evs.forEach(function(e){var di=(e.t-Date.UTC(y,0,1,12))/864e5;if(di<0||di>n-1)return;var v=(e.k==='eqN'||e.k==='eqS')?0:e.dec;s+='<circle cx="'+xp(di)+'" cy="'+yp(v)+'" r="3.5" fill="#6dffb0" stroke="#000"/>';});
  s+='<line x1="'+xp(today)+'" x2="'+xp(today)+'" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#ff4f7b" stroke-width="1.5"/><circle cx="'+xp(today)+'" cy="'+yp(dec[Math.min(n-1,Math.max(0,today))])+'" r="5" fill="#ff4f7b" stroke="#fff"/></g></svg>';
  return s;}
function suSvgLen(days,today,y){
  var W=360,Hh=200,L=26,Rr=8,T=10,B=22,iw=W-L-Rr,ih=Hh-T-B,n=days.length,yp=function(v){return T+(24-v)/24*ih;},xp=function(i){return L+i/(n-1)*iw;};
  var s='<svg viewBox="0 0 '+W+' '+Hh+'" direction="ltr" style="width:100%;display:block;background:#071030;border-radius:10px"><g font-size="9" fill="#9fb0d8" font-family="sans-serif">';
  [0,6,12,18,24].forEach(function(v){s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+yp(v)+'" y2="'+yp(v)+'" stroke="'+(v===12?'#ffffff55':'#ffffff22')+'"/><text x="3" y="'+(yp(v)+3)+'">'+v+'</text>';});
  var cum=0,md=[31,(y%4===0&&(y%100!==0||y%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];
  for(var m=0;m<12;m++){var x=xp(cum);s+='<line x1="'+x+'" x2="'+x+'" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#ffffff14"/><text x="'+(xp(cum+md[m]/2)-3)+'" y="'+(Hh-8)+'">'+(m+1)+'</text>';cum+=md[m];}
  var pd='',pn='';days.forEach(function(v,i){pd+=(i?'L':'M')+xp(i).toFixed(1)+' '+yp(v).toFixed(1);pn+=(i?'L':'M')+xp(i).toFixed(1)+' '+yp(24-v).toFixed(1);});
  s+='<path d="'+pn+'" fill="none" stroke="#6aa0ff" stroke-width="2.2"/><path d="'+pd+'" fill="none" stroke="#f3d27a" stroke-width="2.2"/>';
  var ti=Math.min(n-1,Math.max(0,today));
  s+='<line x1="'+xp(ti)+'" x2="'+xp(ti)+'" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#ff4f7b" stroke-width="1.5"/><circle cx="'+xp(ti)+'" cy="'+yp(days[ti])+'" r="4.5" fill="#f3d27a" stroke="#fff"/><circle cx="'+xp(ti)+'" cy="'+yp(24-days[ti])+'" r="4.5" fill="#6aa0ff" stroke="#fff"/></g></svg>';
  return s;}
function suHtml(){
  return '<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:21px;color:#f3d27a">موقع الشمس بالنسبة لخط الاستواء</h3><div id="hjSuA"></div></div>'
   +'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:21px;color:#f3d27a">طول النهار والليل خلال السنة</h3><label>الدولة</label><select id="hjSuCo"></select><label>المدينة</label><select id="hjSuCi"></select>'
   +'<label>اختر أي يوم من السنة</label><div style="display:flex;gap:6px;align-items:center"><button type="button" class="glb" id="hjSuP">اليوم السابق</button><input type="date" id="hjSuD" style="flex:1;min-width:0"><button type="button" class="glb" id="hjSuN">اليوم التالي</button></div><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="range" id="hjSuR" min="0" max="364" value="0" style="flex:1"><button type="button" class="glb" id="hjSuT">اليوم</button></div><div id="hjSuB" style="margin-top:8px"></div></div>';}
function suFill(){
  var co=$('hjSuCo');if(!co||!DB||!DB.ctry)return;
  if(!co.dataset.init){co.dataset.init=1;var codes=Object.keys(DB.ctry).sort(function(a,b){return coName(a).localeCompare(coName(b),(window.I18N&&I18N.lang)||'ar');});
    co.innerHTML=codes.map(function(c){return '<option value="'+c+'">'+esc(coName(c))+' ('+DB.ctry[c][1].length+')</option>';}).join('');
    co.onchange=function(){SU.touched=true;suCities(0);suB();};$('hjSuCi').onchange=function(){SU.touched=true;suB();};
    var step=function(k){var cur=SU.sel===null?SU.today:SU.sel;SU.sel=Math.max(0,Math.min(SU.dec.length-1,cur+k));suB();};
    $('hjSuP').onclick=function(){step(-1);};$('hjSuN').onclick=function(){step(1);};$('hjSuT').onclick=function(){SU.sel=null;suB();};
    $('hjSuR').oninput=function(){SU.sel=+this.value;suB();};
    $('hjSuD').onchange=function(){var v=this.value.split('-');if(v.length<3)return;var k=Math.round((Date.UTC(+v[0],+v[1]-1,+v[2])-Date.UTC(SU.y,0,1))/864e5);SU.sel=Math.max(0,Math.min(SU.dec.length-1,k));suB();};}
  if(!SU.touched&&CITY){co.value=CITY.cc;suCities(CITY.i);}else if(!$('hjSuCi').options.length){suCities(0);}
}
function suCities(sel){var cc=$('hjSuCo').value,list=DB.ctry[cc][1],h='';
  list.forEach(function(c,i){if(c[0].indexOf('http')>-1)return;h+='<option value="'+i+'">'+esc(c[1]||c[0])+(c[1]?' — '+esc(c[0]):'')+'</option>';});
  var ci=$('hjSuCi');ci.innerHTML=h;if(sel!==null&&sel!==undefined&&ci.querySelector('option[value="'+sel+'"]'))ci.value=String(sel);}
function suRender(){
  var A=$('hjSuA'),Bx=$('hjSuB');if(!A||!DB)return;
  var now=Date.now(),tz=CITY?CITY.tz:'UTC',y=new Date(now).getUTCFullYear(),Rd=Math.PI/180;
  var dec=[],n=((y%4===0&&(y%100!==0||y%400===0))?366:365);
  for(var d=0;d<n;d++)dec.push(suDecAt(Date.UTC(y,0,1+d,12)));
  var today=Math.floor((now-Date.UTC(y,0,1))/864e5),dNow=suDecAt(now),dNext=suDecAt(now+864e5),rising=dNext>dNow;
  var evs=suEvents(y).filter(function(e){return e.t>=Date.UTC(y,0,1)&&e.t<Date.UTC(y+1,0,1);});
  var future=suEvents(y).concat(suEvents(y+1)).filter(function(e){return e.t>now;});var seenK={};future=future.filter(function(e){var k=e.k+Math.round(e.t/864e5/60);if(seenK[k])return false;seenK[k]=1;return true;}).sort(function(a,b){return a.t-b.t;}).slice(0,4);
  var hemi=dNow>0.0001?'الشمال':dNow<-0.0001?'الجنوب':'خط الاستواء تمامًا';
  var a='<div style="font-size:17px;color:#fff;line-height:1.9">ميل الشمس الآن (δ): <b style="direction:ltr;display:inline-block;color:#f3d27a;font-size:22px">'+(dNow>=0?'+':'−')+nf(Math.abs(dNow),2)+'°</b><br>الشمس الآن في نصف الكرة <b style="color:#f3d27a">'+hemi+'</b>، وتبعد عن خط الاستواء <b style="direction:ltr;display:inline-block;color:#f3d27a">'+nf(Math.abs(dNow),2)+'°</b> (حوالي '+Math.round(Math.abs(dNow)*111)+' كم على سطح الأرض).<br>اتجاهها اليوم: <b style="color:#f3d27a">'+(rising?'تتحرك نحو الشمال':'تتحرك نحو الجنوب')+'</b> بمعدل '+nf(Math.abs(dNext-dNow),2)+'° في اليوم.</div>'
   +'<div style="margin:8px 0 4px;font-size:15px;color:#c3d0ee">المنحنى الذهبي: ميل الشمس يوميًا في سنة '+y+'. الخط الأحمر: اليوم. النقاط الخضراء: الاعتدالان والانقلابان. الأرقام 1 إلى 12 هي الأشهر الميلادية. الخطان المتقطعان: مداري السرطان والجدي (±23.44°).</div>'
   +suSvgDec(dec,today,evs,y,tz)
   +'<div style="margin-top:8px;font-size:16px;color:#fff">الأحداث القادمة:</div>';
  future.forEach(function(e){a+='<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff1c"><span style="font-size:15px;color:#c3d0ee">'+SUK[e.k]+'</span><b style="color:#f3d27a;direction:rtl;unicode-bidi:isolate;white-space:nowrap">'+fD(localDn(e.t,tz),false)+((e.k==='eqN'||e.k==='eqS')?' '+fT(e.t,tz,false):'')+'</b></div>';});
  a+='<div class="sm" style="margin-top:6px;line-height:1.8">اقتراح فلكي تقريبي: وقت الاعتدال بدقة بضع دقائق، وتاريخ الانقلاب بدقة اليوم (ميل الشمس يكاد لا يتغير عندها). الأوقات بالتوقيت المعتمد للمدينة المختارة ('+offName(tzOff(now,tz))+').</div>';
  A.innerHTML=a;
  SU.dec=dec;SU.y=y;SU.today=today;SU.now=now;
  suFill();suB();
}
function suB(){
  var Bx=$('hjSuB');if(!Bx||!SU.dec||!DB)return;
  var dec=SU.dec,y=SU.y,today=SU.today,now=SU.now,n=dec.length,tz=CITY?CITY.tz:'UTC';
  var cc=$('hjSuCo').value,i=+$('hjSuCi').value,c=DB.ctry[cc]&&DB.ctry[cc][1][i];if(!c){Bx.innerHTML='';return;}
  var lat=c[2],lon=c[3],days=[],mx=-1,mn=99,mxi=0,mni=0;
  dec.forEach(function(v,k){var L=suDay(lat,v);days.push(L);if(L>mx){mx=L;mxi=k;}if(L<mn){mn=L;mni=k;}});
  var selI=SU.sel===null?Math.min(days.length-1,today):SU.sel,isT=SU.sel===null||SU.sel===today,tn=days[selI],tp=days[Math.max(0,selI-1)],nm=c[1]||c[0],dateOf=function(k){return fD(dn(y,1,1+k),false);};
  var ms=GM,mdy=[0,31,59,90,120,151,181,212,243,273,304,334];
  if(n===366)for(var q=2;q<12;q++)mdy[q]++;
  var dd_=selI>0?(tn-tp)*60:0,b='<div style="font-size:17px;color:#f3d27a;font-weight:bold">'+fD(dn(y,1,1+selI),true)+(isT?' (اليوم)':'')+'</div><div style="font-size:16px;color:#fff;line-height:1.9">'+esc(nm)+' — '+esc(coName(cc))+' <span class="sm" style="direction:ltr;display:inline-block">('+nf(lat,2)+'°, '+nf(lon,2)+'°)</span></div>'
   +'<div style="display:flex;gap:8px;margin:6px 0"><div style="flex:1;padding:8px;border-radius:10px;background:#f3d27a1c;text-align:center"><div style="font-size:14px;color:#c3d0ee">النهار '+(isT?'اليوم':'في هذا اليوم')+'</div><b style="font-size:21px;color:#f3d27a">'+suHM(tn)+'</b></div><div style="flex:1;padding:8px;border-radius:10px;background:#6aa0ff22;text-align:center"><div style="font-size:14px;color:#c3d0ee">الليل '+(isT?'اليوم':'في هذا اليوم')+'</div><b style="font-size:21px;color:#9fc0ff">'+suHM(24-tn)+'</b></div></div>'
   +'<div style="font-size:14.5px;color:#c3d0ee;margin-top:4px">مقارنة بالأمس: النهار '+(dd_>=0?'أطول':'أقصر')+' بـ '+Math.floor(Math.abs(dd_))+' د '+Math.round((Math.abs(dd_)%1)*60)+' ث</div>'+suSvgLen(days,selI,y)
   +'<div style="margin:6px 0;font-size:14.5px;color:#c3d0ee;line-height:1.8">الذهبي: طول النهار (من الشروق إلى الغروب). الأزرق: طول الليل. الخط الأحمر: اليوم الذي اخترته. المحور العمودي بالساعات (0 إلى 24)، والأفقي الأشهر 1 إلى 12.</div>'
   +'<div style="font-size:16px;color:#fff;line-height:2">أطول نهار: <b style="color:#f3d27a">'+suHM(mx)+'</b> يوم '+dateOf(mxi)+'<br>أقصر نهار: <b style="color:#9fc0ff">'+suHM(mn)+'</b> يوم '+dateOf(mni)+(mx-mn<0.02?'<br><span class="sm">قرب خط الاستواء يكاد النهار والليل يتساويان طوال السنة.</span>':'')+'</div>'
   +'<div style="margin-top:6px;font-size:15px;color:#fff">يوم 15 من كل شهر (نهار / ليل):</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:14px;margin-top:4px">';
  for(var m=0;m<12;m++){var k=Math.min(days.length-1,mdy[m]+14),L2=days[k];b+='<div style="display:flex;justify-content:space-between;border-bottom:1px solid #ffffff14;padding:3px 0"><span style="color:#c3d0ee">'+ms[m]+'</span><b style="direction:ltr;unicode-bidi:isolate;white-space:nowrap"><span style="color:#f3d27a">'+suHMt(L2)+'</span><span style="color:#9fb0d8"> / </span><span style="color:#6aa0ff">'+suHMt(24-L2)+'</span></b></div>';}
  b+='</div><div class="sm" style="margin-top:8px;line-height:1.8">اقتراح فلكي: النهار = من الشروق إلى الغروب عند الأفق (ارتفاع الشمس −0.833°)، بلا تضاريس ولا طقس، ويتغير بدقة حوالي دقيقة. الحساب بميل الشمس عند منتصف اليوم (12:00 UTC) لكل يوم، ولا يعتمد على التوقيت الصيفي. قرب القطبين قد يصير النهار 24 س أو 0 س (شمس منتصف الليل أو ليل قطبي). الحساب بإحداثيات المدينة المخزنة (مصدرها GeoNames).</div>';
  Bx.innerHTML=b;
  var D=$('hjSuD'),Rg=$('hjSuR'),x=fromDn(dn(y,1,1+selI));if(D){D.min=y+'-01-01';D.max=y+'-12-31';D.value=y+'-'+pad(x.m)+'-'+pad(x.d);}if(Rg){Rg.max=n-1;Rg.value=selI;}
}
window.hjSunOpen=function(){suFill();suRender();};
/* v5.8: الكرة الأرضية: صور أقمار صناعية (NASA Blue Marble) + حدود الدول + خطوط الشفق، WebGL مع بديل خريطة مسطحة 2D */
var GL={live:true,t:0,gz:1,lat0:20,lon0:0,rot:false,vel:0,drag:null,mode:'globe',dirty:1,gl:null,tex:null,ov:null,sel:null,fm:{cx:10,cy:25,z:1},err:'',ready:false,glOK:false};
function glNow(){return GL.live?Date.now():GL.t;}
var _sunC={k:0,v:null},_moonC={k:0,v:null};
function glSunC(){var k=Math.floor(glNow()/1000);if(_sunC.k!==k||!_sunC.v){_sunC.k=k;_sunC.v=glSun(k*1000);}return _sunC.v;}
function glMoonC(){var k=Math.floor(glNow()/1000);if(_moonC.k!==k||!_moonC.v){_moonC.k=k;_moonC.v=glMoon(k*1000);}return _moonC.v;}
var TW=[[-0.8333,'حافة الشمس','#fff27a','#ff9e3d'],[-6,'شفق مدني','#6dffb0','#ff4f7b'],[-12,'شفق بحري','#3fe0ff','#c06bff'],[-18,'شفق فلكي','#5b8cff','#ffffff']];
function glSun(ms){var jd=jdOfMs(ms),s=HJ.sunAlt(jd,0,0);var lon=((s.ra-HJ.gmst(jd))%360+540)%360-180;return {dec:s.dec,lon:lon};}
function glEvt(lat,lon,tEst){var f=function(t){return HJ.sunAlt(jdOfMs(t),lat,lon).alt+.8333;},lo=tEst-6e6,hi=tEst+6e6,fl=f(lo),fh=f(hi);if((fl<0)===(fh<0))return tEst;for(var i=0;i<30;i++){var mid=(lo+hi)/2,fm=f(mid);if((fm<0)===(fl<0)){lo=mid;fl=fm;}else hi=mid;}return Math.round((lo+hi)/2);}
function glHex(c,a){var n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
/* ---- بيانات: صور + حدود ---- */
function glFetchEarth(cb){
  if(window.EARTH){cb();return;}
  if(GL.fetching){GL.fetchQ.push(cb);return;}
  GL.fetching=1;GL.fetchQ=[cb];
  var q=function(){var w=GL.fetchQ;GL.fetchQ=[];GL.fetching=0;w.forEach(function(f){try{f();}catch(e){}});};
  var sc=document.createElement('script');sc.src='hijri/earth.js';sc.async=true;
  sc.onload=q;sc.onerror=function(){GL.err='تعذّر تحميل صور الأقمار الصناعية.';q();};
  document.head.appendChild(sc);
}
function glLoad(cb){
  if(GL.full){cb();return;}
  if(!window.EARTH){glFetchEarth(function(){if(window.EARTH){glLoad(cb);}else{cb();}});return;}
  var T={},n=0,bad=false;
  function done(){if(++n<2)return;if(bad){GL.err='تعذّر تحميل صور الأقمار الصناعية.';cb();return;}GL.tex=T;glBuildOverlay();GL.ready=true;GL.full=1;
    GL.dirty=1;window.__glFullAt=performance.now();
    cb();}
  ['day','night'].forEach(function(k){var im=new Image();im.onload=function(){T[k]=im;done();};im.onerror=function(){bad=true;done();};im.src=EARTH[k];});
}
function glBuildOverlay(){
  var c=document.createElement('canvas');c.width=1024;c.height=512;var x=c.getContext('2d');
  if(window.BORD){var k=BORD.s;
    function path(){x.beginPath();BORD.l.forEach(function(r){var px=r[0],py=r[1];x.moveTo((px/k+180)/360*1024,(90-py/k)/180*512);for(var i=2;i<r.length;i+=2){px+=r[i];py+=r[i+1];x.lineTo((px/k+180)/360*1024,(90-py/k)/180*512);}});}
    x.lineJoin='round';x.lineCap='round';
    path();x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=1.8;x.stroke();
    path();x.strokeStyle='rgba(255,246,170,.95)';x.lineWidth=0.8;x.stroke();}
  GL.ov=c;
}
/* ---- ترتيب الدول بالمساحة لإظهار الأسماء ---- */
function glRank(){
  if(GL.rank||!window.WORLD)return GL.rank||[];
  var a=WORLD.filter(function(f){return f.x!==null&&f.x!==undefined;}).map(function(f){var s=0;f.p.forEach(function(rings){rings.forEach(function(r){var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;for(var i=0;i<r.length;i+=2){if(r[i]<mnx)mnx=r[i];if(r[i]>mxx)mxx=r[i];if(r[i+1]<mny)mny=r[i+1];if(r[i+1]>mxy)mxy=r[i+1];}s+=(mxx-mnx)*(mxy-mny);});});return {f:f,s:s};});
  a.sort(function(p,q){return q.s-p.s;});GL.rank=a.map(function(o){return o.f;});return GL.rank;
}
/* ---- شفق: منحنيات (خط طول، خط عرض) تحليلية ---- */
function glCurves(){
  var S=glSunC(),Rd=Math.PI/180,A=Math.sin(S.dec*Rd),cd=Math.cos(S.dec*Rd),out=[];
  TW.forEach(function(L,li){var s=Math.sin(L[0]*Rd);
    for(var br=0;br<2;br++){var cur=null,last=null;
      for(var dl=-180;dl<=180;dl+=1){
        if(Math.abs(dl)<1.5||Math.abs(dl)>178.5){cur=null;last=null;continue;} /* فجوة عند نقطتي الوصل: لا يتصل خط الشروق بخط الغروب */
        var B=cd*Math.cos(dl*Rd),Rm=Math.sqrt(A*A+B*B),xx=s/Rm;
        if(Rm<1e-9||Math.abs(xx)>1){cur=null;last=null;continue;}
        var th=Math.atan2(B,A),as=Math.asin(xx),ph=br===0?as-th:Math.PI-as-th;ph=((ph+Math.PI*3)%(2*Math.PI))-Math.PI;
        if(Math.abs(ph)>Math.PI/2+1e-9){cur=null;last=null;continue;}
        var pt=[S.lon+dl,ph/Rd],side=dl<0?0:1;
        if(last&&Math.abs(pt[1]-last[1])>25){cur=null;}
        if(!cur||cur.side!==side){var prev=cur&&last&&cur.side!==side?last:null;cur={li:li,side:side,pts:prev?[prev]:[]};out.push(cur);}
        cur.pts.push(pt);last=pt;}}});
  return out;
}
/* ---- معلومات دولة ---- */
function glInfo(f){
  var now=glNow(),tz=CITY?CITY.tz:'UTC',Rd=Math.PI/180,S=glSun(now),lat=f.y,lon=f.x,sp=Math.sin(lat*Rd),cp=Math.cos(lat*Rd),sd=Math.sin(S.dec*Rd),cd=Math.cos(S.dec*Rd);
  var H=((lon-S.lon+540)%360)-180,h=Math.asin(sp*sd+cp*cd*Math.cos(H*Rd))/Rd,c0=(Math.sin(-0.8333*Rd)-sp*sd)/(cp*cd),nowDn=localDn(now,tz),txt;
  var ph=h>-0.8333?'نهار':h>-6?'شفق مدني':h>-12?'شفق بحري':h>-18?'شفق فلكي':'ليل';
  if(c0<-1||c0>1){txt='لا شروق ولا غروب اليوم عند هذه النقطة ('+(c0<-1?'شمس متواصلة':'ليل متواصل')+').';}
  else{var H0=Math.acos(c0)/Rd,r0=now+(-H0-H)*4*6e4,s0=now+(H0-H)*4*6e4;
    function pick(t0){var best=null;for(var k=-1;k<=1;k++){var t=glEvt(lat,lon,t0+k*864e5);if(localDn(t,tz)===nowDn)best=t;}return best;}
    var R=pick(r0),Sx=pick(s0);var lab=offName(tzOff(now,tz));
    txt='شروق اليوم: <b style="direction:ltr;display:inline-block;color:#f3d27a">'+(R?fT(R,tz,false):'—')+'</b> · غروب اليوم: <b style="direction:ltr;display:inline-block;color:#f3d27a">'+(Sx?fT(Sx,tz,false):'—')+'</b><br><span class="sm">بتوقيت '+lab+'</span>';}
  var e=$('hjGlInfo');if(e)e.innerHTML='<div class="card" style="border-color:#d4af37"><b style="color:#f3d27a;font-size:16px">'+esc(wname(f))+'</b> <span class="sm">· الآن: '+ph+' (ارتفاع الشمس '+nf(h,1)+'°)</span><div style="margin-top:4px;line-height:1.9">'+txt+'</div><div class="sm" style="margin-top:2px">نقطة الدولة المرجعية فقط؛ مدن أخرى فيها قد تختلف.</div></div>';
  GL.sel={lat:f.y,lon:f.x,n:f.a};GL.dirty=1;
}
/* نقر على خط الشفق: يحدد الجانب من إشارة زاوية الساعة H (سالبة = قبل الظهر = جهة الشروق) */
function glLineTap(lat,lon,tol){
  var S=glSunC(),Rd=Math.PI/180,H=((lon-S.lon+540)%360)-180,h=Math.asin(Math.max(-1,Math.min(1,Math.sin(lat*Rd)*Math.sin(S.dec*Rd)+Math.cos(lat*Rd)*Math.cos(S.dec*Rd)*Math.cos(H*Rd))))/Rd,best=null;
  TW.forEach(function(L){var d=Math.abs(h-L[0]);if(d<tol&&(!best||d<best.d))best={d:d,L:L};});
  if(!best)return false;
  var morning=H<0,L=best.L,col=morning?L[2]:L[3];
  var e=$('hjGlInfo');if(e)e.innerHTML='<div class="card" style="border-color:'+col+'"><b style="color:'+col+';font-size:17px">خط '+(morning?'الشروق':'الغروب')+' · '+esc(L[1])+' ('+nf(L[0],1)+'°)</b><div style="margin-top:4px;line-height:1.9;font-size:15px">'+(morning?'هنا الشمس تصعد: الصباح يقترب أو بدأ. النقاط عند هذا الخط تقع غرب النقطة التي تكون الشمس فوقها تمامًا.':'هنا الشمس تنزل: المساء بدأ أو يقترب. النقاط عند هذا الخط تقع شرق النقطة التي تكون الشمس فوقها تمامًا.')+'</div><div class="sm" style="direction:ltr;text-align:left;margin-top:2px">نقطة النقر: '+nf(lat,1)+', '+nf(lon,1)+' · H = '+nf(H,1)+'° ('+(morning?'H<0':'H>0')+') · ارتفاع الشمس '+nf(h,2)+'°</div></div>';
  return true;}

/* v5.19: القمر على الكرة: النقطة تحت القمر مباشرة = (الميل الجيومركزي، RA − زمن غرينيتش الفلكي الظاهري) من ELP/MPP02 */
function glMoon(ms){var jd=jdOfMs(ms),m=HJ.moonPos(jd),s=HJ.sunAlt(jd,0,0);var lon=((m.ra-HJ.gmst(jd))%360+540)%360-180;
  var Rd=Math.PI/180,el=Math.acos(Math.max(-1,Math.min(1,Math.sin(m.dec*Rd)*Math.sin(s.dec*Rd)+Math.cos(m.dec*Rd)*Math.cos(s.dec*Rd)*Math.cos((m.ra-s.ra)*Rd))))/Rd;
  var dra=((m.ra-s.ra+540)%360)-180;
  return {lat:m.dec,lon:lon,ra:m.ra,r:m.r,km:m.r*6378.137,el:el,waxing:dra>0,k:(1-Math.cos(el*Rd))/2};}
function glMoonDot(x,X,Y,dp){
  var g=x.createRadialGradient(X,Y,0,X,Y,20*dp);g.addColorStop(0,'rgba(225,238,255,.95)');g.addColorStop(1,'rgba(200,220,255,0)');x.fillStyle=g;x.beginPath();x.arc(X,Y,20*dp,0,6.3);x.fill();
  x.beginPath();x.arc(X,Y,6.5*dp,0,6.3);x.fillStyle='#eef2fb';x.fill();x.strokeStyle='#0a1228';x.lineWidth=1.8*dp;x.stroke();
  x.font='700 '+Math.round(11*dp)+'px "Noto Naskh Arabic",sans-serif';x.textAlign='center';x.lineJoin='round';x.strokeStyle='rgba(0,0,20,.92)';x.lineWidth=3*dp;var ml=(window.I18N&&I18N.tr)?(I18N.tr('القمر')||'القمر'):'القمر';x.strokeText(ml,X,Y-11*dp);x.fillStyle='#eef2fb';x.fillText(ml,X,Y-11*dp);}
function glSpan(ms){var m=Math.round(Math.abs(ms)/60000);if(m<1)return 'أقل من دقيقة';var h=Math.floor(m/60),d=m%60,p=[];
  if(h)p.push(h===1?'ساعة':h===2?'ساعتين':h<=10?h+' ساعات':h+' ساعة');
  if(d)p.push(d===1?'دقيقة':d===2?'دقيقتين':d<=10?d+' دقائق':d+' دقيقة');
  return p.join(' و');}
function glMoonCard(now){
  var M=glMoon(now),jd=jdOfMs(now),near=glNearest(M.lat,M.lon,6),lat=M.lat,lon=M.lon,cn='';
  var ph=M.k<0.02?'محاق (لا يُرى)':M.el>150?'بدر':M.waxing?(M.k<0.5?'هلال متزايد':'أحدب متزايد'):(M.k<0.5?'هلال متناقص':'أحدب متناقص');
  var h='<div class="card" style="padding:12px;border-color:#9fb4e6"><h3 style="margin:0 0 6px;font-size:21px;color:#dfe8ff">أين القمر الآن؟</h3>'
   +'<div style="font-size:17px;color:#fff;line-height:1.9">القمر في سمت الرأس تمامًا عند النقطة: خط العرض <b style="direction:ltr;display:inline-block;color:#dfe8ff">'+nf(Math.abs(lat),2)+'°'+(lat>=0?'N':'S')+'</b> وخط الطول <b style="direction:ltr;display:inline-block;color:#dfe8ff">'+nf(Math.abs(lon),2)+'°'+(lon>=0?'E':'W')+'</b>، '+(near?'فوق أرض '+esc(wname(near))+' أو قريبًا منها':'فوق البحر أو المحيط')+'. هي النقطة الفضية على الخريطة.</div>'
   +'<div style="font-size:15px;color:#c3d0ee;line-height:1.9;margin-top:4px">البعد عن مركز الأرض: <b style="direction:ltr;display:inline-block">'+Math.round(M.km).toLocaleString('en-US')+' km</b> · الاستطالة عن الشمس: <b style="direction:ltr;display:inline-block">'+nf(M.el,2)+'°</b> · الجزء المضاء: <b style="direction:ltr;display:inline-block">'+nf(M.k*100,1)+'%</b> · '+ph+'</div>';
  if(CITY&&CITY.lat!=null){var tp=HJ.moonTopo(jd,CITY.lat,CITY.lon);var al=tp.alt!=null?tp.alt:tp.h;
    if(al!=null)h+='<div style="font-size:15px;color:#9fe3b0;margin-top:4px">في مدينتك ('+esc(CITY.name)+'): القمر '+(al>=0?'فوق':'تحت')+' الأفق، ارتفاعه الهندسي <b style="direction:ltr;display:inline-block">'+nf(al,1)+'°</b></div>';}
  h+='<div style="font-size:12.5px;color:#8c99bd;margin-top:6px;line-height:1.8">الحساب: موضع القمر الظاهري الجيومركزي من نظرية ELP/MPP02، وخط الطول = الصعود المستقيم − زمن غرينيتش الفلكي الظاهري (طُبّق عليه تصحيح التمايل). خط العرض هنا هو الميل الجيومركزي (الفرق عن الجيوديسي أقل من 0.2°). الجزء المضاء تقريبي: (1 − cos الاستطالة) / 2.</div></div>';
  return h;}
function glNearest(lat,lon,maxDeg){
  var Rd=Math.PI/180,best=null,bd=1e9;
  glRank().forEach(function(f){var d=Math.acos(Math.max(-1,Math.min(1,Math.sin(lat*Rd)*Math.sin(f.y*Rd)+Math.cos(lat*Rd)*Math.cos(f.y*Rd)*Math.cos((lon-f.x)*Rd))))/Rd;if(d<bd){bd=d;best=f;}});
  return bd<=maxDeg?best:null;
}
/* ---- WebGL ---- */
var GL_VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}';
var GL_FS=['#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
'uniform vec2 res;uniform float R;uniform vec2 view;uniform vec2 sun;uniform vec2 sunS;uniform sampler2D tDay;uniform sampler2D tNight;uniform sampler2D tOv;',
'const float PI=3.14159265;',
'float B(float h){float b;if(h<-18.0)b=mix(0.11,0.14,clamp((h+90.0)/72.0,0.0,1.0));else if(h<-12.0)b=mix(0.14,0.21,(h+18.0)/6.0);else if(h<-6.0)b=mix(0.21,0.32,(h+12.0)/6.0);else if(h<-0.8333)b=mix(0.32,0.46,(h+6.0)/5.1667);else if(h<6.0)b=mix(0.46,0.7,(h+0.8333)/6.8333);else if(h<20.0)b=mix(0.7,0.93,(h-6.0)/14.0);else if(h<45.0)b=mix(0.93,1.0,(h-20.0)/25.0);else b=1.0+0.06*clamp((h-45.0)/45.0,0.0,1.0);return b;}',
'float DS=1.0;float GP=1.0;',
'vec3 ln(vec3 c,float h,float L,float w,vec3 ca,vec3 cb,float morning){float a=smoothstep(w,w*0.35,abs(h-L))*mix(DS,1.0,morning)*GP;return mix(c,mix(cb,ca,morning),a*0.95);}',
'void main(){vec2 p=(gl_FragCoord.xy-0.5*res)/R;float r2=dot(p,p);',
' if(r2>1.0){float rr=sqrt(r2);float g=exp(-(rr-1.0)*14.0)*0.85;float dn=clamp((p.x*sunS.x+p.y*sunS.y)/rr*0.9+0.45,0.12,1.0);g*=dn;vec2 q=floor(gl_FragCoord.xy*0.5);float hh=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);float st=step(0.9965,hh)*(0.4+0.6*fract(hh*91.7));vec3 bg=vec3(0.008,0.02,0.06)+vec3(st);vec3 col=bg*(1.0-g)+vec3(0.35,0.65,1.0)*g;if(rr>1.5)col=bg;gl_FragColor=vec4(col,1.0);return;}',
' float z=sqrt(1.0-r2);float sp=p.y*cos(view.y)+z*sin(view.y);float phi=asin(clamp(sp,-1.0,1.0));float lam=view.x+atan(p.x,z*cos(view.y)-p.y*sin(view.y));',
' GP=smoothstep(0.02,0.07,abs(sin(lam-sun.y)));DS=step(0.4,fract((phi*1.3+lam)*5.0));vec2 uv=vec2(fract(lam/(2.0*PI)+0.5),0.5-phi/PI);vec3 day=texture2D(tDay,uv).rgb;float nl=texture2D(tNight,uv).r;vec4 ov=texture2D(tOv,uv);',
' float sh=sin(phi)*sin(sun.x)+cos(phi)*cos(sun.x)*cos(lam-sun.y);float h=degrees(asin(clamp(sh,-1.0,1.0)));float b=B(h);',
' vec3 tint=vec3(1.0);if(h<-0.8333){if(h>-6.0){float w=(h+6.0)/5.1667;tint=vec3(1.05,0.8+0.2*w,0.72+0.28*w);}else if(h>-12.0)tint=vec3(0.66,0.74,1.0);else if(h>-18.0)tint=vec3(0.55,0.63,1.0);else tint=vec3(0.48,0.56,0.96);}',
' vec3 c=day*b*tint;float dark=1.0-smoothstep(-8.0,0.0,h);c+=vec3(1.0,0.78,0.45)*nl*nl*dark*1.8;',
' float gl=exp(-pow((h+0.8333)/2.2,2.0));c+=vec3(0.27,0.11,0.0)*gl*b;',
' c=mix(c,ov.rgb*max(0.62,b),ov.a);',
' float morning=step(sin(lam-sun.y),0.0);',
' c=ln(c,h,-0.8333,0.7,vec3(1.0,0.95,0.48),vec3(1.0,0.62,0.24),morning);c=ln(c,h,-6.0,0.75,vec3(0.43,1.0,0.69),vec3(1.0,0.31,0.48),morning);c=ln(c,h,-12.0,0.75,vec3(0.25,0.88,1.0),vec3(0.75,0.42,1.0),morning);c=ln(c,h,-18.0,0.75,vec3(0.36,0.55,1.0),vec3(1.0,1.0,1.0),morning);',
' float rim=pow(1.0-z,3.0)*0.55*max(0.18,b);c+=vec3(0.27,0.49,0.82)*rim;',
' gl_FragColor=vec4(c,1.0);}'].join('\n');
function glSetupGL(cv){
  GL.glOK=false;GL.gl=null;
  var gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})||cv.getContext('experimental-webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});}catch(e){}
  if(!gl){GL.err='WebGL غير متاح على هذا الجهاز.';return false;}
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048){GL.err='ذاكرة الرسم صغيرة على هذا الجهاز.';return false;}
  function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){GL.err='فشل مترجم الرسم: '+(gl.getShaderInfoLog(s)||'').slice(0,80);return null;}return s;}
  var vs=sh(gl.VERTEX_SHADER,GL_VS),fs=sh(gl.FRAGMENT_SHADER,GL_FS);if(!vs||!fs)return false;
  var pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){GL.err='فشل ربط الرسم.';return false;}
  gl.useProgram(pr);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  function tx(i,src,name){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(pr,name),i);}
  try{tx(0,GL.tex.day,'tDay');tx(1,GL.tex.night,'tNight');tx(2,GL.ov,'tOv');}catch(e){GL.err='فشل رفع الصور إلى الرسم.';return false;}
  GL.gl=gl;GL.pr=pr;GL.u={res:gl.getUniformLocation(pr,'res'),R:gl.getUniformLocation(pr,'R'),view:gl.getUniformLocation(pr,'view'),sun:gl.getUniformLocation(pr,'sun'),sunS:gl.getUniformLocation(pr,'sunS')};
  return true;
}
function glDrawGlobe(){
  var cv=GL.cvG,gl=GL.gl;if(!cv||!gl)return false;
  var Rd=Math.PI/180,W=cv.width,H=cv.height,R=W/2*0.93*GL.gz,S=glSun(glNow());
  gl.viewport(0,0,W,H);gl.uniform2f(GL.u.res,W,H);gl.uniform1f(GL.u.R,R);gl.uniform2f(GL.u.view,GL.lon0*Rd,GL.lat0*Rd);gl.uniform2f(GL.u.sun,S.dec*Rd,S.lon*Rd);
  var dl=(S.lon-GL.lon0)*Rd,p0=GL.lat0*Rd,sd=Math.sin(S.dec*Rd),cd=Math.cos(S.dec*Rd);gl.uniform2f(GL.u.sunS,cd*Math.sin(dl),Math.cos(p0)*sd-Math.sin(p0)*cd*Math.cos(dl));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(gl.getError()!==0&&!GL.errOnce){GL.errOnce=1;}
  /* التحقق أن الرسم ليس فارغًا */
  if(!GL.checked){GL.checked=1;var px=new Uint8Array(4);gl.readPixels(Math.floor(W/2),Math.floor(H/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(px[0]+px[1]+px[2]===0){GL.err='الرسم ثلاثي الأبعاد أعطى صورة فارغة.';return false;}}
  glGlobeOverlay();return true;
}
function glGlobeOverlay(){
  var oc=GL.cvO||(GL.cvO=document.getElementById('hjGlCvO'));if(!oc||!oc.isConnected)return;
  if(!oc.width||!oc.height){oc.width=oc.height=640;}
  if(oc.style.opacity==='0'&&!GL.drag)oc.style.opacity='1';
  if(GL.drag){return;}var W=oc.width,H=oc.height,x=oc.getContext('2d'),Rd=Math.PI/180,R=W/2*0.93*GL.gz,cx=W/2,cy=H/2,p0=GL.lat0*Rd,dp=W/400;
  x.clearRect(0,0,W,H);
  function proj(lat,lon){var p=lat*Rd,l=(lon-GL.lon0)*Rd,z=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(l);return {z:z,x:cx+R*Math.cos(p)*Math.sin(l),y:cy-R*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(l))};}
  var S=glSunC();
  x.textAlign='center';x.lineJoin='round';
  var P=Math.max(16,10*dp),maxW=Math.max(120,W-2*P),fs0=Math.round(11*dp),fsMin=Math.max(8,Math.round(7*dp));
  var rk=glRank(),n=GL.drag?0:Math.min(rk.length,38),used=[];
  GL.lbox=[];
  (function(){var mk=[[S.dec,S.lon]],mm=glMoonC();mk.push([mm.lat,mm.lon]);if(CITY)mk.push([CITY.lat,CITY.lon]);if(GL.sel)mk.push([GL.sel.lat,GL.sel.lon]);
    mk.forEach(function(m){var q=proj(m[0],m[1]);if(q.z>0){var r=11*dp;used.push([q.x-r,q.x+r,q.y-r,q.y+r]);}});})();
  var Rv=R*0.97;
  for(var i=0;i<n;i++){
    var f=rk[i],q=proj(f.y,f.x);if(q.z<0.12)continue;
    var txt=String(wname(f)),fs=fs0;
    x.font='700 '+fs+'px "Noto Naskh Arabic",sans-serif';
    var w=x.measureText(txt).width;
    while(w>maxW*0.66&&fs>fsMin){fs-=1;x.font='700 '+fs+'px "Noto Naskh Arabic",sans-serif';w=x.measureText(txt).width;}
    w+=4;
    var dx=q.x-cx,dy=q.y-cy,d=Math.sqrt(dx*dx+dy*dy);
    var align='center',ax=q.x,ay=Math.max(P+fs,Math.min(H-P,q.y));
    if(d>Rv*0.58){if(dx>=0){align='right';ax=q.x-3*dp;}else{align='left';ax=q.x+3*dp;}}
    var x1=align==='center'?ax-w/2:(align==='left'?ax:ax-w),x2=x1+w;
    if(x1<P){ax+=P-x1;x1=P;x2=x1+w;}else if(x2>W-P){ax-=x2-(W-P);x2=W-P;x1=x2-w;}
    var Rlim=R*0.985,tries=0;
    function limbOut(){var m=0,ys=[ay-fs,ay+2],xs=[x1,x2];for(var a=0;a<2;a++)for(var b=0;b<2;b++){var d=Math.sqrt((xs[a]-cx)*(xs[a]-cx)+(ys[b]-cy)*(ys[b]-cy));if(d>m)m=d;}return m>Rlim;}
    while(limbOut()&&tries<40){tries++;var sx=(cx-(x1+x2)/2),sy=(cy-(ay-fs/2));var sl=Math.sqrt(sx*sx+sy*sy)||1;var st=2*dp;ax+=sx/sl*st;ay+=sy/sl*st;x1+=sx/sl*st;x2+=sx/sl*st;}
    if(limbOut())continue;
    var ok=true;
    for(var j=0;j<used.length;j++){var u=used[j];if(!(x2<u[0]-2||x1>u[1]+2||ay+2<u[2]||ay-fs>u[3])){ok=false;break;}}
    if(!ok)continue;
    used.push([x1,x2,ay-fs,ay+2]);
    x.globalAlpha=Math.min(1,0.45+(q.z-0.12)*1.8);
    x.textAlign=align;
    x.strokeStyle='rgba(0,0,20,.9)';x.lineWidth=3*dp;
    x.strokeText(txt,ax,ay);x.fillStyle='#fff';x.fillText(txt,ax,ay);
    GL.lbox.push([Math.round(x1),Math.round(x2),Math.round(ay-fs),Math.round(ay+2)]);
  }
  x.textAlign='center';x.globalAlpha=1;
  function mark(lat,lon,col,big,lab){var q=proj(lat,lon);if(q.z<0)return;if(big){var g=x.createRadialGradient(q.x,q.y,0,q.x,q.y,22*dp);g.addColorStop(0,'rgba(255,230,120,.95)');g.addColorStop(1,'rgba(255,200,60,0)');x.fillStyle=g;x.beginPath();x.arc(q.x,q.y,22*dp,0,6.3);x.fill();}x.beginPath();x.arc(q.x,q.y,(big?6:5)*dp,0,6.3);x.fillStyle=col;x.fill();x.strokeStyle='#000';x.lineWidth=1.5*dp;x.stroke();}
  mark(S.dec,S.lon,'#ffd84a',true);var MM=glMoonC(),qm=proj(MM.lat,MM.lon);if(qm.z>0)glMoonDot(x,qm.x,qm.y,dp);if(CITY)mark(CITY.lat,CITY.lon,'#ff4d6d',false);
  if(GL.sel){var q=proj(GL.sel.lat,GL.sel.lon);if(q.z>0){x.beginPath();x.arc(q.x,q.y,9*dp,0,6.3);x.strokeStyle='#fff';x.lineWidth=2*dp;x.stroke();}}
}
/* ---- خريطة مسطحة 2D (بديل مضمون) ---- */
function glShade(){
  var S=glSunC(),k=GL.shadeT;if(k&&Date.now()-k<15000&&GL.shade)return;GL.shadeT=Date.now();
  var w=360,h=180,c=GL.shade||document.createElement('canvas'),Rd=Math.PI/180;c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,sd=Math.sin(S.dec*Rd),cd=Math.cos(S.dec*Rd);
  var m=GL.shadeN||document.createElement('canvas');m.width=w;m.height=h;var xn=m.getContext('2d'),imn=xn.createImageData(w,h),dn=imn.data;
  var K=[[-90,.11],[-18,.14],[-12,.21],[-6,.32],[-.8333,.46],[6,.7],[20,.93],[45,1],[90,1.06]];
  function B(hh){for(var i=1;i<K.length;i++)if(hh<=K[i][0]){var a=K[i-1],b=K[i],t=(hh-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}return 1;}
  for(var j=0;j<h;j++){var lat=90-(j+.5),sp=Math.sin(lat*Rd),cp=Math.cos(lat*Rd);
    for(var i=0;i<w;i++){var lon=-180+(i+.5),hh=Math.asin(Math.max(-1,Math.min(1,sp*sd+cp*cd*Math.cos((lon-S.lon)*Rd))))/Rd,b=Math.min(1,B(hh)),o=(j*w+i)*4;
      d[o]=4;d[o+1]=10;d[o+2]=40;d[o+3]=Math.round(255*(1-b)*0.92);
      var dk=Math.max(0,Math.min(1,(-hh+1)/8));dn[o]=255;dn[o+1]=255;dn[o+2]=255;dn[o+3]=Math.round(255*dk);}}
  x.putImageData(im,0,0);xn.putImageData(imn,0,0);GL.shade=c;GL.shadeN=m;
}
function glDrawFlat(){
  var cv=GL.cvF;if(!cv||!GL.tex)return false;var x=cv.getContext('2d'),W=cv.width,H=cv.height,F=GL.fm,Rd=Math.PI/180;
  var z=F.z,sw=2048/z,sh=1024/z,cx=(F.cx+180)/360*2048,cy=(90-F.cy)/180*1024;
  var sx=cx-sw/2,sy=Math.max(0,Math.min(1024-sh,cy-sh/2));F.cy=90-(sy+sh/2)/1024*180;
  function region(src,srcW,srcH,dst,g){ /* يرسم المنطقة المرئية مع التفاف خط التاريخ */
    var k=srcW/2048,a=sx*k,b=sy*(srcH/1024),w=sw*k,hh=sh*(srcH/1024);
    function piece(sx0,sw0,dx0,dw0){dst.drawImage(src,sx0,b,sw0,hh,dx0,0,dw0,H);}
    var s0=((a%srcW)+srcW)%srcW;
    if(s0+w<=srcW)piece(s0,w,0,W);else{var w1=srcW-s0,d1=W*w1/w;piece(s0,w1,0,d1);piece(0,w-w1,d1,W-d1);}
  }
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  region(GL.tex.day,2048,1024,x);
  glShade();region(GL.shade,360,180,x);
  /* أضواء المدن في الجانب المظلم */
  var o=GL.lt||(GL.lt=document.createElement('canvas'));o.width=W;o.height=H;var ox=o.getContext('2d');ox.clearRect(0,0,W,H);ox.globalCompositeOperation='source-over';region(GL.tex.night,2048,1024,ox);ox.globalCompositeOperation='destination-in';region(GL.shadeN,360,180,ox);
  x.globalCompositeOperation='lighter';x.globalAlpha=.9;x.drawImage(o,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(!GL.ov){glBuildOverlay();}
  region(GL.ov,GL.ov.width||1024,GL.ov.height||512,x);
  /* خطوط الشفق */
  var px=function(lon){var d=(lon-F.cx);d=((d+540)%360)-180;return W/2+d/(360/z)*W;};
  var curves=GL.curves&&Date.now()-GL.curvesT<15000?GL.curves:(GL.curves=glCurves(),GL.curvesT=Date.now(),GL.curves);
  x.lineJoin='round';x.lineCap='round';
  curves.forEach(function(c){var L=TW[c.li],col=c.side===0?L[2]:L[3];
    [-360,0,360].forEach(function(off){
      x.beginPath();var pen=false,pl=null;
      c.pts.forEach(function(p){var X=W/2+(p[0]+off-F.cx)/(360/z)*W,Y=(F.cy-p[1])/(180/z)*H+H/2;if(pen&&pl&&Math.abs(X-pl)>W/2){pen=false;}if(!pen){x.moveTo(X,Y);pen=true;}else x.lineTo(X,Y);pl=X;});
      x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=4.2*(W/400);x.setLineDash([]);x.stroke();
      x.strokeStyle=col;x.lineWidth=2.2*(W/400);x.setLineDash(c.side===1?[7*(W/400),4*(W/400)]:[]);x.stroke();x.setLineDash([]);});});
  /* أسماء الدول */
  var rk=glRank(),n=z<1.5?26:z<2.5?55:z<4?110:rk.length,used=[],dp=W/400;
  x.font='700 '+Math.round((10.5+Math.min(z,3)*.8)*dp)+'px "Noto Naskh Arabic",sans-serif';x.textAlign='center';x.lineJoin='round';
  for(var i=0;i<Math.min(n,rk.length);i++){var f=rk[i],X=px(f.x),Y=(F.cy-f.y)/(180/z)*H+H/2;if(X<0||X>W||Y<0||Y>H)continue;var lbl=wname(f);var w=x.measureText(lbl).width+4,hh=13*dp,ok=true;for(var j=0;j<used.length;j++){var u=used[j];if(Math.abs(X-u[0])<(w+u[2])/2&&Math.abs(Y-u[1])<hh){ok=false;break;}}if(!ok)continue;used.push([X,Y,w]);x.strokeStyle='rgba(0,0,20,.92)';x.lineWidth=3.2*dp;x.strokeText(lbl,X,Y);x.fillStyle='#fff';x.fillText(lbl,X,Y);}
  /* الشمس والمدينة */
  var S=glSunC();function dot(lat,lon,col,big){var X=px(lon),Y=(F.cy-lat)/(180/z)*H+H/2;if(X<-10||X>W+10||Y<-10||Y>H+10)return;if(big){var g=x.createRadialGradient(X,Y,0,X,Y,20*dp);g.addColorStop(0,'rgba(255,230,120,.95)');g.addColorStop(1,'rgba(255,200,60,0)');x.fillStyle=g;x.beginPath();x.arc(X,Y,20*dp,0,6.3);x.fill();}x.beginPath();x.arc(X,Y,(big?6:5)*dp,0,6.3);x.fillStyle=col;x.fill();x.strokeStyle='#000';x.lineWidth=1.5*dp;x.stroke();}
  dot(S.dec,S.lon,'#ffd84a',true);(function(){var MM=glMoonC(),X=px(MM.lon),Y=(F.cy-MM.lat)/(180/z)*H+H/2;if(X>-20&&X<W+20&&Y>-20&&Y<H+20)glMoonDot(x,X,Y,dp);})();if(CITY)dot(CITY.lat,CITY.lon,'#ff4d6d',false);
  if(GL.sel){var X=px(GL.sel.lon),Y=(F.cy-GL.sel.lat)/(180/z)*H+H/2;x.beginPath();x.arc(X,Y,9*dp,0,6.3);x.strokeStyle='#fff';x.lineWidth=2*dp;x.stroke();}
  return true;
}
/* ---- واجهة ---- */
function glHtml(){
  var chips='';TW.forEach(function(L){chips+='<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><span style="display:inline-block;width:26px;height:0;border-top:3px solid '+L[2]+'"></span><span style="display:inline-block;width:26px;height:0;border-top:3px dashed '+L[3]+'"></span><span class="sm">'+L[1]+(L[0]>-1?' (0°)':' ('+L[0]+'°)')+'</span></div>';});
  return '<div class="card"><h4>الكرة الأرضية (Globe Terre): النهار والليل الآن</h4><div class="sm" style="line-height:1.9">خريطة بصور أقمار صناعية حقيقية (NASA Blue Marble) مع حدود الدول، والنهار والليل الآن محسوبان من موضع الشمس الحقيقي. على جانب الشروق خطوط متصلة، وعلى جانب الغروب خطوط متقطعة، وكل جانب فيه ثلاث مراحل شفق.</div>'
  +'<div style="display:flex;gap:6px;justify-content:center;margin:8px 0"><button type="button" class="glb" data-g="mg" id="hjGlBg">كرة</button><button type="button" class="glb" data-g="mf" id="hjGlBf">خريطة مسطحة</button><button type="button" class="glb" data-g="moon" id="hjGlBm">القمر</button></div>'
  +'<div id="hjGlTS2" style="text-align:center;font-size:15px;margin:6px 0;line-height:1.7"></div>'
  +'<div id="hjGlWrap" style="position:relative;max-width:440px;margin:0 auto"><canvas id="hjGlCvG" width="640" height="640" style="width:100%;display:block;touch-action:none;border-radius:18px;background:#02050f"></canvas><canvas id="hjGlCvO" width="640" height="640" style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none"></canvas>'
  +'<canvas id="hjGlCvF" width="900" height="450" style="display:none;width:100%;touch-action:none;border-radius:12px;background:#02050f"></canvas><div id="hjGlMsg" style="display:none;position:absolute;left:8px;right:8px;top:40%;text-align:center;background:#000c;border:1px solid #d4af37;border-radius:12px;padding:10px;color:#f3d27a;font-size:13px;line-height:1.8"></div></div>'
  +'<style>.gtb{border:1px solid rgba(159,180,230,.45);background:transparent;color:#dfe8ff;border-radius:16px;padding:7px 9px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}</style>'
  +'<div class="card" id="hjGlTime" style="padding:12px;border-color:#9fb4e6;margin-top:8px"><b style="color:#dfe8ff;font-size:17px">التحويل الزمني (توقيت UTC)</b><div id="hjGlTS" style="margin:4px 0 6px;font-size:14px"></div>'
  +'<div id="hjGlBig" style="text-align:center;direction:ltr;font-variant-numeric:tabular-nums;font-size:42px;font-weight:700;color:#f3d27a;line-height:1.1;letter-spacing:2px">--:--</div>'
  +'<div id="hjGlBigD" style="text-align:center;direction:ltr;font-size:14px;color:#c3d0ee;margin:2px 0 8px">—</div>'
  +'<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:2px 0 10px"><button type="button" class="gtb" data-t="-60">− ساعة</button><button type="button" class="gtb" data-t="-10">− 10 دقائق</button><button type="button" class="gtb" data-t="-1">− دقيقة</button><button type="button" class="gtb" data-t="1">+ دقيقة</button><button type="button" class="gtb" data-t="10">+ 10 دقائق</button><button type="button" class="gtb" data-t="60">+ ساعة</button></div>'
  +'<label style="display:flex;justify-content:space-between;align-items:baseline;margin-top:2px">الساعة <b id="hjGlHL" style="color:#f3d27a;direction:ltr;font-size:16px">--</b></label><input type="range" id="hjGlHour" min="0" max="23" step="1" style="width:100%">'
  +'<label style="display:flex;justify-content:space-between;align-items:baseline;margin-top:2px">الدقيقة <b id="hjGlML" style="color:#f3d27a;direction:ltr;font-size:16px">--</b></label><input type="range" id="hjGlMin" min="0" max="59" step="1" style="width:100%">'
  +'<style>#hjGlHour,#hjGlMin{height:34px;accent-color:#d4af37;touch-action:pan-y}#hjGlHour::-webkit-slider-thumb,#hjGlMin::-webkit-slider-thumb{width:28px;height:28px}#hjGlHour::-moz-range-thumb,#hjGlMin::-moz-range-thumb{width:26px;height:26px}</style>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 6px"><input type="date" id="hjGlTD" min="1601-01-01" max="2149-12-31" style="flex:1 1 140px"></div><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center"><button type="button" class="gtb" data-d="m-1">− شهر ميلادي</button><button type="button" class="gtb" data-d="s-1">− شهر قمري</button><button type="button" class="gtb" data-d="-1440">− يوم</button><button type="button" class="gtb" data-d="-60">− ساعة</button><button type="button" class="gtb" data-d="now" style="background:#d4af3755">الآن (مباشر)</button><button type="button" class="gtb" data-d="60">+ ساعة</button><button type="button" class="gtb" data-d="1440">+ يوم</button><button type="button" class="gtb" data-d="s1">+ شهر قمري</button><button type="button" class="gtb" data-d="m1">+ شهر ميلادي</button></div><div class="sm" style="margin-top:6px;font-size:12px;color:#8c99bd;line-height:1.8">يتحرك بالكرة: الشمس والقمر وخط الشفق والقوائم، لأي لحظة بين 1601 و2149 م. الشهر القمري = 29.53059 يومًا (الشهر الاقتراني) وهو أنسب لمتابعة الأطوار.</div></div>'
  +'<div id="hjGlZoom" style="display:none;gap:6px;justify-content:center;margin:6px 0"><button type="button" class="glb" data-g="zi">تكبير +</button><button type="button" class="glb" data-g="zo">تصغير −</button><button type="button" class="glb" data-g="rot" id="hjGlBrot">تدوير تلقائي: متوقف</button></div>'
  +'<div class="sm" id="hjGlNow" style="text-align:center"></div>'
  +'<div class="sm" style="text-align:center;margin-top:2px;font-size:12px;color:#f3d27a">المس دولة لترى شروقها وغروبها اليوم، أو المس أي خط لتعرف هل هو خط شروق أم غروب. اسحب لتدوير الخريطة، واستعمل التكبير والتصغير (أو اقرص بإصبعين).</div>'
  +'<div id="hjGlInfo"></div>'
  +'<div style="background:#0b1438;border:1px solid #ffffff22;border-radius:12px;padding:8px 10px;margin-top:8px"><b class="sm" style="color:#f3d27a">دليل الخطوط</b> <span class="sm">(متصل = جهة الشروق، متقطع = جهة الغروب)</span>'+chips+'<div class="sm" style="line-height:1.9;margin-top:4px"><span style="color:#ffd84a">●</span> الشمس فوق هذه النقطة تمامًا · <span style="color:#ff4d6d">●</span> مدينتك المختارة · <span style="color:#fff27a">——</span> حدود الدول</div></div>'
  +'<div class="sm" style="line-height:2;margin-top:6px"><b style="color:#f3d27a">المراحل الثلاث (مقترح تنظيمي):</b><br>① شفق مدني: الشمس بين 0° و−6° تحت الأفق، ما زال الضوء يكفي للقراءة.<br>② شفق بحري: بين −6° و−12°، يظهر الأفق البحري بالكاد.<br>③ شفق فلكي: بين −12° و−18°، آخر بقايا الضوء، وبعده ليل كامل.</div>'
  +'<div class="sm" style="text-align:center;font-size:10.5px;color:#8c99bd;margin-top:6px;line-height:1.8">الصور: NASA Blue Marble (Visible Earth، ملك عام) · أضواء المدن: DMSP/OLS بيانات 1994-1995، NASA/NOAA (ملك عام) · الحدود: Natural Earth 1:50m (ملك عام). الصورة بدقة 2048 بكسل عرضًا، فالتفاصيل الصغيرة غير ظاهرة.</div></div>'
  +'<div id="hjGlLists"></div>'
  +'<details class="dsec"><summary>كيف تُحسب القوائم والقمر وما حدودها؟</summary><div class="db"><div class="sm" style="line-height:1.9">لكل دولة عاصمة واحدة بإحداثياتها (بيانات Natural Earth) ومنطقتها الزمنية. نحسب عندها ارتفاع الشمس: h = arcsin(sin φ · sin δ + cos φ · cos δ · cos H). وقت الشروق والغروب يُحلّ عدديًا عند ارتفاع −0.8333° (انكسار الجو ونصف قطر الشمس)، والمدة المعروضة = الفرق بين ذلك الوقت واللحظة المعروضة، مقرّبًا إلى الدقيقة.<br>القمر: نقطة سمت القمر = (δ، α − GAST) من نظرية ELP/MPP02 (راجع المنهج والدقة).<br><b>حدود:</b> الدول القطبية في نهار أو ليل متواصل لا تظهر. الوقت من ساعة جهازك في الوضع المباشر. الحساب هندسي بلا تضاريس ولا غيوم.</div></div></details></div>';
}
function glTerm(){var S=glSunC(),c=CITY?CITY.lon:0,a1=S.lon+90,a2=S.lon-90,d=function(x,y){return Math.abs(((x-y+540)%360)-180);};GL.lon0=((d(a1,c)<d(a2,c)?a1:a2)+540)%360-180;GL.lat0=25;}
function glRes(k){GL.dirty=1;}
function glMsg(t){var e=$('hjGlMsg');if(!e)return;if(t){e.style.display='block';e.innerHTML=t;}else e.style.display='none';}
function glSetMode(m){
  GL.mode=m;GL.dirty=1;
  if(m==='flat'&&!GL.full){if(window.requestIdleCallback)requestIdleCallback(function(){glLoad(function(){GL.dirty=1;});},{timeout:300});else setTimeout(function(){glLoad(function(){GL.dirty=1;});},120);}
  var g=$('hjGlCvG'),o=$('hjGlCvO'),f=$('hjGlCvF'),zm=$('hjGlZoom'),bg=null;if(!g)return;
  g.style.display=m==='globe'?'block':'none';o.style.display=m==='globe'?'block':'none';f.style.display=m==='flat'?'block':'none';zm.style.display='flex';
  var a=$('hjGlBg'),b=$('hjGlBf');if(a)a.style.background=m==='globe'?'#d4af3755':'';if(b)b.style.background=m==='flat'?'#d4af3755':'';
}
function glBlank(){if(!GL.blank){var c=document.createElement('canvas');c.width=1;c.height=1;GL.blank=c;}return GL.blank;}
/* تحميل النسخة المصغّرة (512x256) المدمجة في التطبيق: تُجهَّز الكرة مسبقًا فتَظهر فورًا عند فتح القسم */
function glLowReady(cb){
  if(GL.ready){cb();return;}
  if(!window.EARTH_LO){cb();return;}
  var T={},n=0;
  function lo(){if(++n<2)return;GL.tex=T;GL.ready=1;cb();}
  ['day','night'].forEach(function(k){var im=new Image();im.onload=function(){T[k]=im;lo();};im.onerror=function(){lo();};im.src=EARTH_LO[k];});
}
function glPaint(){
  if(!GL.ready){glSetMode('flat');glMsg('تعذّر رسم الخريطة: '+GL.err);return;}
  glMsg('');
  var ok=false;try{ok=glSetupGL(GL.cvG);}catch(e){GL.err='خطأ في الرسم ثلاثي الأبعاد.';}
  if(ok){try{ok=glDrawGlobe();}catch(e){ok=false;GL.err='خطأ أثناء رسم الكرة.';}}
  GL.glOK=!!ok;
  if(!ok){glSetMode('flat');glMsg('الكرة ثلاثية الأبعاد غير متاحة على هذا الجهاز ('+(GL.err||'')+').');}
  if(!GL.bound){glBind();glBindT();GL.bound=1;}
  glTerm();GL.rot=GL.glOK;GL.dirty=1;
  window.__glPrevAt=performance.now();
}
function glWarm(){return;
  if(GL.started||GL.warmed||!GL.cvG)return;GL.warmed=1;
  glLowReady(function(){GL.ready=1;});
}
function glStart(){
  if(GL.started)return;GL.started=1;
  GL.cvG=$('hjGlCvG');GL.cvO=$('hjGlCvO');GL.cvF=$('hjGlCvF');if(!GL.cvG)return;
  glSetMode('globe');glMsg('جارٍ تحميل صور الأقمار الصناعية…');
  GL.drag=null;GL.dragT=0;if(GL.cvO)GL.cvO.style.opacity='1';
  glLoad(function(){
    if(!GL.ready){glSetMode('flat');glMsg('تعذّر رسم الخريطة: '+(GL.err||''));return;}
    glMsg('');
    var ok=false;try{ok=glSetupGL(GL.cvG);}catch(e){GL.err='خطأ في الرسم ثلاثي الأبعاد.';}
    if(ok){try{ok=glDrawGlobe();}catch(e){ok=false;GL.err='خطأ أثناء رسم الكرة.';}}
    if(!ok){GL.glOK=false;glSetMode('flat');var bg=$('hjGlBg');if(bg)bg.style.display='none';glMsg('الكرة ثلاثية الأبعاد غير متاحة على هذا الجهاز ('+(GL.err||'')+').');}
    else GL.glOK=true;
    if(!GL.bound){glBind();glBindT();GL.bound=1;}
    glTerm();GL.rot=GL.glOK;GL.dirty=1;
    window.__glPrevAt=performance.now();
  });
}
function glBind(){
  var cv=GL.cvG,cf=GL.cvF,tapInfo=null;
  var pts={},pin=null;
  function pd(){var k=Object.keys(pts);if(k.length<2)return 0;var a=pts[k[0]],b=pts[k[1]];return Math.hypot(a.x-b.x,a.y-b.y);}
  cv.addEventListener('pointerdown',function(e){glRes(0.5);if(GL.cvO)GL.cvO.style.opacity='0';pts[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(pts).length===2){pin={d:pd(),z:GL.gz};GL.drag=null;GL.rot=false;return;}GL.drag={x:e.clientX,y:e.clientY,t:performance.now(),x0:e.clientX,y0:e.clientY};GL.dragT=performance.now();GL.vel=0;GL.rot=false;try{cv.setPointerCapture(e.pointerId);}catch(x){}});
  cv.addEventListener('pointermove',function(e){if(pts[e.pointerId]){pts[e.pointerId].x=e.clientX;pts[e.pointerId].y=e.clientY;}
    if(pin){var d=pd();if(d>0&&pin.d>0){GL.gz=Math.max(1,Math.min(5,pin.z*d/pin.d));GL.dirty=1;}return;}
    var d=GL.drag;if(!d){if(pts[e.pointerId]){GL.drag={x:e.clientX,y:e.clientY,t:performance.now(),x0:e.clientX,y0:e.clientY};GL.dragT=performance.now();}return;}var now=performance.now(),k=0.4*(cv.width/cv.getBoundingClientRect().width)*0.62/GL.gz,dx=(e.clientX-d.x)*k,dy=(e.clientY-d.y)*k*0.5;GL.lon0-=dx;GL.lat0=Math.max(-85,Math.min(85,GL.lat0+dy));GL.vel=-dx/Math.max(8,now-d.t);GL.drag={x:e.clientX,y:e.clientY,t:now,x0:d.x0,y0:d.y0};GL.dragT=now;GL.dirty=1;});
  cv.addEventListener('wheel',function(e){e.preventDefault();GL.gz=Math.max(1,Math.min(5,GL.gz*(e.deltaY<0?1.15:1/1.15)));GL.dirty=1;},{passive:false});
  cv.addEventListener('pointerup',function(e){glRes(1);if(GL.cvO)GL.cvO.style.opacity='1';GL.dirty=1;delete pts[e.pointerId];if(pin){if(Object.keys(pts).length<2)pin=null;GL.drag=null;return;}var d=GL.drag;GL.drag=null;if(d&&Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0)<6){GL.vel=0;var r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*2-1,py=1-(e.clientY-r.top)/r.height*2,R=0.93*GL.gz,xx=px/R,yy=py/R,r2=xx*xx+yy*yy;if(r2<=1){var Rd=Math.PI/180,zz=Math.sqrt(1-r2),p0=GL.lat0*Rd,sphi=yy*Math.cos(p0)+zz*Math.sin(p0),lat=Math.asin(sphi)/Rd,lon=GL.lon0+Math.atan2(xx,zz*Math.cos(p0)-yy*Math.sin(p0))/Rd;lon=((lon+540)%360)-180;if(glLineTap(lat,lon,1.2/GL.gz))return;var f=glNearest(lat,lon,12/GL.gz);if(f)glInfo(f);}}});
  cv.addEventListener('pointercancel',function(e){glRes(1);if(GL.cvO)GL.cvO.style.opacity='1';GL.dirty=1;delete pts[e.pointerId];pin=null;GL.drag=null;});
  /* إنهاء السحب بضمان: على الهاتف قد لا يصل pointerup أبدًا (خروج الإصبع، touchcancel، تبديل التطبيق) */
  function glForceEnd(){
    try{glRes(1);}catch(x){}
    if(GL.cvO){GL.cvO.style.opacity='1';if(!GL.cvO.width||!GL.cvO.height){GL.cvO.width=GL.cvO.height=640;}}
    GL.drag=null;GL.dragT=0;GL.dirty=1;pts={};pin=null;
  }
  GL.forceEnd=glForceEnd;
  ['pointerup','pointercancel','mouseup'].forEach(function(n){window.addEventListener(n,function(){if(GL.drag||pin)glForceEnd();},{passive:true,capture:true});});
  ['touchend','touchcancel'].forEach(function(n){window.addEventListener(n,function(){setTimeout(function(){if(GL.drag||pin)glForceEnd();},60);},{passive:true,capture:true});});
  window.addEventListener('blur',glForceEnd);
  document.addEventListener('visibilitychange',function(){if(document.hidden){glForceEnd();}else{GL.dirty=1;setTimeout(function(){GL.dirty=1;},200);}});
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){GL.dirty=1;});}
  var fd=null;
  cf.addEventListener('pointerdown',function(e){fd={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};try{cf.setPointerCapture(e.pointerId);}catch(x){}});
  cf.addEventListener('pointermove',function(e){if(!fd)return;var r=cf.getBoundingClientRect(),F=GL.fm,sx=360/F.z/r.width,sy=180/F.z/r.height;F.cx-=(e.clientX-fd.x)*sx;F.cy+=(e.clientY-fd.y)*sy;F.cx=((F.cx+540)%360)-180;F.cy=Math.max(-85,Math.min(85,F.cy));fd.x=e.clientX;fd.y=e.clientY;GL.dirty=1;});
  cf.addEventListener('pointerup',function(e){var d=fd;fd=null;if(d&&Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0)<6){var r=cf.getBoundingClientRect(),F=GL.fm,lon=F.cx+((e.clientX-r.left)/r.width-.5)*360/F.z,lat=F.cy-((e.clientY-r.top)/r.height-.5)*180/F.z;lon=((lon+540)%360)-180;if(glLineTap(lat,lon,Math.max(.4,1.2/F.z)))return;var f=glNearest(lat,lon,Math.max(4,14/F.z));if(f)glInfo(f);}});
  cf.addEventListener('pointercancel',function(){fd=null;});
  cf.addEventListener('wheel',function(e){e.preventDefault();GL.fm.z=Math.max(1,Math.min(8,GL.fm.z*(e.deltaY<0?1.2:1/1.2)));GL.dirty=1;},{passive:false});
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('.glb');if(!b)return;var g=b.dataset.g;GL.vel=0;
    if(g==='mg'&&GL.glOK){glSetMode('globe');}else if(g==='mf'){glSetMode('flat');}
    else if(g==='moon'){var MM=glMoonC();GL.lon0=MM.lon;GL.lat0=MM.lat;GL.rot=false;GL.fm.cx=MM.lon;GL.fm.cy=MM.lat;}else if(g==='sun'){var S=glSunC();GL.lon0=S.lon;GL.lat0=S.dec;GL.rot=false;}else if(g==='me'&&CITY){GL.lon0=CITY.lon;GL.lat0=CITY.lat;GL.rot=false;GL.fm.cx=CITY.lon;GL.fm.cy=CITY.lat;}else if(g==='term'){glTerm();GL.rot=false;}else if(g==='rot'){GL.rot=!GL.rot;var rb=$('hjGlBrot');if(rb)rb.textContent='تدوير تلقائي: '+(GL.rot?'يعمل':'متوقف');}
    else if(g==='zi'){if(GL.mode==='globe')GL.gz=Math.min(5,GL.gz*1.4);else GL.fm.z=Math.min(8,GL.fm.z*1.5);}else if(g==='zo'){if(GL.mode==='globe')GL.gz=Math.max(1,GL.gz/1.4);else GL.fm.z=Math.max(1,GL.fm.z/1.5);}else if(g==='zr'){GL.gz=1;GL.fm={cx:10,cy:25,z:1};}
    GL.dirty=1;});
}
function glBindT(){
  document.addEventListener('click',function(ev){var tb=ev.target.closest&&ev.target.closest('.gtb[data-t]');if(tb){glSetT(glNow()+(+tb.dataset.t)*60000);return;}
    var b=ev.target.closest&&ev.target.closest('.gtb');if(!b)return;var d=b.dataset.d;if(!d)return;var n=glNow();
    if(d==='now')glLive();else if(d==='m1')glSetT(glAddMonth(n,1));else if(d==='m-1')glSetT(glAddMonth(n,-1));else if(d==='s1')glSetT(n+29.530589*864e5);else if(d==='s-1')glSetT(n-29.530589*864e5);else glSetT(n+(+d)*60000);});
  function fromInputs(){var di=$('hjGlTD'),ti=$('hjGlTT');if(!di||!di.value)return;var p=di.value.split('-'),q=(ti&&ti.value?ti.value:'00:00').split(':');var ms=Date.UTC(+p[0],+p[1]-1,+p[2],+q[0],+q[1]);if(!isNaN(ms))glSetT(ms);}
  var di=$('hjGlTD'),ti=$('hjGlTT');if(di){di.addEventListener('change',fromInputs);}if(ti){ti.addEventListener('change',fromInputs);}
  function fromSliders(){var hr=$('hjGlHour'),mn=$('hjGlMin');if(!hr||!mn)return;var d=new Date(glNow());
    glSetT(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),+hr.value,+mn.value));}
  var hr=$('hjGlHour'),mn=$('hjGlMin');
  if(hr){hr.addEventListener('input',fromSliders);hr.addEventListener('change',fromSliders);}
  if(mn){mn.addEventListener('input',fromSliders);mn.addEventListener('change',fromSliders);}}
var glLast=0;
function glFrame(ts){requestAnimationFrame(glFrame);var e=document.getElementById('hjGlobe');if(!e||e.style.display==='none'||document.hidden)return;glStart();if(!GL.ready)return;
  var dt=ts-glLast;if(dt<33&&!GL.drag)return;glLast=ts;if(dt>200)dt=33;GL.fts=GL.fts||[];GL.fts.push(dt);if(GL.fts.length>40)GL.fts.shift();
  var moving=false;
  if(GL.mode==='globe'){
    if(GL.rot&&!GL.drag){GL.lon0+=dt*0.004;moving=true;}
    if(!GL.drag&&Math.abs(GL.vel)>0.0004){GL.lon0+=GL.vel*dt;GL.vel*=Math.pow(0.992,dt);moving=true;}
  }
  if(GL.drag&&GL.dragT&&performance.now()-GL.dragT>300&&GL.forceEnd){GL.forceEnd();}
  if(!(moving||GL.dirty)){GL.idle=1;return;}GL.idle=0;GL.dirty=0;window.__glDraws=(window.__glDraws||0)+1;
  try{
    if(GL.mode==='globe'){GL.lon0=((GL.lon0+540)%360)-180;if(!glDrawGlobe()){GL.glOK=false;glSetMode('flat');glMsg('الكرة غير متاحة: '+(GL.err||'')+' — عرض الخريطة المسطحة.');}}
    else{var W=GL.cvF.getBoundingClientRect().width||340,dp=Math.min(window.devicePixelRatio||1,2),cw=Math.round(Math.max(320,Math.min(1000,W*dp)));if(GL.cvF.width!==cw){GL.cvF.width=cw;GL.cvF.height=Math.round(cw/2);}if(!glDrawFlat())glMsg('تعذّر رسم الخريطة.');}
  }catch(er){glMsg('تعذّر الرسم على هذا الجهاز: '+(er&&er.message?er.message:er));}
}
function glSlow(){var e=document.getElementById('hjGlobe');if(!e||e.style.display==='none')return;glList();GL.dirty=1;GL.shadeT=0;}
setInterval(glSlow,45000);requestAnimationFrame(glFrame);
window.__gl={GL:GL,curves:glCurves,tap:glLineTap,sun:glSun,flat:function(){return glDrawFlat();},globe:function(){return glDrawGlobe();},frame:function(n){return glDrawGlobe();}};
window.hjGlobeOpen=function(){GL.dirty=1;glList();};
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-libopen]');if(!b)return;var id=b.getAttribute('data-libopen');if(window.libOpen){window.libOpen(id);}else{try{show('hjLib');}catch(e){}setTimeout(function(){if(window.libRender)window.libRender();if(window.libOpen)window.libOpen(id);},60);}});
try{setTimeout(function(){if(!GL.cvG)GL.cvG=document.getElementById('hjGlCvG');if(!GL.cvO)GL.cvO=document.getElementById('hjGlCvO');if(!GL.cvF)GL.cvF=document.getElementById('hjGlCvF');glWarm();},2000);}catch(e){}
window.WINGAPI={getDB:function(){return DB;},getCity:function(){return CITY;},getModel:function(){return MODEL;},prayCalc:prayCalc,PM:PM,pmDefault:pmDefault,startOfHijri:startOfHijri,g2h:g2h,fD:fD,fT:fT,tzOff:tzOff,offLabel:offLabel,fromDn:fromDn,dn:dn,localDn:localDn,MN:MN,modelById:modelById,searchCities:searchCities,coName:coName,normAr:normAr,setCity:setCity,rnd:rnd,msOfJD:msOfJD,jdOfMs:jdOfMs,GL_VS:GL_VS,GL_FS:GL_FS};


window.__falakCityLatin=function(n){
  try{if(!DB||!DB.ctry||!n)return null;var AR=(!window.I18N||I18N.lang==='ar');if(AR)return null;
    if(!window.__cm){var m={};for(var cc in DB.ctry){var L=DB.ctry[cc][1]||[];for(var i=0;i<L.length;i++){var c=L[i];if(c[1]&&c[0]&&String(c[0]).indexOf('http')<0&&!m[c[1]])m[c[1]]=c[0];}
      try{var lat=coName(cc);if(lat&&DB.ctry[cc][0]&&!m[DB.ctry[cc][0]])m[DB.ctry[cc][0]]=lat;}catch(e){}}
      window.__cm=m;}
    var m2=window.__cm;if(m2[n])return m2[n];
    try{
      if(!window.__iso){var im={};var dn=null;try{dn=new Intl.DisplayNames(['ar'],{type:'region'});}catch(e){}
        if(dn){for(var a=65;a<=90;a++)for(var b2=65;b2<=90;b2++){var cd=String.fromCharCode(a)+String.fromCharCode(b2);var nm2=null;try{nm2=dn.of(cd);}catch(e){}if(nm2&&nm2!==cd&&!im[nm2])im[nm2]=cd;}}
        window.__iso=im;}
      var iso=window.__iso&&(window.__iso[n]||window.__iso[normAr(n)]);
      if(iso){var ln=coName(iso);if(ln)return ln;}
    }catch(e){}
    if(n.slice(0,2)==='\u00b7 '&&m2[n.slice(2)])return '\u00b7 '+m2[n.slice(2)];
    var pp=n.split(' \u2014 ');if(pp.length===2&&m2[pp[0]])return m2[pp[0]];
    return null;}catch(e){return null;}};
window.__falakRebuild=function(){try{buildPick();}catch(e){}try{fillTz();}catch(e){}try{refreshAll();}catch(e){}try{var lb=document.getElementById('libSources');if(lb)lb.removeAttribute('data-done');if(window.libRender)window.libRender();if(window.libTranslate)window.libTranslate();}catch(e){}try{if(window.I18N&&I18N.applyTo){['pg-lib','pg-wing','pg-hijri'].forEach(function(id){var e=document.getElementById(id);if(e)I18N.applyTo(e);});}}catch(e){}};
})();

/* v5.3 mind maps: من تصميم سفيان زعيم */
window.hjMindMaps=function(){
var el=document.getElementById('hjMM');if(!el||el.getAttribute('data-done'))return;el.setAttribute('data-done','1');
function map(title,center,branches){
 var h='<div style="background:linear-gradient(160deg,rgba(212,175,55,.08),rgba(15,30,60,.6));border:1px solid rgba(212,175,55,.35);border-radius:14px;padding:12px;margin:10px 0">'
 +'<div style="color:#f3d27a;font-weight:700;font-size:14px;margin-bottom:8px">'+title+'</div>'
 +'<div style="text-align:center;margin:0 0 6px"><span style="display:inline-block;background:#d4af37;color:#1a1405;font-weight:800;font-size:14px;border-radius:22px;padding:8px 18px;line-height:1.6">'+center+'</span></div>'
 +'<div style="border-right:2px solid rgba(212,175,55,.5);margin-right:50%;height:10px"></div>';
 branches.forEach(function(b){
  h+='<div style="border-right:3px solid '+b[0]+';margin:8px 8px 8px 0;padding:2px 10px 2px 0"><div style="display:inline-block;background:'+b[0]+'33;color:'+b[0]+';border:1px solid '+b[0]+';border-radius:12px;padding:3px 12px;font-weight:700;font-size:13px">'+b[1]+'</div>';
  b[2].forEach(function(x){if(x.charAt(0)==='@'){h+='<div dir="ltr" style="text-align:left;color:#f3d27a;font-family:monospace;font-size:11.5px;line-height:1.7;background:#00000040;border-radius:8px;padding:6px 8px;margin:4px 10px 0 0;overflow-wrap:anywhere">'+x.slice(1)+'</div>';return;}h+='<div style="color:#dfe6ff;font-size:12.5px;line-height:1.8;margin:3px 14px 0 0;border-right:1px dashed '+b[0]+'88;padding-right:8px">'+x+'</div>';});
  h+='</div>';});
 return h+'<div style="color:#8c99bd;font-size:10.5px;margin-top:6px;text-align:left" dir="ltr">من تصميم سفيان زعيم</div></div>';}
el.innerHTML='<p style="color:#aab6dd;font-size:12px;line-height:1.9;margin:0 0 4px">ثلاث خطاطات تلخّص التطبيق: المفاهيم، ثم المؤشرات، ثم طرق الحساب. اقرأ من الوسط إلى الفروع. <b style="color:#f3d27a">من تصميم سفيان زعيم</b></p>'
+map('1) المفاهيم','رؤية الهلال',[
 ['#7ec8ff','ما هو الهلال الجديد؟',['الاقتران: لحظة تساوي طول الشمس والقمر على السماء، والقمر لا يُرى فيه.','بعد الاقتران يبتعد القمر عن الشمس شيئًا فشيئًا فيظهر هلالًا رقيقًا.']],
 ['#9ff0c0','متى يمكن رؤيته؟',['بعد غروب الشمس مباشرة، في جهة الغرب.','يجب أن يغرب القمر بعد الشمس (المكث موجب).','كلما كبرت الاستطالة والارتفاع زادت فرصة الرؤية.']],
 ['#f3d27a','ما الذي يمنع الرؤية؟',['ضوء الشفق يغلب على الهلال الرقيق (سطوع الخلفية).','قرب الأفق: الجو يمتص الضوء.','الغيوم والغبار: لا يحسبها الحساب الفلكي.']],
 ['#ff9d9d','ماذا يقرّر التطبيق؟',['«الرؤية واضحة ومؤكدة» أو «فيها شك وغموض» أو «مستحيلة».','هذا تقدير علمي، والإعلان الرسمي لجهة الدولة.']]])
+map('2) المؤشرات (الأرقام التي تراها)','المؤشرات',[
 ['#7ec8ff','الاستطالة (Elongation)',['الزاوية بين مركزي الشمس والقمر.','الشرط الأول للواضحة: أكبر من 10°. وأقل من 7° مستحيلة.']],
 ['#9ff0c0','المكث (Lag)',['الفرق بين غروب القمر وغروب الشمس بالدقائق.','صفر أو أقل: لا يمكن رؤيته. عتبة معيار الأستاذ سفيان زعيم: 48 دقيقة (ابن عبد الرازق، العذب الزلال).']],
 ['#f3d27a','ARCL وARCV وW',['ARCL: الاستطالة المحسوبة بالقوس. ARCV: فرق الارتفاع بين القمر والشمس. W: عرض الهلال بالدقائق القوسية.']],
 ['#7ec8ff','عرض القمر β',['@β = بعد القمر عن مستوى مسير الشمس بالدرجات: الموجب شمالًا والسالبة جنوبًا.','هو الحدّ الثاني في معادلة الاستطالة، ويرفع القمر أو يهبطه وقت الغروب.']],
 ['#c9a6ff','q عند يالوب',['@q = (ARCV − (11.8371 − 6.3226·W + 0.7319·W² − 0.1018·W³)) / 10','كلما كبر q كانت الرؤية أسهل.']],
 ['#ff9d9d','V عند عودة',['@V = ARCV − (−0.1018·W³ + 0.7319·W² − 6.3226·W + 7.1651)','القيمة الأكبر من 5.65: ترى بالعين المجردة.']]])
+map('3) طرق الحساب','من الحساب إلى النتيجة',[
 ['#7ec8ff','1. مواضع الشمس والقمر',['خوارزميات Meeus لإحداثيات الشمس والقمر بدقة مناسبة للتطبيق.','تصحيح ΔT بين الزمن الأرضي والزمن العالمي.']],
 ['#9ff0c0','2. الغروب وغروب القمر',['حل بطريقة نيوتن عند زاوية ارتفاع الأفق مع الانكسار الجوي.','يُحسب لكل مدينة بخط عرضها وطولها ومنطقتها الزمنية.']],
 ['#f3d27a','3. المعايير',['يالوب (q)، عودة (V)، ومعايير أخرى في النماذج الثمانية.','لكل نموذج جدول عتبات خاص.']],
 ['#ff9d9d','4. الخلاصة',['تجميع نتائج النماذج الثمانية في ثلاث فئات.','لا تُعتمد «واضحة» إلا إذا كانت الاستطالة أكبر من 10°.']]]);
};

document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#hjSub button');if(!b)return;window.hjSubCur=b.dataset.s;show('hjCal');});

