/* v5.23 — جناح الخريطة والمواقيت
   خريطة تفاعلية (Leaflet، تعمل بلا WebGL): تكبير عميق إلى مستوى القرية،
   وأسماء كاملة مرسومة على لوحة واحدة (canvas) بلا تراكب: 34 ألف مدينة من بيانات التطبيق
   + 14629 مكانًا مغربيًا (دواوير وقرى وأحياء) من OpenStreetMap برخصة ODbL.
   النقر على أي نقطة يحسب المواقيت لإحداثيات تلك النقطة نفسها، بلا تحويل إلى مدينة قريبة.
   الحساب الفلكي بمحرك التطبيق نفسه (VSOP87D للشمس، ELP/MPP02 للقمر). */
(function(){
'use strict';
var W={started:0,place:null,dnum:0,hy:0,hm:0,mkey:null,asr:1,err:'',mtok:0,tick:0,src:''};
window.WING=W;
var API=window.WINGAPI||{};
function cvF(px){return '700 '+px+'px "Noto Naskh Arabic","Noto Sans Arabic","Droid Arabic Naskh","Geeza Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';}
function LF(){var a=window.__LF,b=window.L;if(a&&a.map)return a;if(b&&b.map)return b;return a||b||null;}
function L(s){try{var v=window.I18N&&I18N.tr(s);return (v===null||v===undefined)?s:v;}catch(e){return s;}}
/* اسم الرسم على الخريطة يتبع لغة الواجهة: عربي في العربية، لاتيني في غيرها */
function isAR(){try{var s=document.getElementById('falakLang');return !s||!s.value||s.value==='ar';}catch(e){return true;}}
var CNL=null;
function cnLat(ar){if(!CNL){CNL={};try{var w=window.WORLD||[];for(var i=0;i<w.length;i++){if(w[i]&&w[i].a&&w[i].e)CNL[w[i].a]=w[i].e;}}catch(e){}}return CNL[ar]||'';}
function labNm(o){if(!o)return '';if(isAR())return o.name||'';return o.latin||(o.lat!==undefined&&o.lon!==undefined?nf2(o.lat,3)+'° , '+nf2(o.lon,3)+'°':(o.name||''));}
var DB=null,PL=null,PLST=0;
function syncDB(){try{DB=API.getDB()||null;}catch(e){DB=null;}}
var prayCalc=API.prayCalc,PM=API.PM,pmDefault=API.pmDefault,startOfHijri=API.startOfHijri,g2h=API.g2h,
    fD=API.fD,fT=API.fT,tzOff=API.tzOff,offLabel=API.offLabel,fromDn=API.fromDn,dn=API.dn,
    localDn=API.localDn,MN=API.MN,searchCities=API.searchCities,coName=API.coName,normAr=API.normAr,
    rnd=API.rnd,msOfJD=API.msOfJD,modelById=API.modelById;
function $(id){return document.getElementById(id);}
function pad2(n){return (n<10?'0':'')+n;}
function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nf2(x,d){return (x===null||x===undefined||isNaN(x))?'—':Number(x).toFixed(d===undefined?2:d);}
function tzShow(ms,tz){try{return fT(ms,tz,false);}catch(e){return '—';}}
function gmOff(ms,tz){try{return offLabel(tzOff(ms,tz));}catch(e){return '';}}
var SHC={};
function sOH(y,m){var k=y+'_'+m,v=SHC[k];if(v==null){v=startOfHijri(y,m);SHC[k]=v;}return v;}
function tzFromLon(lon){var k=Math.round(lon/15);if(k===0)return 'Etc/GMT';return 'Etc/GMT'+(k>0?'-':'+')+Math.abs(k);}

/* ---------- فهرس الأسماء: مدن العالم + أماكن المغرب ---------- */
var OSMIMP={6:8.2,5:7.2,4:6.4,3:5.4,2:5.0,1:4.0},OVR=null,CT=null,CTST=0,ARRE=/[\u0600-\u06FF]/,INT=null;
function loadCT(){
  if(CTST)return;CTST=1;
  try{fetch('hijri/countries.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    var out=[],src=j.c||[];
    for(var i=0;i<src.length;i++){var c=src[i],rs=[],R=Math.PI/180;
      for(var k=0;k<c[3].length;k++){var ring=c[3][k],m=[],bb=[9,9,-9,-9];
        for(var q=0;q<ring.length;q++){var lon=ring[q][0],lat=ring[q][1];
          if(lat>85.05)lat=85.05;if(lat<-85.05)lat=-85.05;
          var mx=(lon+180)/360,my=(1-Math.log(Math.tan(Math.PI/4+lat*R/2))/Math.PI)/2;
          m.push(mx,my);
          if(mx<bb[0])bb[0]=mx;if(my<bb[1])bb[1]=my;if(mx>bb[2])bb[2]=mx;if(my>bb[3])bb[3]=my;}
        if(m.length>=6){m.bb=bb;rs.push(m);}}
      var ar2=0;for(var k2=0;k2<rs.length;k2++){var bb2=rs[k2].bb;ar2+=(bb2[2]-bb2[0])*(bb2[3]-bb2[1]);}
      if(rs.length)out.push({n:c[0],x:c[1],y:c[2],r:rs,a:ar2});}
    /* دمج الصحراء الغربية في المغرب: شكل واحد، وحذف الحدّ المشترك */
    var eh=null,mo=null;
    for(var q3=0;q3<out.length;q3++){if(out[q3].n==='الصحراء الغربية')eh=out[q3];if(out[q3].n==='المغرب')mo=out[q3];}
    if(eh&&mo){
      var KEY=function(x,y){return (Math.round(x*1e5))+','+(Math.round(y*1e5));};
      INT={};
      for(var r3=0;r3<eh.r.length;r3++){var rr=eh.r[r3];
        for(var p3=0;p3<rr.length-2;p3+=2){
          var k1=KEY(rr[p3],rr[p3+1]),k2=KEY(rr[p3+2],rr[p3+3]);
          INT[k1<k2?k1+'|'+k2:k2+'|'+k1]=1;}}
      for(var r4=0;r4<eh.r.length;r4++){mo.r.push(eh.r[r4]);}
      mo.a+=eh.a;mo.mrg=1;
      out=out.filter(function(e2){return e2!==eh;});
    }
    out.sort(function(p1,p2){if(p1.n==='فلسطين')return -1;if(p2.n==='فلسطين')return 1;return p2.a-p1.a;});
    CT=out;schedule();srcNote();
  }).catch(function(){CTST=2;});}catch(e){CTST=2;}
}
function cname(cc,i,c){if(OVR&&OVR[cc+'|'+i])return OVR[cc+'|'+i];return c[1]||c[0];}
var IDX=null;
function impCity(pop){if(!pop||pop<1000)return 4;return 3+Math.log(pop)/Math.LN10;}
function buildIdx(){
  if(IDX)return IDX;
  var la=[],lo=[],nm=[],lb=[],rk=[],tz=[],isAr=[],isMa=[],isTr=[],tier=[],dbn=0,i,j;
  syncDB();
  if(DB&&DB.ctry){
    var codes=Object.keys(DB.ctry),cc,list,c;
    for(var k=0;k<codes.length;k++){cc=codes[k];list=DB.ctry[cc][1];
      for(i=0;i<list.length;i++){c=list[i];
        if(!c||c[2]==null||String(c[0]).indexOf('http')>-1)continue;
        var cn2=cname(cc,i,c);la.push(c[2]);lo.push(c[3]);nm.push(cn2);lb.push(c[0]||'');rk.push(impCity(c[5]||0));tz.push(c[4]|0);var arf=ARRE.test(cn2)?1:0;isAr.push(arf);tier.push(tierForPop(c[5]||0));isMa.push((cc==='MA'||cc==='EH')?1:0);isTr.push(arf?(((cc==='MA'||cc==='EH')||(c[5]||0)>=100000)?2:1):0);}}
  }
  dbn=la.length;
  var n=la.length,grid={};
  for(j=0;j<n;j++){
    var key=Math.floor((lo[j]+180)*4)*1000+Math.floor((la[j]+90)*4);
    (grid[key]||(grid[key]=[])).push(j);
  }
  var order=[];for(j=0;j<n;j++)order.push(j);
  order.sort(function(a,b){return rk[b]-rk[a];});
  IDX={la:la,lo:lo,nm:nm,lb:lb,rk:rk,tz:tz,ar:isAr,ma:isMa,tr:isTr,tier:tier,grid:grid,order:order,n:n,dbn:dbn,pn:0,pTot:(PL&&PL.p)?PL.p.length:0};
  if(IDX.pTot)startMerge();
  return IDX;
}
/* أماكن المغرب (58 ألفًا) تُدمج في الفهرس على دفعات صغيرة، فلا تتجمد الواجهة */
var MQ={on:0};
function mergeChunk(){
  var I=IDX;if(!I||!PL||!PL.p||I.pn>=PL.p.length)return 0;
  var p=PL.p,n0=I.pn,end=Math.min(p.length,I.pn+5000),j;
  for(j=I.pn;j<end;j++){var r=p[j];if(!r)continue;
    var ix=I.la.length;
    I.la.push(r[0]);I.lo.push(r[1]);I.nm.push(r[2]);I.lb.push(r[3]||'');I.rk.push(OSMIMP[r[4]]||4);
    I.tier.push(0);I.tz.push(-1);I.ar.push(ARRE.test(r[2])?1:0);I.ma.push(1);I.tr.push(r[5]|0);
    var key=Math.floor((r[1]+180)*4)*1000+Math.floor((r[0]+90)*4);
    (I.grid[key]||(I.grid[key]=[])).push(ix);
    I.order.push(ix);
  }
  I.pn=end;I.n=I.la.length;
  return I.pn-n0;
}
function startMerge(){if(!IDX||!IDX.pTot||IDX.pn>=IDX.pTot||MQ.on)return;MQ.on=1;setTimeout(mergeStep,80);}
function mergeStep(){
  MQ.on=0;
  var before=IDX?IDX.pn:0;mergeChunk();
  var grew=IDX&&IDX.pn>before;
  if(grew)schedule();
  if(IDX&&IDX.pn<IDX.pTot)startMerge();
}
function havKm(a1,o1,a2,o2){
  var R=6371,r=Math.PI/180,dl=(a2-a1)*r,dn2=(o2-o1)*r;
  var x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dn2/2)*Math.sin(dn2/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));
}
function nearestIdx(lat,lon,maxKm,needTz,arOnly){
  var I=buildIdx(),R=0.25,cx=Math.floor((lon+180)/R),cy=Math.floor((lat+90)/R);
  var best=-1,bd=maxKm,ring,x,y,cell,ix,j,d,rr=Math.ceil(maxKm/111/R)+1;
  if(rr>6)rr=6;
  for(ring=0;ring<=rr;ring++){
    for(x=cx-ring;x<=cx+ring;x++)for(y=cy-ring;y<=cy+ring;y++){
      if(ring>0&&Math.abs(x-cx)!==ring&&Math.abs(y-cy)!==ring)continue;
      cell=I.grid[x*1000+y];if(!cell)continue;
      for(j=0;j<cell.length;j++){ix=cell[j];
        if(needTz&&I.tz[ix]<0)continue;
        if(arOnly&&!I.ar[ix])continue;
        d=havKm(lat,lon,I.la[ix],I.lo[ix]);
        if(d<bd){bd=d;best=ix;}}
    }
    if(best>=0&&ring>=1)break;
  }
  return best<0?null:{i:best,km:bd,nm:I.nm[best],lat:I.la[best],lon:I.lo[best]};
}
function nearestPlace(lat,lon){var t=nearestIdx(lat,lon,60,false,true)||nearestIdx(lat,lon,60,false,false);if(t&&IDX&&IDX.lb)t.lb=IDX.lb[t.i]||'';return t;}
function tzFor(lat,lon){var t=nearestIdx(lat,lon,600,true);return t?((DB&&DB.tz[IDX.tz[t.i]])||tzFromLon(lon)):tzFromLon(lon);}

/* ---------- الاختيار ---------- */
function fromCity(){
  var C=API.getCity?API.getCity():null;
  if(!C||C.lat==null)return null;
  var lb='';try{var cc=DB.ctry[C.cc][1][C.i];if(cc)lb=cc[0]||'';}catch(e){}
  return {kind:'city',cc:C.cc,idx:C.i,name:C.name||'',latin:lb,lat:C.lat,lon:C.lon,tz:C.tz};
}
function setPlace(p,keepDate){
  W.place=p;
  if(!keepDate){
    var tz=p.tz||'UTC';
    W.dnum=localDn(Date.now(),tz);
    var h=g2h(W.dnum);W.hy=h.y;W.hm=h.m;
  }
  if(!W.mkey)W.mkey=pmDefault(p.cc||'MA');
  refreshPlace();refreshDay();markSel();
  /* جدول الشهر ثقيل (حساب 30 يومًا): لا يبدأ إلا بعد أن تظهر الخريطة */
  if(W.mTok)clearTimeout(W.mTok);
  W.mTok=setTimeout(function(){var t0=performance.now();refreshMonth();W.t.month=Math.round(performance.now()-t0);},400);
}
function pickCity(cc,i){
  syncDB();if(!DB||!DB.ctry[cc]||!DB.ctry[cc][1][i])return;
  var c=DB.ctry[cc][1][i];
  var p={kind:'city',cc:cc,idx:i,name:cname(cc,i,c),lat:c[2],lon:c[3],tz:DB.tz[c[4]]};
  W.lon0=p.lon;W.lat0=p.lat;
  setPlace(p);
  if(MAP&&MAP.getZoom()<7)MAP.setView([p.lat,p.lon],Math.max(MAP.getZoom(),9));
  syncAppCity(cc,i);
}
/* مزامنة مدينة قسم التقويم عند اختيار مدينة من نتائج البحث (مرة واحدة، بعد الرسم) */
function syncAppCity(cc,i){
  if(W.syncTok)clearTimeout(W.syncTok);
  W.syncTok=setTimeout(function(){
    try{if(API.setCity){var co=$('hjCo'),ci=$('hjCi');
      if(co&&ci&&co.querySelector('option[value="'+cc+'"]')){co.value=cc;
        if(!ci.querySelector('option[value="'+i+'"]')){var c=DB.ctry[cc][1][i];ci.insertAdjacentHTML('beforeend','<option value="'+i+'">'+esc2(c[1]||c[0])+'</option>');}
        ci.value=String(i);}
      API.setCity();}}catch(e){}
  },60);
}
/* نقر على نقطة: المواقيت لإحداثيات النقطة نفسها، والاسم من أقرب مكان معروف */
function pickAt(lat,lon){
  if(!PLST)loadPL();
  var near=nearestPlace(lat,lon),km=near?near.km:null;
  var nm,sub='';
  if(near&&km<=0.15){nm=near.nm;sub='النقطة على هذا المكان نفسه';}
  else if(near){nm='مكان قرب '+near.nm;sub='أقرب مكان معروف: '+near.nm+' — '+nf2(km,km<10?1:0)+' كم';}
  else{nm='مكان محدد';sub='لا مكان مسمّى قريب في البيانات';}
  setPlace({kind:'point',name:nm,latin:(near&&km<=0.15?(near.lb||''):''),lat:lat,lon:lon,tz:tzFor(lat,lon),
            near:near?{name:near.nm,km:km}:null,sub:sub});
}
function searchList(q){
  q=(q||'').trim();if(!q)return [];
  if(!PLST)loadPL();
  var out=[],seen={},k;
  try{var r=API.searchCities(API.normAr(q)).slice(0,10);
    for(k=0;k<r.length;k++){var c=DB.ctry[r[k].cc][1][r[k].i];
      if(!c)continue;seen[(c[1]||c[0])+'|'+r[k].cc]=1;
      out.push({kind:'city',cc:r[k].cc,idx:r[k].i,name:cname(r[k].cc,r[k].i,c),latin:c[0],country:coName(r[k].cc),lat:c[2],lon:c[3],tz:DB.tz[c[4]]});}
  }catch(e){}
  if(PL&&PL.p){
    var nq=normAr(q),q2=q.toLowerCase(),p=PL.p,i,n1,n2,cnt=0;
    for(i=0;i<p.length&&cnt<10;i++){
      n1=p[i][2]||'';n2=p[i][3]||'';
      if((n1&&normAr(n1).indexOf(nq)===0)||(n2&&n2.toLowerCase().indexOf(q2)===0)){
        if(seen[n1])continue;seen[n1]=1;
        out.push({kind:'place',name:n1,latin:n2,country:'المغرب',lat:p[i][0],lon:p[i][1],tz:'Africa/Casablanca',rk:p[i][4]});cnt++;}
    }
  }
  return out.slice(0,12);
}

/* ---------- الحساب ---------- */
var TC={};
function tkey(dnum){var p=W.place;return (p?p.lat.toFixed(4)+'|'+p.lon.toFixed(4)+'|'+p.tz:'')+'|'+W.mkey+'|'+W.asr+'|'+dnum;}
function timesOf(dnum){
  var p=W.place;if(!p)return null;
  var k=tkey(dnum);if(TC[k])return TC[k];
  var P=(PM&&PM[W.mkey])?PM[W.mkey]:PM.MWL;
  var c=prayCalc(dnum,p.lat,p.lon,p.tz,P,W.asr);
  var M=function(j,add){return j===null?null:rnd(msOfJD(j)+(add||0)*60000);};
  var dh=rnd(c.msT+P.dh*60000),sr=M(c.rise,P.sr),fj=M(c.fajr,0),as=M(c.asr,0);
  var sset=c.set===null?null:msOfJD(c.set);
  var mg=sset===null?null:rnd(sset+P.mg*60000);
  var is=P.im?(sset===null?null:rnd(sset+P.mg*60000+P.im*60000)):M(c.isha,0);
  var out={fajr:fj,sunrise:sr,dhuhr:dh,asr:as,maghrib:mg,isha:is};TC[k]=out;return out;
}
function monthLen(hy,hm){var n=hm===12?1:hm+1,y=hm===12?hy+1:hy;return sOH(y,n)-sOH(hy,hm);}

/* ---------- الواجهة ---------- */
function html(){
  var methods='';for(var k in PM)methods+='<option value="'+k+'">'+PM[k].n+'</option>';
  return '<div class="card" style="padding:14px"><h2 style="margin:0 0 6px;font-size:22px;color:#f3d27a">جناح الخريطة والمواقيت</h2>'
  +'<div class="sm" style="line-height:1.95;font-size:13.5px">خريطة حية: كبّرها بإصبعين أو بالزرّين حتى تصل إلى قريتك أو دوارك، وأسماؤها كلها ظاهرة على الخريطة (المدن ثم البلدات ثم القرى والدواوير كلما كبّرت). انقر أي نقطة لتحديدها بدقة إحداثياتها، أو ابحث عن اسم المكان. بعد الاختيار تظهر مواقيت الصلاة في تلك النقطة نفسها لليوم المختار، وللشهر الهجري كاملًا.</div></div>'
  +'<div class="card" style="padding:12px">'
  +'<div id="wingMap" style="height:58vh;min-height:320px;border-radius:16px;overflow:hidden;background:#0a1233;border:1px solid #ffffff22;position:relative"></div>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0 4px">'
  +'<button type="button" class="wgb" data-w="zi">تكبير +</button><button type="button" class="wgb" data-w="zo">تصغير −</button>'
  +'<button type="button" class="wgb" data-w="me">المكان المختار</button><button type="button" class="wgb" data-w="zr">إعادة الضبط</button></div>'
  +'<div id="wingNear" class="sm" style="text-align:center;font-size:12.5px;line-height:1.8;min-height:18px"></div>'
  +'<div id="wingSrc" class="sm" style="text-align:center;font-size:11.5px;line-height:1.8;opacity:.85"></div>'
  +'<div id="wingMsg" style="display:none;background:#000c;border:1px solid #d4af37;border-radius:12px;padding:8px;color:#f3d27a;font-size:13px;line-height:1.8;margin-top:6px"></div>'
  +'<div class="sm" style="line-height:1.9;font-size:12.5px">اسحب بإصبعك وقرّب بإصبعين أو بالزرّين حتى مستوى 19 (مستوى القرية). انقر أي نقطة لتحديدها. الأسماء تُرسم من بيانات التطبيق نفسها، والخرائط من مزوّد شوارع، وإن انقطع الإنترنت تعمل الخريطة بالصورة المدمجة وتُحسب المواقيت عاديًا.</div></div>'
  +'<div class="card" style="padding:12px"><h4 style="margin:0 0 6px">1) المكان المختار</h4>'
  +'<div id="wingPlace" style="font-size:15px;line-height:1.9"></div>'
  +'<label style="margin-top:8px">ابحث عن مدينة أو قرية أو دوار (بالعربية أو بالحروف اللاتينية)</label>'
  +'<input id="wingQ" type="text" autocomplete="off" placeholder="مثال: تيزي وزو، إدبوشني، Casablanca، Tokyo">'
  +'<div id="wingRes" style="margin-top:6px"></div>'
  +'<div class="sm" style="margin-top:8px;line-height:1.9;font-size:12.5px">البحث يشمل 32,011 مدينة في العالم، و58,352 مكانًا مغربيًا (قرية ودوار وحي) بإحداثياتها. والمواقيت تُحسب لإحداثيات النقطة المختارة نفسها لا لمدينة أخرى. اختيار المكان هنا مستقل عن المدينة المختارة في قسم التقويم.</div></div>'
  +'<div class="card" style="padding:12px"><h4 style="margin:0 0 6px">2) مواقيت اليوم المختار</h4>'
  +'<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;margin:6px 0">'
  +'<button type="button" class="wgb" data-w="d-1">◀ السابق</button>'
  +'<button type="button" class="wgb" data-w="d0">اليوم</button>'
  +'<button type="button" class="wgb" data-w="d1">التالي ▶</button></div>'
  +'<input id="wingD" type="date" style="width:100%">'
  +'<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><div style="flex:1 1 150px"><label>طريقة الحساب</label><select id="wingM">'+methods+'</select></div>'
  +'<div style="flex:1 1 120px"><label>العصر</label><select id="wingA"><option value="1">الظل مثل (الجمهور)</option><option value="2">الظل مثلان (الحنفي)</option></select></div></div>'
  +'<div id="wingDay" style="margin-top:8px"></div></div>'
  +'<div class="card" style="padding:12px"><h4 style="margin:0 0 6px">3) الشهر الهجري كاملًا</h4>'
  +'<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;margin:6px 0">'
  +'<button type="button" class="wgb" data-w="m-1">◀ الشهر السابق</button>'
  +'<button type="button" class="wgb" data-w="m0">الشهر الحالي</button>'
  +'<button type="button" class="wgb" data-w="m1">الشهر التالي ▶</button></div>'
  +'<div id="wingMon" style="margin-top:6px"></div></div>'
  +'<style>'
  +'.wgb{border:1px solid rgba(159,180,230,.45);background:#ffffff0d;color:#dfe8ff;border-radius:16px;padding:8px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}'
  +'.wgb:active{background:#d4af3755}'
  +'#wingRes button{display:block;width:100%;text-align:right;margin:4px 0;padding:9px 12px;border-radius:12px;border:1px solid #ffffff22;background:rgba(15,30,60,.55);color:#eaf0ff;font:inherit;font-size:14px;cursor:pointer}'
  +'#wingRes button b{color:#f3d27a}'
  +'#wingMon table{width:100%;border-collapse:collapse;font-size:11.5px}'
  +'#wingMon th,#wingMon td{padding:4px 1px;text-align:center;border-bottom:1px solid #ffffff14}'
  +'#wingMon thead th{position:sticky;top:56px;z-index:3;background:#0b1436;border-bottom:1px solid #d4af3766}'
  +'#wingMon th{color:#f3d27a;font-size:11px;font-weight:700;line-height:1.3}'
  +'#wingMon td.t{font-weight:700;color:#fff}'
  +'#wingMon tr.now td{background:#d4af3722;color:#fff}'
  +'#wingMon td.tm{font-variant-numeric:tabular-nums;direction:ltr}'
  +'.wrow{display:flex;justify-content:space-between;align-items:baseline;padding:9px 0;border-bottom:1px solid #ffffff1c}'
  +'.wrow b.wn{font-size:17px;color:#fff;background:none}'
  +'.wrow b.wv{font-size:23px;color:#f3d27a;direction:ltr;display:inline-block;background:none}'
  +'.wsel{background:#0b1436ee;border:1px solid #d4af37aa;border-radius:9px;padding:3px 6px;color:#fff;font-size:11px;direction:ltr;font-variant-numeric:tabular-nums}.leaflet-tooltip.wsel:before{display:none}'
  +'</style>';
}

function build(){
  var sec=$('pg-wing');if(!sec)return;
  sec.innerHTML='<div class="hj">'+html()+'</div>';
  var q=$('wingQ');
  if(q)q.addEventListener('input',function(){if(W.qTok)clearTimeout(W.qTok);W.qTok=setTimeout(function(){renderRes(q.value);},140);});
  var m=$('wingM'),a=$('wingA');
  if(m){m.value=W.mkey;m.addEventListener('change',function(){W.mkey=m.value;try{localStorage.setItem('wingM',W.mkey);}catch(e){}refreshDay();refreshMonth();});}
  if(a){a.value=String(W.asr);a.addEventListener('change',function(){W.asr=+a.value;try{localStorage.setItem('wingA',String(W.asr));}catch(e){}refreshDay();refreshMonth();});}
  var d=$('wingD');
  if(d)d.addEventListener('change',function(){var v=d.value;if(!v)return;var p=v.split('-');var n=dn(+p[0],+p[1],+p[2]);
    if(!isNaN(n)){W.dnum=n;var h=g2h(n);W.hy=h.y;W.hm=h.m;refreshDay();syncMonthSel();}});
  document.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('.wgb');if(!b)return;
    var w=b.dataset.w,h;
    if(w==='zi'){mapZoom(1);}
    else if(w==='zo'){mapZoom(-1);}
    else if(w==='zr'){mapReset();}
    else if(w==='me'){mapToSel();}
    else if(w==='d0'){W.dnum=localDn(Date.now(),W.place?W.place.tz:'UTC');h=g2h(W.dnum);W.hy=h.y;W.hm=h.m;refreshDay();syncMonthSel();}
    else if(w==='d-1'||w==='d1'){W.dnum+=(w==='d1'?1:-1);h=g2h(W.dnum);W.hy=h.y;W.hm=h.m;refreshDay();syncMonthSel();}
    else if(w==='m0'){h=g2h(localDn(Date.now(),W.place?W.place.tz:'UTC'));W.hy=h.y;W.hm=h.m;refreshMonth();}
    else if(w==='m-1'){W.hm--;if(W.hm<1){W.hm=12;W.hy--;}refreshMonth();}
    else if(w==='m1'){W.hm++;if(W.hm>12){W.hm=1;W.hy++;}refreshMonth();}
  });
}

function refreshPlace(){
  var e=$('wingPlace');if(!e)return;
  var p=W.place;if(!p){e.innerHTML='<span class="sm">جارٍ التحميل…</span>';return;}
  var now=Date.now(),lt=tzShow(now,p.tz),off=gmOff(now,p.tz);
  var near='';
  if(p.kind==='point'){
    near=p.near?('<br>أقرب مكان معروف: <b style="color:#fff">'+esc2(p.near.name)+'</b> — <b style="direction:ltr;display:inline-block">'+nf2(p.near.km,p.near.km<10?1:0)+' كم</b>'):'<br>لا مكان مسمّى قريب في البيانات';
  }
  e.innerHTML='<div style="font-size:19px;font-weight:700;color:#fff">'+esc2(p.name)+'</div>'
  try{if(window.I18N&&I18N.applyTo)I18N.applyTo(e);}catch(x){}
  +'<div style="font-size:13.5px;color:#c3d0ee;line-height:1.9">خط العرض <b style="direction:ltr;display:inline-block">'+nf2(Math.abs(p.lat),4)+'° '+(p.lat>=0?'شمالًا':'جنوبًا')+'</b> · خط الطول <b style="direction:ltr;display:inline-block">'+nf2(Math.abs(p.lon),4)+'° '+(p.lon>=0?'شرقًا':'غربًا')+'</b>'
  +'<br>المواقيت محسوبة لهاتين الإحداثيتين بالضبط، بلا تحويل إلى مدينة أخرى.'+near
  +'<br>الساعة الآن هناك: <b style="direction:ltr;display:inline-block">'+lt+'</b> <span style="color:#f3d27a;font-weight:700;direction:ltr;display:inline-block">'+off+'</span> · المنطقة الزمنية: <span style="direction:ltr;display:inline-block">'+esc2(p.tz||'')+'</span></div>';
}

function renderRes(q){
  var box=$('wingRes');if(!box)return;
  if(!q||!q.trim()){box.innerHTML='';return;}
  var r=searchList(q);
  if(!r.length){box.innerHTML='<div class="sm">لا نتائج مطابقة. جرّب اسمًا آخر بالعربية أو بالحروف اللاتينية.</div>';return;}
  var h='';
  r.forEach(function(x,ix){
    h+='<button type="button" data-ix="'+ix+'"><b>'+esc2(x.name)+'</b>'+(x.latin&&x.latin!==x.name?' — '+esc2(x.latin):'')+' <span class="sm">· '+esc2(x.country||'')+'</span></button>';});
  box.innerHTML=h;
  Array.prototype.forEach.call(box.querySelectorAll('button'),function(b){
    b.addEventListener('click',function(){
      var x=r[+b.getAttribute('data-ix')];
      if(x.kind==='city')pickCity(x.cc,x.idx);
      else{pickAt(x.lat,x.lon);if(MAP)MAP.setView([x.lat,x.lon],Math.max(MAP.getZoom(),13));}
      var qq=$('wingQ');if(qq)qq.value='';box.innerHTML='';
    });
  });
}

function hmFmt(ms){
  var m=Math.round(ms/60000),h=Math.floor(m/60),mm=m%60;
  return h+' س '+(mm<10?'0':'')+mm+' د';
}
function dayLenHtml(t,P){
  try{
    if(!t||t.sunrise===null||t.maghrib===null)return '';
    var dayMs=t.maghrib-t.sunrise;            /* نفس قيم الجدول: من الشروق إلى المغرب */
    if(!(dayMs>0))return '';
    var nightMs=86400000-dayMs;
    return '<div class="wrow" style="border-top:1px solid rgba(255,255,255,.14);margin-top:4px;padding-top:6px">'
      +'<span><b class="wn">طول النهار:</b></span><b class="wv">'+hmFmt(dayMs)+'</b></div>'
      +'<div class="wrow"><span><b class="wn">طول الليل:</b></span><b class="wv">'+hmFmt(nightMs)+'</b></div>';
  }catch(e){return '';}
}
/* ---------- اليوم ---------- */
function refreshDay(){
  var e=$('wingDay');if(!e||!W.place)return;
  var p=W.place,t=timesOf(W.dnum),h=g2h(W.dnum),x=fromDn(W.dnum);
  var di=$('wingD');if(di&&document.activeElement!==di)di.value=x.y+'-'+pad2(x.m)+'-'+pad2(x.d);
  var P=(PM&&PM[W.mkey])?PM[W.mkey]:PM.MWL;
  function row(nm,ms){return '<div class="wrow"><span><b class="wn">'+nm+'</b></span><b class="wv">'+(ms===null?'<span style="font-size:15px;color:#c3d0ee">لا يتحقق</span>':tzShow(ms,p.tz))+'</b></div>';}
  var hh='<div style="display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 6px">'
   +'<b style="color:#fff;font-size:15px">'+esc2(p.name)+'</b>'
   +'<span style="color:#f3d27a;font-size:14px;font-weight:700">'+h.d+' '+MN[h.m-1]+' '+h.y+' هـ</span></div>'
   +'<div class="sm" style="margin-bottom:6px">'+fD(W.dnum,true)+' · '+L('التوقيت:')+' <b style="direction:ltr;display:inline-block">'+gmOff(t.dhuhr||Date.now(),p.tz)+'</b></div>'
   +row('الفجر',t.fajr)+row('الشروق',t.sunrise)+row('الظهر',t.dhuhr)+row('العصر',t.asr)+row('المغرب',t.maghrib)+row('العشاء',t.isha)
   +dayLenHtml(t,P)
   +'<div class="sm" style="margin-top:8px;line-height:1.9;font-size:12.5px">'+L('الطريقة:')+' <b>'+esc2(P.n)+'</b>. '+L('الزوايا: الفجر')+' '+P.fa+'°'+(P.im?L('، العشاء')+' '+P.im+' '+L('دقيقة بعد المغرب'):L('، العشاء')+' '+P.ia+'°')+'. '+L('العصر:')+' '+(W.asr===2?L('الظل مثلان (الحنفي)'):L('الظل مثل (الجمهور)'))+'.<br>'+L('حساب فلكي بمحرك التطبيق نفسه؛ والجدول الرسمي في بلدك هو المعتمد.')+'</div>';
  e.innerHTML=hh;
  try{if(window.I18N&&I18N.applyTo)I18N.applyTo(e);}catch(x){}
}

/* ---------- الشهر الهجري (يُبنى تدريجيًا حتى لا تتجمد الواجهة) ---------- */
function syncMonthSel(){
  var p=W.place;if(!p)return;
  var h=g2h(W.dnum);
  if(h.y!==W.hy||h.m!==W.hm){refreshMonth();return;}
  var b=$('wingMonBody');if(!b||!W.monMap)return;
  var rows=b.rows;
  for(var i=0;i<rows.length;i++){var n=W.monMap[i];if(n===undefined)continue;rows[i].className=(n===W.dnum)?'now':'';}
}
function mkey(){var p=W.place||{};return (p.lat||0).toFixed(4)+'|'+(p.lon||0).toFixed(4)+'|'+(p.tz||'')+'|'+W.mkey+'|'+W.asr;}
function monthKey(y,m){return y+'_'+m;}
function monthDays(hy,hm){var len=monthLen(hy,hm),s=sOH(hy,hm),a=[];for(var d=1;d<=len;d++)a.push(s+d-1);return a;}
/* تحميل شهر مسبقًا في وقت الفراغ: تصبح تغيير الشهر فوريًا */
function warmMonth(hy,hm){
  W.warm=W.warm||{};
  if(!W.wkey)W.wkey=mkey();
  if(W.wkey!==mkey()){W.warm={};W.wkey=mkey();}
  var k=monthKey(hy,hm);if(W.warm[k])return;
  W.warm[k]='run';
  var days=monthDays(hy,hm),i=0;
  var idle=window.requestIdleCallback||function(f){return setTimeout(function(){f({timeRemaining:function(){return 8;}});},24);};
  function step(){
    if(W.filling){idle(step);return;}          /* الأولوية للجدول الظاهر */
    var t0=performance.now();
    while(i<days.length&&performance.now()-t0<12){timesOf(days[i]);i++;}
    if(i<days.length){idle(step);}else{W.warm[k]='done';}
  }
  idle(step);
}
function warmNeighbours(){
  /* الاتجاه الغالب هو التقدّم: نُدفّئ الشهرين المواليين ثم السابق */
  var y=W.hy,m=W.hm;
  function fwd(k){var mm=m+k,yy=y+Math.floor((mm-1)/12);mm=((mm-1)%12+12)%12+1;return [yy,mm];}
  var a1=fwd(1),a2=fwd(2),b1=fwd(-1);
  warmMonth(a1[0],a1[1]);warmMonth(a2[0],a2[1]);warmMonth(b1[0],b1[1]);
}
function refreshMonth(){
  var e=$('wingMon');if(!e||!W.place)return;
  var p=W.place,len=monthLen(W.hy,W.hm),s=sOH(W.hy,W.hm);
  var tok=W.mtok=(W.mtok||0)+1;
  var foot='<div class="sm" style="margin-top:8px;line-height:1.9;font-size:12.5px">بداية الشهر هنا محسوبة فلكيًا بنموذج «'+API.modelById(API.getModel()).n+'» المستعمل في التطبيق، وقد تختلف يومًا عن الإعلان الرسمي في بلدك. الأوقات بتوقيت '+esc2(p.name)+' عند الإحداثيات المختارة.</div>';
  var head='<div style="text-align:center;font-size:17px;font-weight:700;color:#f3d27a;margin:2px 0 6px">'+MN[W.hm-1]+' '+W.hy+' هـ</div>'
   +'<div class="sm" style="text-align:center;margin-bottom:6px">'+fD(s,true)+' — '+fD(s+len-1,true)+' · طول الشهر المحسوب: '+len+' يومًا</div>'
   +'<table><thead><tr><th>اليوم</th><th>الميلادي</th><th>الفجر</th><th>الشروق</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th></tr></thead><tbody id="wingMonBody"></tbody></table>'
   +'<div id="wingMonNote" class="sm" style="margin-top:8px">جارٍ حساب أيام الشهر…</div>';
  W.monT0=performance.now();
  W.monMap=[];W.monRows=[];
  /* الجدول يُبنى كاملًا فورًا (هيكل + أيام)، والقيم تُملأ بعدها */
  var rows='',d,n,x;
  for(d=1;d<=len;d++){n=s+d-1;x=fromDn(n);W.monMap.push(n);
    rows+='<tr'+(n===W.dnum?' class="now"':'')+'><td class="t">'+d+'</td><td class="tm">'+x.d+'/'+x.m+'</td><td class="tm">…</td><td class="tm">…</td><td class="tm">…</td><td class="tm">…</td><td class="tm">…</td><td class="tm">…</td></tr>';}
  e.innerHTML=head;
  var b=$('wingMonBody');b.innerHTML=rows;
  for(d=0;d<b.rows.length;d++)W.monRows.push(b.rows[d]);
  function cell(ms){return ms===null?'—':tzShow(ms,p.tz);}
  var k=monthKey(W.hy,W.hm);
  W.warm=W.warm||{};
  if(W.wkey!==mkey()){W.warm={};W.wkey=mkey();}
  var i=0;W.filling=1;
  function fill(){
    if(tok!==W.mtok){W.filling=0;return;}
    var t0=performance.now();
    while(i<len&&performance.now()-t0<12){
      var tr=W.monRows[i];if(!tr){i++;continue;}
      var t=timesOf(W.monMap[i]);
      if(t){var c=tr.cells;
        c[2].textContent=cell(t.fajr);c[3].textContent=cell(t.sunrise);c[4].textContent=cell(t.dhuhr);
        c[5].textContent=cell(t.asr);c[6].textContent=cell(t.maghrib);c[7].textContent=cell(t.isha);}
      i++;
    }
    if(i<len){setTimeout(fill,0);}
    else{
      W.filling=0;
      W.warm[k]='done';
      var nt=$('wingMonNote');if(nt)nt.innerHTML=foot;
      W.t.monthMs=Math.round(performance.now()-W.monT0);
      setTimeout(warmNeighbours,400);   /* الشهران المجاوران يُحسبان في وقت الفراغ */
    }
  }
  setTimeout(fill,0);
}

/* ---------- الخريطة (Leaflet، بلا WebGL) ---------- */
var MAP=null,cv=null,ctx=null,raf=0,busy=0,selMark=null;
var PROV=[
 {n:'Esri',street:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
  gray:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}',
  dark:'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}.png',
  imagery:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  attr:'© Esri، Maxar، HERE، © OpenStreetMap',max:19},
 {n:'OpenStreetMap',street:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',imagery:null,attr:'© OpenStreetMap',max:19}
];
var pi=-1,tl=null,tlKind='',terr=0,tload=0,offImg=null;
var FLOOR=[10,9.6,9.4,9.0,8.7,8.4,7.7,7.2,6.6,6.4,6.4,5.8,5.4,5.0,4.2,3.4,2.6,1.5,0,0];
/* ===== طبقات المدن على الخريطة: كل الضبط في هذا المكان وحده =====
   الطبقة تُحدَّد من عدد السكان (GeoNames). كل طبقة لها fromZ: أول مستوى تكبير تُعرض فيه.
   لا تُرسم مدينة من طبقة أعمق قبل fromZ الخاص بها، فتبقى المدن الكبرى وحدها في التكبير
   المنخفض، وتظهر الأصغر تدريجيًا كلما كبّرنا، بلا اختلاط بين طبقة وأخرى في المستوى نفسه.
   أماكن OpenStreetMap المغربية بلا عدد سكان: طبقة تفصيلية واحدة تبدأ من OSM_FROM_Z. */
var CITY_TIERS=[
 {tier:1,minPop:2000000,fromZ:2},
 {tier:2,minPop:500000, fromZ:4},
 {tier:3,minPop:150000, fromZ:6},
 {tier:4,minPop:50000,  fromZ:8},
 {tier:5,minPop:15000,  fromZ:10},
 {tier:6,minPop:3000,   fromZ:12},
 {tier:7,minPop:0,      fromZ:14}
];
var OSM_FROM_Z=13;
function tierForPop(pop){pop=+pop||0;for(var i=0;i<CITY_TIERS.length;i++){if(pop>=CITY_TIERS[i].minPop)return CITY_TIERS[i].tier;}return CITY_TIERS[CITY_TIERS.length-1].tier;}
function tierFromZ(tier){for(var i=0;i<CITY_TIERS.length;i++){if(CITY_TIERS[i].tier===tier)return CITY_TIERS[i].fromZ;}return 99;}
function schedule(){if(raf)return;raf=requestAnimationFrame(draw);}
function collect(b,z){
  var I=buildIdx(),out=[],sw=b.getWest(),se=b.getEast(),sn=b.getSouth(),nt=b.getNorth(),i,ix;
  var cap=(z<=4?2200:(z<=6?3000:(z<=8?3500:2600)));
  var wide=((se-sw)>40||(nt-sn)>25);
  /* لا نجمع إلا ما يمكن رسمه فعلًا في هذا المستوى: الطبقات العميقة تُستبعد قبل الجمع */
  var osmOK=(z>=OSM_FROM_Z),tv={};
  function drawable(k){var t=I.tier[k]|0;if(t===0)return osmOK;
    var v=tv[t];if(v===undefined)v=tv[t]=(z>=tierFromZ(t));return v;}
  if(z<5||wide){
    /* عرض واسع: نمرّ على الفهرس المرتّب بالأهمية ونتوقف عند السقف، بلا فرز */
    var lim=Math.min(I.order.length,z<5?2600:4200);
    for(i=0;i<lim&&out.length<cap;i++){ix=I.order[i];
      if(I.la[ix]<sn||I.la[ix]>nt)continue;
      if(I.lo[ix]<sw||I.lo[ix]>se)continue;
      if(!drawable(ix))continue;
      out.push(ix);}
  }else{
    var R=0.25,x0=Math.floor((sw+180)/R),x1=Math.floor((se+180)/R),y0=Math.floor((sn+90)/R),y1=Math.floor((nt+90)/R),x,y,cell;
    for(x=x0;x<=x1&&out.length<cap;x++)for(y=y0;y<=y1&&out.length<cap;y++){cell=I.grid[x*1000+y];if(!cell)continue;
      for(i=0;i<cell.length;i++){var q=cell[i];if(I.la[q]<sn||I.la[q]>nt||I.lo[q]<sw||I.lo[q]>se)continue;if(!drawable(q))continue;out.push(q);if(out.length>=cap)break;}}
    if(out.length>1&&out.length<=4200){
      var ctr=MAP.getCenter(),inMo=(ctr.lat>27&&ctr.lat<36.5&&ctr.lng>-13.5&&ctr.lng<-0.5);
      if(inMo){var wt=function(k){return I.rk[k]+(I.ma[k]?0.9:0);};out.sort(function(a,b2){return wt(b2)-wt(a);});}
      else{out.sort(function(a,b2){return I.rk[b2]-I.rk[a];});}
    }
  }
  return out;
}
function drawCore(){
  raf=0;
  if(!MAP||!ctx)return;
  var sz=MAP.getSize(),dpr=Math.min(window.devicePixelRatio||1,2);
  var cw=Math.round(sz.x*dpr),ch=Math.round(sz.y*dpr);
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;cv.style.width=sz.x+'px';cv.style.height=sz.y+'px';}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,sz.x,sz.y);
  var z=Math.round(MAP.getZoom()),I=buildIdx(),b=MAP.getBounds();
  var fl=FLOOR[Math.max(0,Math.min(19,z))];
  var occ=[],dnm=[];LM={};
  /* --- الدول: الحدود والأسماء (لا تُعاد أثناء السحب أو التكبير) --- */
  if(CT&&z<=7&&!busy)drawBorders(ctx,sz,z);
  if(CT&&z<=4&&!busy)drawCountries(ctx,sz,z,occ,dnm);
  /* --- المدن والبلدات --- */
  var cands=collect(b,z),dotFloor=(z<=8?fl+1.2:fl-1.3),labFloor=fl,nD=0,nL=0,nClash=0,nPass=0;
  var maxL=busy?14:(z<=6?24:(z<=8?38:(z<=10?70:130)));var nMa=0;
  var fp=z<=5?11:(z<=7?13:15);
  var big=(z<=7);
  ctx.font=cvF(fp);
  ctx.textBaseline='middle';ctx.lineJoin='round';ctx.textAlign='left';
  var dgrid={};
  /* --- المكان المختار: يُرسم دائمًا، قبل كل شيء، بإطار بارز --- */
  if(W.place){
    var sp=MAP.latLngToContainerPoint([W.place.lat,W.place.lon]);
    if(sp.x>-30&&sp.y>-30&&sp.x<sz.x+30&&sp.y<sz.y+30){
      var snm=labNm(W.place)||'المكان المختار',sfp=fp+2;
      ctx.font=cvF(sfp);
      var sw2=ctx.measureText(snm).width;if(/[\u0600-\u06FF]/.test(snm))sw2=sw2*1.08+4;
      /* النص يُرسم من المرساة إلى اليمين: نجرب يمين النقطة ثم يسارها، ونفضّل ما يدخل في الإطار ويقع على البر */
      var candBox=[];
      if(sp.x+22+sw2<=sz.x-8)candBox.push({ax:sp.x+22,x0:sp.x+22,x1:sp.x+22+sw2});
      if(sp.x-22-sw2>=8)candBox.push({ax:sp.x-22-sw2,x0:sp.x-22-sw2,x1:sp.x-22});
      if(!candBox.length)candBox.push({ax:Math.max(8,sz.x-8-sw2),x0:Math.max(8,sz.x-8-sw2),x1:Math.max(8,sz.x-8-sw2)+sw2});
      var pickBox=candBox.filter(function(b){return isLandM((b.x0+b.x1)/2,sp.y-sfp*0.2);})[0]||candBox[0];
      var ax=pickBox.ax,sx0=pickBox.x0,sx1=pickBox.x1;
      var sy0=sp.y-sfp-8,sy1=sy0+sfp+16;
      if(sy0<8){sy0=sp.y+12;sy1=sy0+sfp+16;}
      ctx.beginPath();ctx.arc(sp.x,sp.y,sfp*1.15,0,6.2832);ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,77,109,.85)';ctx.stroke();
      ctx.beginPath();ctx.arc(sp.x,sp.y,sfp*0.55,0,6.2832);ctx.fillStyle='#ff4d6d';ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle='#ffffff';ctx.stroke();
      try{ctx.direction=/[\u0600-\u06FF]/.test(snm)?'rtl':'ltr';}catch(e){}
      ctx.lineWidth=3.6;ctx.strokeStyle='rgba(0,0,0,.9)';ctx.strokeText(snm,ax,sy0+sfp*0.6+2);
      ctx.fillStyle='#ffd9e0';ctx.fillText(snm,ax,sy0+sfp*0.6+2);
      occ.push(sx0,sy0,sx1,sy1);
      ctx.font=cvF(fp);
      ctx.textBaseline='middle';ctx.textAlign='left';
    }
  }
  for(var i=0;i<cands.length;i++){
    if(busy&&nL>=maxL)break;
    var ix=cands[i],rk=I.rk[ix],tir=I.tier[ix]|0;
    if(tir===0){if(z<OSM_FROM_Z)continue;}else if(z<tierFromZ(tir))continue;
    if(W.place&&Math.abs(I.la[ix]-W.place.lat)<0.0015&&Math.abs(I.lo[ix]-W.place.lon)<0.0015)continue;
    var pt=MAP.latLngToContainerPoint([I.la[ix],I.lo[ix]]);
    if(pt.x<-24||pt.y<-24||pt.x>sz.x+24||pt.y>sz.y+24)continue;
    var gx=Math.floor(pt.x/8),gy=Math.floor(pt.y/8),near=false;
    for(var a=gx-1;a<=gx+1;a++)for(var bb=gy-1;bb<=gy+1;bb++){var cell2=dgrid[a*1000+bb];if(cell2)for(var c2=0;c2<cell2.length;c2+=2){if(Math.abs(cell2[c2]-pt.x)<7&&Math.abs(cell2[c2+1]-pt.y)<7){near=true;break;}}}
    var inLab=false;for(var o2=0;o2<occ.length;o2+=4){if(pt.x>occ[o2]&&pt.x<occ[o2+2]&&pt.y>occ[o2+1]&&pt.y<occ[o2+3]){inLab=true;break;}}
    if(nL<maxL){
      var t=isAR()?I.nm[ix]:(I.lb[ix]||I.nm[ix]);if(!t)continue;
      if(!I.ar[ix])continue;
      if(z<=9&&(I.tr[ix]|0)<2)continue;
      var startOff=0;
      if(inLab){if(!(big&&rk>=8))continue;startOff=4;}
      var w=ctx.measureText(t).width;if(/[\u0600-\u06FF]/.test(t))w=w*1.35+12;
      var padx=(z<=8?6:10),pady=(z<=8?4:8),placed=false;
      if(w+padx>sz.x-10)continue;
      var offs=[[pt.x+6,pt.y-fp*0.95],[pt.x-w-8,pt.y-fp*0.95],[pt.x-w/2,pt.y-fp-10],[pt.x-w/2,pt.y+8]];
      if(big&&rk>=8){var ds=[fp*2.0,fp*3.0,fp*4.3,fp*5.6];
        for(var di=0;di<ds.length;di++){var dd=ds[di];
          offs.push([pt.x+8+dd*0.3,pt.y-fp*0.95-dd]);
          offs.push([pt.x-w-8-dd*0.3,pt.y-fp*0.95-dd]);
          offs.push([pt.x-w/2,pt.y-fp-dd]);
          offs.push([pt.x-w/2,pt.y+dd*0.6]);
          offs.push([pt.x+8+dd,pt.y-fp*0.5]);
          offs.push([pt.x-w-8-dd,pt.y-fp*0.5]);}}
      for(var oi=startOff;oi<offs.length&&!placed;oi++){
        var lead=(oi>=4);
        var x0=offs[oi][0],y0=offs[oi][1],x1=x0+w+padx,y1=y0+fp+pady,clash=false;
        if(x0<6||y0<6||x1>sz.x-6||y1>sz.y-6)continue;
        for(var o=0;o<occ.length;o+=4){if(x0<occ[o+2]&&x1>occ[o]&&y0<occ[o+3]&&y1>occ[o+1]){clash=true;break;}}
        if(clash)continue;
        if(!isLandM(x0+(x1-x0)*0.22,(y0+y1)/2)||!isLandM((x0+x1)/2,(y0+y1)/2)||!isLandM(x0+(x1-x0)*0.78,(y0+y1)/2))continue;
        var dup=false;for(var q2=0;q2<dnm.length;q2+=3){if(dnm[q2]===t&&Math.abs(dnm[q2+1]-pt.x)<70&&Math.abs(dnm[q2+2]-pt.y)<70){dup=true;break;}}
        if(dup)continue;
        dnm.push(t,pt.x,pt.y);occ.push(x0,y0,x1,y1);
        (dgrid[gx*1000+gy]||(dgrid[gx*1000+gy]=[])).push(pt.x,pt.y);
        var R=rk>=8?(big?3.4:3.0):(rk>=6?2.6:1.9);
        ctx.beginPath();ctx.arc(pt.x,pt.y,R,0,6.2832);
        ctx.fillStyle=rk>=8?'#ff8a3d':(rk>=6?'#ffd166':'#ffe9b0');ctx.fill();
        ctx.lineWidth=rk>=8?1.4:1;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.stroke();nD++;
        if(lead){ctx.save();ctx.lineWidth=1;ctx.setLineDash([2,3]);ctx.strokeStyle='rgba(255,209,102,.55)';ctx.beginPath();ctx.moveTo(pt.x,pt.y);ctx.lineTo(Math.max(x0,Math.min(pt.x,x1)),Math.max(y0,Math.min(pt.y,y1)));ctx.stroke();ctx.restore();ctx.font=cvF(fp);ctx.textBaseline='middle';ctx.textAlign='left';}
        try{ctx.direction=/[\u0600-\u06FF]/.test(t)?'rtl':'ltr';}catch(e){}
        ctx.lineWidth=3.4;ctx.strokeStyle='rgba(0,0,0,.88)';
        ctx.strokeText(t,x0,y0+fp*0.55+1);
        ctx.fillStyle=rk>=8?'#ffffff':(rk>=7?'#fffbe8':'#eef3ff');
        ctx.fillText(t,x0,y0+fp*0.55+1);nL++;if(I.ma[ix])nMa++;placed=true;
      }
      if(!placed)nClash++;
    }
  }
  if(CT&&z===5&&!busy)drawCountries(ctx,sz,z,occ,dnm);
  W.stat={dots:nD,labels:nL,ma:nMa,cands:cands.length,z:z,boxes:occ.length/4};
  W.occ=occ;
}
function draw(){var __t=performance.now();drawCore();if(!W.firstDraw)W.firstDraw=Math.round(performance.now()-(W.t0||__t));W.perf=W.perf||{draws:0,ms:0};W.perf.draws++;W.perf.ms+=performance.now()-__t;}

var LM={};
function isLandM(px,py){
  var k=((px>>4)+5000)*20000+((py>>4)+5000);
  var v=LM[k];if(v!==undefined)return v;
  return (LM[k]=isLandPx(px,py));
}
function pipRing(r,x,y){var n=r.length/2,ins=false;for(var i=0,j=n-1;i<n;j=i++){var xi=r[i*2],yi=r[i*2+1],xj=r[j*2],yj=r[j*2+1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
function isLandPx(px,py){
  if(!CT)return true;
  var pb=MAP.getPixelBounds(),z=Math.round(MAP.getZoom()),scale=256*Math.pow(2,z),ox=pb.min.x,oy=pb.min.y;
  var nx=(px+ox)/scale,ny=(py+oy)/scale;
  for(var i=0;i<CT.length;i++){var rs=CT[i].r;
    for(var k=0;k<rs.length;k++){var r=rs[k];
      if(r.bb&&(nx<r.bb[0]||nx>r.bb[2]||ny<r.bb[1]||ny>r.bb[3]))continue;
      if(pipRing(r,nx,ny))return true;}}
  return false;
}
function drawBorders(ctx,sz,z){
  var pb=MAP.getPixelBounds(),scale=256*Math.pow(2,z),ox=pb.min.x,oy=pb.min.y;
  ctx.beginPath();
  for(var i=0;i<CT.length;i++){
    var rs=CT[i].r;
    for(var k=0;k<rs.length;k++){
      var r=rs[k];
      if(r.bb&&(r.bb[2]*scale-ox<-40||r.bb[0]*scale-ox>sz.x+40||r.bb[3]*scale-oy<-40||r.bb[1]*scale-oy>sz.y+40))continue;
      var mrg=CT[i].mrg;
      for(var j=0;j<r.length;j+=2){
        var px=r[j]*scale-ox,py=r[j+1]*scale-oy;
        if(j===0){ctx.moveTo(px,py);continue;}
        if(mrg&&INT){
          var kx=(Math.round(r[j-2]*1e5))+','+(Math.round(r[j-1]*1e5)),ky=(Math.round(r[j]*1e5))+','+(Math.round(r[j+1]*1e5));
          var kk=kx<ky?kx+'|'+ky:ky+'|'+kx;
          if(INT[kk]){ctx.moveTo(px,py);continue;}
        }
        ctx.lineTo(px,py);
      }
    }
  }
  ctx.lineJoin='round';
  ctx.lineWidth=z>=8?3.0:3.6;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.stroke();
  ctx.lineWidth=z>=8?1.4:1.8;ctx.strokeStyle='#ffd166';ctx.stroke();
}
function drawCountries(ctx,sz,z,occ,dnm){
  var fp=z<=3?11:12;
  ctx.font=cvF(fp);
  ctx.textAlign='center';ctx.textBaseline='middle';
  var drawn=0;
  for(var i=0;i<CT.length;i++){
    var c=CT[i];if(c.x==null||!c.n)continue;
    var pt=MAP.latLngToContainerPoint([c.y,c.x]);
    if(pt.x<-30||pt.y<-20||pt.x>sz.x+30||pt.y>sz.y+20)continue;
    var t=isAR()?c.n:(cnLat(c.n)||c.n),w=ctx.measureText(t).width*1.35+12;
    if(w>sz.x-8)continue;
    var cx2=Math.max(w/2+2,Math.min(sz.x-w/2-2,pt.x));
    var cy2=Math.max(fp*0.9+2,Math.min(sz.y-fp*0.9-2,pt.y));
    var x0=cx2-w/2,y0=cy2-fp*0.9,x1=cx2+w/2,y1=cy2+fp*0.9,clash=false;
    for(var o=0;o<occ.length;o+=4){if(x0<occ[o+2]&&x1>occ[o]&&y0<occ[o+3]&&y1>occ[o+1]){clash=true;break;}}
    if(clash){var mv=false;
      for(var st=1;st<=4&&!mv;st++){for(var sg=-1;sg<=1&&!mv;sg+=2){
        var cyT=cy2+sg*st*(fp+6);
        if(cyT<fp*0.9+2||cyT>sz.y-fp*0.9-2)continue;
        var Y0=cyT-fp*0.9,Y1=cyT+fp*0.9,cl2=false;
        for(var o5=0;o5<occ.length;o5+=4){if(x0<occ[o5+2]&&x1>occ[o5]&&Y0<occ[o5+3]&&Y1>occ[o5+1]){cl2=true;break;}}
        if(!cl2){cy2=cyT;y0=Y0;y1=Y1;mv=true;}}}
      if(clash&&!(c.n==='إيطاليا'||c.n==='مصر'||c.n==='فلسطين'))continue;
    }
    occ.push(x0,y0,x1,y1);dnm.push(t,pt.x,pt.y);
    ctx.lineWidth=3.6;ctx.strokeStyle='rgba(0,0,0,.9)';
    ctx.strokeText(t,cx2,cy2);
    ctx.fillStyle='#ffd166';
    ctx.fillText(t,cx2,cy2);drawn++;
  }
  /* محاولة ثانية بالأصغر للدول التي لم تجد مكانًا */
  var small=Math.max(9,Math.round(fp*0.82));
  ctx.font='700 '+small+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  for(var i2=0;i2<CT.length;i2++){
    var c2=CT[i2];if(c2.x==null||!c2.n)continue;if(c2.n==='فلسطين'&&drawn>0&&dnm.indexOf(c2.n)>-1)continue;
    var pt2=MAP.latLngToContainerPoint([c2.y,c2.x]);
    if(pt2.x<-30||pt2.y<-20||pt2.x>sz.x+30||pt2.y>sz.y+20)continue;
    var t2=isAR()?c2.n:(cnLat(c2.n)||c2.n),w2=ctx.measureText(t2).width*1.35+12;if(w2>sz.x-8)continue;
    var cx3=Math.max(w2/2+2,Math.min(sz.x-w2/2-2,pt2.x)),cy3=Math.max(small*0.9+2,Math.min(sz.y-small*0.9-2,pt2.y));
    var X0=cx3-w2/2,Y0=cy3-small*0.9,X1=cx3+w2/2,Y1=cy3+small*0.9,cl=false;
    for(var o3=0;o3<occ.length;o3+=4){if(X0<occ[o3+2]&&X1>occ[o3]&&Y0<occ[o3+3]&&Y1>occ[o3+1]){cl=true;break;}}
    if(cl)continue;
    if(dnm.indexOf(t2)>-1&&Math.abs(dnm[dnm.indexOf(t2)+1]-cx3)<40&&Math.abs(dnm[dnm.indexOf(t2)+2]-cy3)<40)continue;
    occ.push(X0,Y0,X1,Y1);dnm.push(t2,cx3,cy3);
    ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.9)';ctx.strokeText(t2,cx3,cy3);
    ctx.fillStyle='#ffd166';ctx.fillText(t2,cx3,cy3);drawn++;
  }
  ctx.textAlign='left';
}
function srcNote(){
  var e=$('wingSrc');if(!e)return;
  var n=0;try{n=buildIdx().n;}catch(e){}
  e.innerHTML=esc2((pi<0||!tl)?'الخريطة: الصورة المدمجة (بلا إنترنت) · الأسماء: بيانات التطبيق'
    :'الخريطة: '+(tlKind==='dark'?'CARTO (داكن)':PROV[pi].n)+(tlKind==='imagery'?' (صور جوية)':(tlKind==='gray'?' (خلفية فاتحة)':(tlKind==='dark'?'':' (شوارع)')))+' · '+n.toLocaleString('en')+' اسمًا · '+(CT?CT.length+' دولة':'الدول تُحمّل'));
}
function offSrc(){var a=window.EARTH&&window.EARTH.day;if(a)return a;var b=window.EARTH_LO&&window.EARTH_LO.day;return b||'';}
function offPut(src){try{if(offImg){MAP.removeLayer(offImg);offImg=null;}
  offImg=LF().imageOverlay(src,[[-85,-180],[85,180]],{pane:'wOffline',opacity:1,attribution:'NASA Blue Marble',interactive:false}).addTo(MAP);}catch(e){}}
function addOffImg(){
  if(offImg)return;
  var src=offSrc();if(!src)return;
  offPut(src);
  if(!window.EARTH&&!addOffImg.q){addOffImg.q=1;
    var sc=document.createElement('script');sc.src='hijri/earth.js';sc.async=true;
    sc.onload=function(){if(window.EARTH&&window.EARTH.day&&MAP)offPut(window.EARTH.day);};
    sc.onerror=function(){};
    try{document.head.appendChild(sc);}catch(e){}}
}

function chk(){
  if(W.chkTok)clearTimeout(W.chkTok);
  W.chkTok=setTimeout(function(){
    if(terr>=6&&tload*2<terr){
      if(pi+1<PROV.length){var nxt=PROV[pi+1].n,cur=PROV[pi].n;setProv(pi+1,'تعذّر تحميل خرائط '+cur+'. الخريطة الآن على '+nxt+'.');}
      else{if(tl){try{MAP.removeLayer(tl);}catch(e){}tl=null;}pi=-1;addOffImg();srcNote();
        msg('تعذّر تحميل خرائط الشوارع (لا اتصال؟). الخريطة تعمل بالصورة المدمجة، والمواقيت تُحسب عاديًا.');}
    }
  },1600);
}
function buildLayer(){
  if(!MAP||pi<0)return;
  var P=PROV[pi],kind=(P.imagery?'imagery':'street');
  if(tl&&tlKind===kind)return;
  if(tl){try{MAP.removeLayer(tl);}catch(e){}tl=null;}
  tlKind=kind;
  tl=LF().tileLayer(kind==='imagery'?P.imagery:(kind==='gray'?P.gray:(kind==='dark'?P.dark:P.street)),{maxZoom:19,subdomains:(kind==='dark'?'abcd':''),maxNativeZoom:(kind==='imagery'?17:(kind==='gray'?16:(P.max||19))),
    attribution:(kind==='imagery'?'© Esri، Maxar':(kind==='dark'?'© OpenStreetMap contributors © CARTO':P.attr)),updateWhenIdle:true,updateWhenZooming:false,keepBuffer:1,detectRetina:false});
  tl.on('tileerror',function(){terr++;chk();});
  tl.on('tileload',function(){tload++;});
  tl.addTo(MAP);srcNote();
  /* لا مرشِّح GPU على طبقة الصور: كان يبطئ السحب والتكبير على الهاتف */
}
function setProv(i,note){
  if(tl){try{MAP.removeLayer(tl);}catch(e){}tl=null;}
  tlKind='';pi=i;terr=0;tload=0;
  buildLayer();srcNote();
  if(note)msg(note);
}
function markSel(){
  if(!MAP||!W.place)return;
  if(selMark){try{MAP.removeLayer(selMark);}catch(e){}selMark=null;}
  var p=W.place;
  selMark=LF().circleMarker([p.lat,p.lon],{radius:7,color:'#ffffff',weight:2.5,fillColor:'#ff4d6d',fillOpacity:1}).addTo(MAP);
  selMark.bindTooltip(nf2(p.lat,3)+' , '+nf2(p.lon,3),{permanent:true,direction:'top',offset:[0,-8],className:'wsel'});
}
function updateNear(){
  var e=$('wingNear');if(!e||!MAP)return;
  var c=MAP.getCenter(),z=Math.round(MAP.getZoom());
  if(z>=11&&!PLST)loadPL();
  var n=nearestPlace(c.lat,c.lng);
  var s='مستوى التكبير '+z+(z>=13?' (مستوى القرية)':'')+(n?' · وسط الخريطة: قرب '+esc2(n.nm)+' ('+nf2(n.km,n.km<10?1:0)+' كم)':'');
  e.innerHTML=s;
}
function initMap(){
  var el=$('wingMap');if(!el)return false;
  if(MAP){MAP.invalidateSize();schedule();return true;}
  var LL=LF();if(!LL||typeof LL.map!=='function'){W.err='مكتبة الخريطة غير محمّلة.';return false;}
  try{
    var __m0=performance.now();
    MAP=LL.map(el,{zoomControl:false,attributionControl:true,minZoom:2,maxZoom:19,worldCopyJump:true,fadeAnimation:false,markerZoomAnimation:false,tap:true});
    MAP.createPane('wOffline');MAP.getPane('wOffline').style.zIndex=150;
    cv=document.createElement('canvas');
    cv.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:450';
    el.appendChild(cv);ctx=cv.getContext('2d');
    MAP.on('move zoom viewreset resize',schedule);
    MAP.on('movestart zoomstart',function(){busy=1;schedule();});
    MAP.on('moveend zoomend',function(){busy=0;schedule();updateNear();buildLayer();});
    MAP.on('click',function(e){pickAt(e.latlng.lat,e.latlng.lng);});
    W.t.mapMake=Math.round(performance.now()-__m0);
    var __m1=performance.now();
    var st=W.place?[W.place.lat,W.place.lon]:[33.6,-7.6];
    MAP.setView(st,W.place&&W.place.kind==='city'?9:6);
    W.t.setView=Math.round(performance.now()-__m1);
    var __m2=performance.now();
    setProv(0);
    W.t.prov=Math.round(performance.now()-__m2);
    schedule();updateNear();
    window.addEventListener('online',function(){if(pi<0&&MAP){setProv(0,'عاد الاتصال: أُعيدت خرائط الشوارع.');}});
  }catch(e){W.err='خطأ في الخريطة: '+(e&&e.message?e.message:e);return false;}
  return true;
}
function mapZoom(d){if(!MAP)return;MAP.setZoom(MAP.getZoom()+d);}
function mapToSel(){if(!MAP||!W.place)return;MAP.setView([W.place.lat,W.place.lon],Math.max(MAP.getZoom(),14));}
function mapReset(){if(!MAP)return;MAP.setView([W.place?W.place.lat:20,W.place?W.place.lon:0],2);}
function msg(t){var e=$('wingMsg');if(!e)return;if(!t){e.style.display='none';e.innerHTML='';return;}e.style.display='block';e.innerHTML=t;}

/* ---------- بيانات الأماكن المغربية ---------- */
function loadPL(){
  if(PLST)return;PLST=1;
  try{
    fetch('hijri/places_ma.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
      PL=j;OVR=j.ovr||{};PLST=2;
      if(IDX){IDX.pTot=j.p?j.p.length:0;startMerge();}else{IDX=null;}
      schedule();srcNote();
      try{var qq=$('wingQ');if(qq&&qq.value)renderRes(qq.value);}catch(e){}
      if(W.place&&W.place.kind==='city'&&OVR[W.place.cc+'|'+W.place.idx]){W.place.name=OVR[W.place.cc+'|'+W.place.idx];refreshPlace();refreshDay();}
      if(W.place&&W.place.kind==='point'&&W.place.sub==='لا مكان مسمّى قريب في البيانات'){pickAt(W.place.lat,W.place.lon);}
    }).catch(function(){PLST=3;});
  }catch(e){PLST=3;}
}
function start(){
  var ok=initMap();
  if(!ok)msg('تعذّر فتح الخريطة'+(W.err?' ('+esc2(W.err)+')':'')+'. البحث عن المكان ومواقيت اليوم وجدول الشهر الهجري تعمل كلها بدون خريطة.');
  /* البيانات الثقيلة لا تُحمَّل إلا بعد ظهور الخريطة، وعلى مراحل */
  setTimeout(function(){if(!CTST)loadCT();},120);
  setTimeout(function(){if(!PLST)loadPL();},1400);
}
try{var __ls=document.getElementById('falakLang');if(__ls&&!__ls.__wingHook){__ls.__wingHook=1;__ls.addEventListener('change',function(){setTimeout(function(){if(MAP){try{schedule();}catch(e){}}},80);});}}catch(e){}
window.wingOpen=function(){
  var __t0=performance.now();W.t=W.t||{};if(!W.t0)W.t0=__t0;
  syncDB();
  if(!DB){W.tries=(W.tries||0)+1;if(W.tries<15){setTimeout(window.wingOpen,300);return;}msg('تعذّر تحميل بيانات المدن. أعد فتح التطبيق.');return;}
  if(!W.started){
    W.started=1;
    try{var m=localStorage.getItem('wingM');if(m&&PM&&PM[m])W.mkey=m;
      var a=localStorage.getItem('wingA');if(a)W.asr=+a===2?2:1;}catch(e){}
    if(!W.mkey){var C0=API.getCity?API.getCity():null;W.mkey=pmDefault((C0&&C0.cc)||'MA');}
    build();W.t.build=Math.round(performance.now()-__t0);
    var p=fromCity();
    if(!p&&DB&&DB.ctry['MA']&&DB.ctry['MA'][1][0]){var c=DB.ctry['MA'][1][0];p={kind:'city',cc:'MA',idx:0,name:c[1]||c[0],lat:c[2],lon:c[3],tz:DB.tz[c[4]]};}
    setPlace(p);W.t.place=Math.round(performance.now()-__t0);
  }else{refreshPlace();refreshDay();refreshMonth();}
  start();W.t.total=Math.round(performance.now()-__t0);W.t.mapAt=Math.round(performance.now()-(W.t0||__t0));
};
W.refreshMonth=refreshMonth;W.refreshDay=refreshDay;W.refreshPlace=refreshPlace;
W.dbg={base:function(b){W.dark=(b==='dark');if(tl){try{MAP.removeLayer(tl);}catch(e){}tl=null;tlKind='';}buildLayer();},draw:draw,pick:pickAt,near:nearestPlace,prov:function(){return pi;},stat:function(){return W.stat;},idx:function(){return buildIdx();},setz:function(z){if(MAP)MAP.setZoom(z);},map:function(){return MAP;}};
})();
