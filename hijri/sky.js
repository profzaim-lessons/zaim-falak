/* السماء الليلة — Tonight's Sky.
   Planet positions: Paul Schlyter's low-precision elements (accuracy ~arcmin, fine for naked-eye visibility).
   Bright stars + constellations: compact built-in catalogs. Sky map: alt-az projection, French labels on the map,
   Arabic info panel on tap. Offline: everything computed locally. Needs window.HJ (hijri.js). */
(function(){var G=typeof window!=='undefined'?window:globalThis;
var D2R=Math.PI/180,R2D=180/Math.PI,AU_KM=149597870.7;
function nrm(x,m){x%=m;return x<0?x+m:x;}
function nf(x,d){return (x===null||x===undefined||isNaN(x))?'—':(+x).toFixed(d===undefined?1:d);}
var GMS=['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
var EPOCH_EPS=23.4393*D2R;

/* ---------- planets (Schlyter) ---------- */
function mkPl(ar,fr,sym,N,i,w,a,e,M,type,info,magA,magB,magC,magD){return {ar:ar,fr:fr,sym:sym,N:N,i:i,w:w,a:a,e:e,M:M,type:type,info:info,mA:magA,mB:magB,mC:magC,mD:magD};}
var PLANETS=[
 mkPl('عطارد','Mercure','☿',[48.3313,3.24587e-5],[7.0047,5.00e-8],[29.1241,1.01444e-5],0.387098,[0.205635,5.59e-10],[168.6562,4.0923344368],'كوكب صخري','أصغر الكواكب وأقربها إلى الشمس. لا يُرى إلا قريبًا من الأفق بعد الغروب أو قبل الفجر بقليل.',-0.36,0.027,1.3e-6,0),
 mkPl('الزهرة','Vénus','♀',[76.6799,2.46590e-5],[3.3946,2.75e-8],[54.8910,1.38374e-5],0.723330,[0.006773,-1.302e-9],[48.0052,1.6021302244],'كوكب صخري','ألمع كواكب السماء، يُلقّب بنجم المساء أو نجم الصبح. يغطيه غلاف كثيف من الغيوم العاكسة.',-4.34,0.013,4.2e-7,0),
 mkPl('المريخ','Mars','♂',[49.5574,2.11081e-5],[1.8497,-1.78e-8],[286.5016,2.92961e-5],1.523688,[0.093405,2.516e-9],[18.6021,0.5240207766],'كوكب صخري','الكوكب الأحمر؛ لونه من أكسيد الحديد على سطحه، وفيه أعلى بركان معروف في المجموعة الشمسية.',-1.51,0.016,0,0),
 mkPl('المشتري','Jupiter','♃',[100.4542,2.76854e-5],[1.3030,-1.557e-7],[273.8777,1.64505e-5],5.20256,[0.048498,4.469e-9],[19.8950,0.0830853001],'عملاق غازي','أكبر كواكب المجموعة الشمسية؛ كتلته تفوق كل الكواكب الأخرى مجتمعة. بالمنظار الصغير تظهر أقماره الأربعة الكبرى (أقمار غاليليو).',-9.25,0.014,0,0),
 mkPl('زحل','Saturne','♄',[113.6634,2.38980e-5],[2.4886,-1.081e-7],[339.3939,2.97661e-5],9.55475,[0.055546,-9.499e-9],[316.9670,0.0334442282],'عملاق غازي','صاحب الحلقات الشهيرة المصنوعة من جليد وصخور، وهو أقل الكواكب كثافة.',-9.0,0.044,0,0)];
var EARTH={N:[0,0],i:[0,0],w:[282.9404,4.70935e-5],a:1,e:[0.016709,-1.151e-9],M:[356.0470,0.9856002585]};
function dayNum(ms){var D=new Date(ms),y=D.getUTCFullYear(),m=D.getUTCMonth()+1,dd=D.getUTCDate();
 return 367*y-Math.floor(7*(y+Math.floor((m+9)/12))/4)+Math.floor(275*m/9)+dd-730530+(ms%DUTC)/DUTC;}
var DUTC=864e5;
function helio(p,d){var N=(p.N[0]+p.N[1]*d)*D2R,ic=(p.i[0]+p.i[1]*d)*D2R,w=nrm(p.w[0]+p.w[1]*d,360),a=p.a,e=p.e[0]+p.e[1]*d,M=nrm(p.M[0]+p.M[1]*d,360)*D2R;
 var E=M;for(var k=0;k<9;k++)E=M+e*Math.sin(E);
 var xv=a*(Math.cos(E)-e),yv=a*Math.sqrt(1-e*e)*Math.sin(E);
 var v=Math.atan2(yv,xv),r=Math.sqrt(xv*xv+yv*yv),u=(v*R2D+w)*D2R;
 return [r*(Math.cos(N)*Math.cos(u)-Math.sin(N)*Math.sin(u)*Math.cos(ic)),
         r*(Math.sin(N)*Math.cos(u)+Math.cos(N)*Math.sin(u)*Math.cos(ic)),
         r*Math.sin(u)*Math.sin(ic),r];}
function planetPos(p,ms){var d=dayNum(ms),h=helio(p,d),e=helio(EARTH,d);
 /* Schlyter's Earth elements give the Sun's GEOCENTRIC vector: add, not subtract */
 var x=h[0]+e[0],y=h[1]+e[1],z=h[2]+e[2],R=Math.sqrt(x*x+y*y+z*z);
 var lon=Math.atan2(y,x),lat=Math.atan2(z,Math.sqrt(x*x+y*y));
 var xe=Math.cos(lat)*Math.cos(lon),ye=Math.cos(lat)*Math.sin(lon),ze=Math.sin(lat);
 var xeq=xe,yeq=ye*Math.cos(EPOCH_EPS)-ze*Math.sin(EPOCH_EPS),zeq=ye*Math.sin(EPOCH_EPS)+ze*Math.cos(EPOCH_EPS);
 var ra=nrm(Math.atan2(yeq,xeq)*R2D,360),dec=Math.asin(zeq)*R2D;
 var r=h[3],re=e[3];
 var cosF=(r*r+R*R-re*re)/(2*r*R);cosF=Math.max(-1,Math.min(1,cosF));
 var F=Math.acos(cosF)*R2D;
 var cosE=(R*R+re*re-r*r)/(2*R*re);cosE=Math.max(-1,Math.min(1,cosE));
 var elong=Math.acos(cosE)*R2D;
 var mag=p.mA+5*Math.log10(r*R)+p.mB*F+p.mC*F*F*F;
 return {ra:ra,dec:dec,R:R,mag:mag,elong:elong,phase:F,r:r};}

/* ---------- bright stars: [ar, fr, ra(h), dec(°), mag, dist(ly), type] ---------- */
var STARS=[
['الشعرى اليمانية','Sirius',6.7522,-16.716,-1.44,8.6,'قزم أبيض — ألمع نجوم السماء'],
['سهيل','Canopus',6.3992,-52.696,-0.62,310,'عملاق أصفر أبيض — ثاني ألمع النجوم'],
['السماك الرامح','Arcturus',14.2612,19.182,-0.05,37,'عملاق برتقالي — ألمع نجوم الشمال'],
['النسر الواقع','Vega',18.6156,38.784,0.03,25,'نجم أبيض — كان نجم الشمال قبل 12 ألف سنة'],
['العيوق','Capella',5.2782,45.998,0.08,43,'نظام نجوم صفراء رباعي'],
['رجل الجبار','Rigel',5.2423,-8.202,0.18,860,'عملاق أعظم أزرق أبيض'],
['الشعرى الشامية','Procyon',7.6550,5.225,0.40,11.5,'قزم أصفر أبيض'],
['منكب الجوزاء','Bételgeuse',5.9195,7.407,0.45,550,'عملاق أعظم أحمر قرب نهاية عمره'],
['آخر النهر','Achernar',1.6286,-57.237,0.45,139,'نجم أزرق أبيض سريع الدوران'],
['حضار','Hadar',14.0637,-60.373,0.61,390,'نجم ثنائي أزرق'],
['النسر الطائر','Altair',19.8464,8.868,0.76,16.7,'نجم أبيض سريع الدوران'],
['أكركس','Acrux',12.4433,-63.099,0.77,320,'ألمع نجوم الصليب الجنوبي'],
['الألدباران','Aldébaran',4.5987,16.509,0.87,65,'عملاق برتقالي — عين الثور'],
['قلب العقرب','Antarès',16.4901,-26.432,1.06,550,'عملاق أعظم أحمر'],
['السماك الأعزل','Spica',13.4199,-11.161,0.98,250,'نجم ثنائي أزرق'],
['رأس التوأم المؤخر','Pollux',7.7553,28.026,1.14,34,'عملاق برتقالي له كوكب'],
['فم الحوت','Fomalhaut',22.9608,-29.622,1.16,25,'نجم أبيض محاط بقرص غبار'],
['ذنب الدجاجة','Deneb',20.6905,45.280,1.25,2600,'عملاق أعظم أبيض — من أبعد النجوم اللامعة'],
['ميموزا','Mimosa',12.7953,-59.689,1.25,280,'ثاني نجوم الصليب الجنوبي'],
['الطرف','Régulus',10.1395,11.967,1.36,79,'نجم أبيض سريع الدوران'],
['الظعانة','Adhara',6.9771,-28.972,1.50,430,'ثنائي أزرق في الكلب الأكبر'],
['الشولة','Shaula',17.5601,-37.104,1.62,570,'إبرة ذيل العقرب'],
['رأس التوأم المقدم','Castor',7.5766,31.888,1.58,52,'نظام سداسي النجوم'],
['جاكروكس','Gacrux',12.5194,-57.113,1.64,88,'عملاق أحمر في الصليب الجنوبي'],
['بيلاتريكس','Bellatrix',5.4183,6.350,1.64,250,'نجم أزرق في الجبار'],
['النطح','Elnath',5.4382,28.608,1.65,134,'قرن الثور الشمالي'],
['ميابلاسيدوس','Miaplacidus',9.2200,-69.717,1.67,113,'نجم أبيض في القاعدة'],
['النظام','Alnilam',5.6036,-1.202,1.69,2000,'نجم وسط حزام الجبار'],
['النائر','Alnair',22.1372,-46.961,1.74,101,'ألمع نجم الكركي'],
['الساق','Alnitak',5.6793,-1.943,1.77,800,'شرقي حزام الجبار'],
['أليوت','Alioth',12.9004,55.960,1.76,83,'في ذيل الدب الأكبر'],
['الدبة','Dubhe',11.0621,61.751,1.81,123,'أحد نجمي المؤشر نحو نجم الشمال'],
['ميرفاك','Mirfak',3.4054,49.861,1.79,510,'ألمع نجوم حامل رأس الغول'],
['الوزن','Wezen',7.1399,-26.393,1.83,1800,'عملاق أصفر في الكلب الأكبر'],
['سرجاس','Sargas',17.6219,-42.998,1.86,270,'في ذيل العقرب'],
['سهم القوس','Kaus Australis',18.4029,-34.385,1.85,145,'سهم القوس الجنوبي'],
['أفيور','Avior',8.3752,-59.510,1.86,610,'في كوكبة القاعدة'],
['القائد','Alkaïd',13.7923,49.313,1.85,104,'طرف ذيل الدب الأكبر'],
['منكلمان','Menkalinan',5.9921,44.947,1.90,81,'ثنائي في ممسك الأعنة'],
['أتريا','Atria',16.8111,-69.028,1.91,415,'في المثلث الجنوبي'],
['الهناء','Alhena',6.6285,16.399,1.93,109,'قدم التوأم'],
['الطاووس','Peacock',20.4275,-56.735,1.94,179,'ألمع نجم الطاووس'],
['السفينة','Alséphina',8.7452,-54.709,1.96,80,'في كوكبة الشراع'],
['مرزم','Mirzam',6.3783,-17.956,1.98,500,'في الكلب الأكبر'],
['قلب الأسد','Alphard',9.4597,-8.659,1.99,177,'وحيد الحية — عملاق برتقالي'],
['الجدي (نجم الشمال)','Polaris',2.5303,89.264,1.98,433,'نجم الشمال الحالي'],
['همال','Hamal',2.1195,23.462,2.00,66,'ألمع نجم الحمل'],
['الغول','Algol',3.1361,40.956,2.09,93,'الثنائي المقترن الشهير'],
['ذنب القيتوس','Diphda',0.7265,-17.987,2.04,96,'في كوكبة الحوت'],
['مئزر','Mizar',13.3988,54.925,2.23,78,'ثنائي بصري شهير مع الرفيق'],
['المراق','Almach',2.0650,42.330,2.10,350,'في كوكبة الحورية'],
['كاف','Caph',0.1530,59.150,2.28,54,'في ذات الكرسي'],
['رأس الحاوي','Rasalhague',17.5822,12.560,2.08,47,'ألمع نجم الحواء'],
['فم الفرس','Alphératz',0.1398,29.091,2.07,97,'زاوية مربع بيغاسوس'],
['سيف','Saïph',5.7959,-9.670,2.09,720,'ركبة الجبار الجنوبية'],
['كوكب','Kochab',14.8451,74.156,2.07,131,'حارس القطب في الدب الأصغر'],
['ذنب الأسد','Denebola',11.8177,14.572,2.11,36,'ذيل الأسد']];

/* ---------- constellations: [ar, fr, ra(h) center, dec(°) center, info] ---------- */
var CONS=[
['الجبار (الجوزاء)','Orion',5.6,2,'أشهر كوكبات السماء؛ فيها حزام الجبار وسيفه'],
['الثور','Taureau',4.6,17,'فيها الثريا ونجم الألدباران'],
['التوأمان','Gémeaux',7.1,22,'نجماها الشهيران المقدم والمؤخر'],
['الكلب الأكبر','Grand Chien',6.8,-22,'بيت الشعرى اليمانية، ألمع نجوم السماء'],
['الكلب الأصغر','Petit Chien',7.7,6,'فيها الشعرى الشامية'],
['الحمل','Bélier',2.6,15,'كوكبة صغيرة ألمع نجومها همال'],
['السرطان','Cancer',8.6,15,'فيها حضيض النحل، أشهر التجمعات المفتوحة'],
['الأسد','Lion',10.7,15,'شكلها يشبه منجلًا، وذيلها نجم Denebola'],
['السنبلة (العذراء)','Vierge',13.4,-2,'أكبر كوكبات دائرة البروج'],
['الميزان','Balance',15.2,-10,'كوكبة من دائرة البروج'],
['العقرب','Scorpion',16.9,-30,'فيها قلب العقرب الأحمر وذيل ملتوٍ'],
['القوس','Sagittaire',19.1,-28,'باتجاه مركز مجرتنا درب التبانة'],
['الجدي','Capricorne',21.0,-20,'كوكبة من دائرة البروج'],
['الدلو','Verseau',22.3,-12,'كوكبة واسعة من دائرة البروج'],
['الحوت','Poissons',0.8,10,'كوكبة من دائرة البروج'],
['الدب الأكبر','Grande Ourse',11.3,55,'فيها المغزل الشهير ونجما المؤشر'],
['الدب الأصغر','Petite Ourse',15.5,75,'في طرفها نجم الشمال'],
['ذات الكرسي','Cassiopée',0.9,62,'شكلها حرف W قرب الشمال'],
['سيفين','Céphée',2.5,68,'قرب الشمال، أصل قياس المسافات النجمية'],
['التنين','Dragon',14.5,65,'يلتف بين الدبين'],
['الأرنب','Lièvre',5.5,-20,'تحت أقدام الجبار'],
['الحية','Hydre',10.0,-20,'أطول كوكبات السماء'],
['الدجاجة','Cygne',20.6,44,'الصليب الشمالي، فيها Deneb'],
['القيثارة','Lyre',18.8,36,'فيها النسر الواقع Vega'],
['العقاب','Aigle',19.7,5,'فيها النسر الطائر Altair'],
['الجاثي','Hercule',17.4,30,'فيها أشهر التجمعات الكروية M13'],
['حامل رأس الغول','Persée',3.3,45,'فيها الغول المتغير'],
['الحورية','Andromède',0.9,38,'فيها مجرة أندروميدا M31'],
['الفرس الأعظم','Pégase',22.7,20,'مربع بيغاسوس الشهير'],
['الحواء','Ophiuchus',17.2,-5,'حامل الحية، كوكبة كبيرة'],
['التاج الشمالي','Couronne boréale',15.6,32,'قوس صغير لامع'],
['الراعي','Bouvier',14.7,30,'فيها السماك الرامح Arcturus'],
['ممسك الأعنة','Cocher',6.0,42,'فيها العيوق Capella'],
['الصليب الجنوبي','Croix du Sud',12.4,-60,'أصغر الكوكبات وأشهرها في الجنوب'],
['القاعدة','Carène',8.8,-62,'فيها سهيل، ثاني ألمع النجوم'],
['الشراع','Voiles',9.5,-48,'جزء من سفينة آرغو القديمة'],
['قنطورس','Centaure',13.1,-47,'فيها أقرب نجوم السماء إلينا (قنطورس القريب)'],
['الطاووس','Paon',19.6,-65,'كوكبة جنوبية'],
['الكركي','Grue',22.4,-46,'كوكبة جنوبية قرب فم الحوت'],
['الحوت الجنوبي','Poisson austral',22.2,-31,'فيها فم الحوت Fomalhaut']];

/* constellation stick figures: [name fr, pts[[raH,dec]...], lines[[i,j]...]] */
var FIGS=[
['Orion',[[5.9195,7.41],[5.4183,6.35],[5.6793,-1.94],[5.6036,-1.20],[5.5334,-0.30],[5.2423,-8.20],[5.7959,-9.67]],[[0,1],[0,2],[1,4],[2,3],[3,4],[2,6],[4,5]]],
['Cassiopée',[[0.1530,59.15],[0.6751,56.54],[0.9451,60.72],[1.4303,60.24],[1.9067,63.67]],[[0,1],[1,2],[2,3],[3,4]]],
['Grande Ourse',[[11.0621,61.75],[11.0307,56.38],[11.8972,53.69],[12.2571,57.03],[12.9004,55.96],[13.3988,54.93],[13.7923,49.31]],[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]],
['Lion',[[10.1395,11.97],[10.3329,19.84],[11.2351,20.52],[11.8177,14.57],[11.2377,15.43]],[[0,1],[1,2],[2,3],[3,4],[4,0]]],
['Scorpion',[[16.0910,-19.81],[16.0050,-22.62],[15.9809,-26.11],[16.3527,-25.59],[16.4901,-26.43],[16.5980,-28.22],[16.8360,-34.29],[16.9090,-42.36],[17.2022,-43.24],[17.6219,-43.00],[17.5601,-37.10]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]]],
['Cygne',[[20.6905,45.28],[20.3705,40.26],[19.7495,45.13],[20.7702,33.97],[19.5120,27.96]],[[0,1],[1,4],[2,1],[1,3]]],
['Gémeaux',[[7.5766,31.89],[7.7553,28.03],[6.7321,25.13],[7.3354,21.98],[6.6285,16.40],[6.3827,22.51]],[[0,1],[0,2],[1,3],[3,4],[2,5]]],
['Grand Chien',[[6.7522,-16.72],[6.3783,-17.96],[6.9771,-28.97],[7.1399,-26.39],[7.4016,-29.30]],[[0,1],[0,3],[3,2],[3,4]]],
['Taureau',[[4.5987,16.51],[4.3298,15.63],[4.3826,17.54],[4.4773,19.18],[5.6274,21.14],[5.4382,28.61],[3.7900,24.11]],[[1,2],[2,3],[0,1],[0,5],[2,4]]],
['Croix du Sud',[[12.4433,-63.10],[12.7953,-59.69],[12.5194,-57.11],[12.2524,-58.75]],[[0,2],[1,3]]]];

/* ---------- math helpers ---------- */
var HJ=G.HJ;
function altAz(gst,ra,dec,lat,lon){var H=(gst+lon-ra)*D2R;
 return Math.asin(Math.sin(lat*D2R)*Math.sin(dec*D2R)+Math.cos(lat*D2R)*Math.cos(dec*D2R)*Math.cos(H))*R2D;}
function azim(gst,ra,dec,lat,lon){var H=(gst+lon-ra)*D2R;
 return nrm(Math.atan2(-Math.sin(H),Math.tan(dec*D2R)*Math.cos(lat*D2R)-Math.sin(lat*D2R)*Math.cos(H))*R2D,360);}
function azName(az){var d=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];return d[Math.round(nrm(az,360)/45)%8];}
function fmtT(ms,tzid){try{var f=new Intl.DateTimeFormat('en-GB',{timeZone:tzid,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});return f.format(new Date(ms));}catch(e){var d=new Date(ms);return ('0'+d.getUTCHours()).slice(-2)+':'+('0'+d.getUTCMinutes()).slice(-2);}}
function fmtDur(min){var h=Math.floor(min/60),m=Math.round(min%60);if(m===60){h++;m=0;}return h+' س '+m+' د';}

/* find sun-altitude crossings in [t0,t1] at thresholds, step 4 min, bisect to ~30 s */
function sunCross(t0,t1,lat,lon){
 var out=[],step=4*60000,prev=HJ.sunAlt(t0/864e5+2440587.5,lat,lon).alt,pt=t0;
 for(var t=t0+step;t<=t1;t+=step){var a=HJ.sunAlt(t/864e5+2440587.5,lat,lon).alt;
  [-0.8333,-6,-12,-18].forEach(function(th){if((prev-th)*(a-th)<0){var lo=pt,hi=t;
   for(var k=0;k<20;k++){var mid=(lo+hi)/2,am=HJ.sunAlt(mid/864e5+2440587.5,lat,lon).alt;if((am-th)*(a-th)<=0)hi=mid;else lo=mid;}
   out.push({t:(lo+hi)/2,th:th,down:a<prev});}});
  prev=a;pt=t;}
 return out;}

/* night computation: returns everything the tab shows */
function computeNight(msDate,lat,lon,tzid){
 var jdC=msDate/864e5+2440587.5;
 /* scan a window covering the local night: from 10h before to 30h after msDate's UTC noon */
 var noon=Math.floor(msDate/DUTC)*DUTC+12*3600000-lon/15*3600000;
 var cr=sunCross(noon-6*3600000,noon+30*3600000,lat,lon);
 var setE=cr.filter(function(c){return c.th===-0.8333&&c.down;})[0];
 var riseE=cr.filter(function(c){return c.th===-0.8333&&!c.down&&setE&&c.t>setE.t;})[0];
 if(!setE||!riseE){return {polar:true,set:null,rise:null};}
 var set=setE.t,rise=riseE.t,nl=(rise-set)/60000;
 function cross(th,down){var c=cr.filter(function(x){return x.th===th&&x.down===down&&x.t>set&&x.t<rise;});return c.length?c[0].t:null;}
 var tw={civE:cross(-6,true),nauE:cross(-12,true),astE:cross(-18,true),astM:cross(-18,false),nauM:cross(-12,false),civM:cross(-6,false)};
 var midnight=(set+rise)/2;
 /* time grid for the night (6-min steps) */
 var N=Math.ceil((rise-set)/(6*60000)),gst=[],ts=[];
 for(var i=0;i<=N;i++){var t=set+i*(rise-set)/N;ts.push(t);gst.push(HJ.gmst(t/864e5+2440587.5));}
 var sra=[],sdec=[];
 for(var i2=0;i2<=N;i2++){var sp2=HJ.sunPos(ts[i2]/864e5+2440587.5);sra.push(sp2.ra);sdec.push(sp2.dec);}
 function scanObj(getRD){ /* getRD(t)->{ra,dec} ; returns visibility summary */
  var first=-1,last=-1,maxAlt=-90,maxT=0,maxAz=0,visible0=false;
  for(var i=0;i<=N;i++){var rd=getRD(ts[i]);
   var alt=altAz(gst[i],rd.ra,rd.dec,lat,lon),sunA=altAz(gst[i],sra[i],sdec[i],lat,lon);
   if(alt>2&&sunA<-6){if(first<0)first=i;last=i;var a=alt;if(a>maxAlt){maxAlt=a;maxT=ts[i];maxAz=azim(gst[i],rd.ra,rd.dec,lat,lon);}}}
  if(first<0)return null;
  return {first:ts[first],last:ts[last],maxAlt:maxAlt,maxT:maxT,maxAz:maxAz};}
 /* planets */
 var pls=PLANETS.map(function(p){
  var pc={};
  var v=scanObj(function(t){if(!pc[t])pc[t]=planetPos(p,t);return pc[t];});
  var now=planetPos(p,msDate);
  return {p:p,pos:now,vis:v};});
 /* moon */
 var mc={};
 var mv=scanObj(function(t){if(!mc[t])mc[t]=HJ.moonPos(t/864e5+2440587.5);return mc[t];});
 var mp=HJ.moonPos(jdC),sp=HJ.sunPos(jdC);
 var elongM=Math.acos(Math.max(-1,Math.min(1,Math.cos((mp.lam-sp.lam)*D2R)*Math.cos((mp.beta||0)*D2R))))*R2D;
 var illum=(1-Math.cos(elongM*D2R))/2, age=elongM/360*29.5306;
 if(Math.sin((mp.lam-sp.lam)*D2R)<0)age=29.5306-age;
 var moon={pos:mp,vis:mv,illum:illum,age:age};
 /* stars */
 var sts=STARS.map(function(s){
  var v=scanObj(function(t){return {ra:s[2]*15,dec:s[3]};});
  return {s:s,vis:v};}).filter(function(x){return x.vis&&x.vis.maxAlt>10;});
 sts.sort(function(a,b){return a.s[4]-b.s[4];});
 /* constellations */
 var cns=CONS.map(function(c,ci){
  var v=scanObj(function(t){return {ra:c[2]*15,dec:c[3]};});
  return {c:c,ci:ci,vis:v};}).filter(function(x){return x.vis&&x.vis.maxAlt>18;});
 var dark0=tw.astE||tw.civE||set,dark1=tw.astM||tw.civM||rise;
 cns.forEach(function(x){var v=x.vis;
  var per=v.first<=set+60000&&v.last>=rise-60000?'طوال الليل':(v.first<midnight&&v.last<midnight?'أول الليل':(v.first>=midnight?'آخر الليل':'معظم الليل'));
  x.per=per;});
 cns.sort(function(a,b){return a.vis.first-b.vis.first;});
 /* best month: RA culminates at midnight when sun RA = ra-180; month from sun RA */
 cns.forEach(function(x){var sunRa=(x.c[2]*15-180+360)%360;var mo=Math.round(nrm(sunRa-279,360)/30.44);x.bm=GMS[mo%12];});
 return {set:set,rise:rise,nl:nl,tw:tw,midnight:midnight,planets:pls,moon:moon,stars:sts,cons:cns,ts:ts,gst:gst};}

G.SKY={computeNight:computeNight,planetPos:planetPos,STARS:STARS,CONS:CONS,FIGS:FIGS,PLANETS:PLANETS,altAz:altAz,azim:azim,azName:azName,fmtT:fmtT,fmtDur:fmtDur,nf:nf,AU_KM:AU_KM,GMS:GMS};
})();

/* ==================== UI: تبويب «السماء الليلة» ==================== */
(function(){var G=typeof window!=='undefined'?window:globalThis;
if(!G.document)return;
var SKY=G.SKY,HJ=G.HJ;
function qs(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function coName(cc){var L=(window.I18N&&I18N.lang)||'ar';try{var n=new Intl.DisplayNames([L],{type:'region'});var x=n.of(cc);if(x)return x;}catch(e){}return cc;}
var SK={cc:null,i:0,iso:null,night:null,t0:0,mins:0,hits:[],DB:null,z:1,px:0,py:0,dragged:false};

function skHtml(){
 return '<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:21px;color:#f3d27a">السماء الليلة</h3>'
 +'<div class="sm" style="line-height:1.9;margin-bottom:8px">ماذا ترى في سماء مدينتك من الغروب إلى الشروق: الكواكب، ألمع النجوم، والكوكبات، مع خريطة سماء تتحرك مع الوقت. حرّك شريط الليلة لمشاهدة السماء في أي دقيقة، وانقر أي جرم في الخريطة لتفاصيله.</div>'
 +'<label>الدولة</label><select id="hjSkyCo"></select><label>المدينة</label><select id="hjSkyCi"></select>'
 +'<label>مساء يوم</label><input type="date" id="hjSkyD">'
 +'<div id="hjSkyHead" style="margin-top:8px"></div></div>'
 +'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:18px;color:#f3d27a">خط زمن الليل — المس الشريط وحرّكه</h3>'
 +'<div id="hjSkyBar" style="direction:ltr;touch-action:none;user-select:none;-webkit-user-select:none;cursor:ew-resize"></div>'
 +'<div id="hjSkyTime" style="text-align:center;font-size:20px;font-weight:800;color:#f3d27a;margin:8px 0 0"></div>'
 +'<div id="hjSkyMoon" class="sm" style="text-align:center;margin-top:3px"></div></div>'
 +'<div class="card" style="padding:12px 4px"><h3 style="margin:0 6px 6px;font-size:18px;color:#f3d27a">خريطة السماء (الأسماء بالفرنسية كما في تطبيقات الرصد)</h3>'
 +'<canvas id="hjSkyMap" style="width:100%;border-radius:12px;display:block;background:#071030;touch-action:none"></canvas>'
 +'<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button type="button" class="glb" id="hjSkyZm" style="min-width:64px">− تصغير</button><button type="button" class="glb" id="hjSkyZp" style="min-width:64px">+ تكبير</button></div>'
 +'<div class="sm" style="text-align:center;margin-top:4px;font-size:10.5px">اسحب الخريطة لتحريكها عند التكبير · انقر نقرًا مزدوجًا للتكبير والرجوع</div>'
 +'<div id="hjSkyPan" style="margin-top:8px"></div></div>'
 +'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:18px;color:#f3d27a">القمر والكواكب الليلة</h3><div id="hjSkyPl"></div></div>'
 +'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:18px;color:#f3d27a">ألمع النجوم الظاهرة الليلة</h3><div id="hjSkySt"></div></div>'
 +'<div class="card" style="padding:12px"><h3 style="margin:0 0 6px;font-size:18px;color:#f3d27a">الكوكبات الظاهرة الليلة</h3><div id="hjSkyCs"></div></div>'
 +'<div class="sm" style="margin:4px 10px;line-height:1.8">مواقع الكواكب بنموذج Schlyter (دقة تكفي للرصد بالعين المجردة)، والشمس والقمر بنفس محرك التطبيق (Meeus). كل الأوقات بتوقيت المدينة المختارة.</div>';}

function skCityName(c){var AR=(!window.I18N||I18N.lang==='ar');return AR?(esc(c[1]||c[0])+(c[1]?' — '+esc(c[0]):'')):esc(c[0]||c[1]);}
function skFill(){
 var co=qs('hjSkyCo');if(!co||!SK.DB)return;
 if(!co.dataset.init){co.dataset.init=1;
  var codes=Object.keys(SK.DB.ctry).sort(function(a,b){return coName(a).localeCompare(coName(b),'ar');});
  co.innerHTML=codes.map(function(c){return '<option value="'+c+'">'+esc(coName(c))+'</option>';}).join('');
  co.onchange=function(){skCities(0);skRender();};
  qs('hjSkyCi').onchange=function(){skRender();};
  qs('hjSkyD').onchange=function(){skRender();};
  SK.redraw=function(){if(SK.night&&!SK.night.polar)skDrawMap(SK.t0,skCity());};
  /* timeline bar = the scrubber (touch/pointer, per minute) */
  var bar=qs('hjSkyBar');
  var barScrub=function(e){var n=SK.night;if(!n||n.polar)return;var inr=qs('hjSkyBarIn');if(!inr)return;
   var r=inr.getBoundingClientRect();var u=(e.clientX-r.left)/r.width;u=Math.max(0,Math.min(1,u));
   skScrub(Math.round((1-u)*(n.rise-n.set)/60000));};
  bar.addEventListener('pointerdown',function(e){e.preventDefault();SK.barDrag=true;try{bar.setPointerCapture(e.pointerId);}catch(x){}barScrub(e);});
  bar.addEventListener('pointermove',function(e){if(SK.barDrag)barScrub(e);});
  bar.addEventListener('pointerup',function(){SK.barDrag=false;});
  bar.addEventListener('pointercancel',function(){SK.barDrag=false;});
  if(!window.PointerEvent){ /* fallback for old WebViews */
   bar.addEventListener('touchstart',function(e){e.preventDefault();SK.barDrag=true;var t=e.touches[0];barScrub({clientX:t.clientX});},{passive:false});
   bar.addEventListener('touchmove',function(e){if(SK.barDrag){e.preventDefault();var t=e.touches[0];barScrub({clientX:t.clientX});}},{passive:false});
   bar.addEventListener('touchend',function(){SK.barDrag=false;});}
  /* sky map: tap = info, drag = pan (when zoomed), pinch = zoom, double-tap = zoom toggle */
  var cv=qs('hjSkyMap');
  cv.addEventListener('click',skTap);
  var ptrs={};
  cv.addEventListener('pointerdown',function(e){ptrs[e.pointerId]={x:e.clientX,y:e.clientY};SK.dragged=false;
   try{cv.setPointerCapture(e.pointerId);}catch(x){}
   var ks=Object.keys(ptrs);if(ks.length===2){var a=ptrs[ks[0]],b=ptrs[ks[1]];SK.pinchD=Math.hypot(a.x-b.x,a.y-b.y);SK.z0=SK.z||1;}});
  cv.addEventListener('pointermove',function(e){if(!ptrs[e.pointerId])return;var prev=ptrs[e.pointerId];
   ptrs[e.pointerId]={x:e.clientX,y:e.clientY};var ks=Object.keys(ptrs);
   if(ks.length===2){var a=ptrs[ks[0]],b=ptrs[ks[1]];var d=Math.hypot(a.x-b.x,a.y-b.y);
    if(SK.pinchD){SK.z=Math.max(1,Math.min(4,(SK.z0||1)*d/SK.pinchD));if(SK.z<=1){SK.z=1;SK.px=0;SK.py=0;}SK.dragged=true;SK.redraw();}}
   else{var dx=e.clientX-prev.x,dy=e.clientY-prev.y;
    if(Math.abs(dx)+Math.abs(dy)>3){SK.px=(SK.px||0)+dx;SK.py=(SK.py||0)+dy;SK.dragged=true;
     var lim=(SK.z||1)*160;SK.px=Math.max(-lim,Math.min(lim,SK.px));SK.py=Math.max(-lim,Math.min(lim,SK.py));SK.redraw();}}});
  var up=function(e){delete ptrs[e.pointerId];SK.pinchD=null;};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('dblclick',function(){if((SK.z||1)>1){SK.z=1;SK.px=0;SK.py=0;}else SK.z=2.5;SK.redraw();});
  var zp=qs('hjSkyZp'),zm=qs('hjSkyZm');
  if(zp)zp.onclick=function(){SK.z=Math.min(4,(SK.z||1)*1.5);SK.redraw();};
  if(zm)zm.onclick=function(){SK.z=Math.max(1,(SK.z||1)/1.5);if(SK.z<=1){SK.z=1;SK.px=0;SK.py=0;}SK.redraw();};}
 if(!SK.cc){co.value='MA';skCities(null);var ci=qs('hjSkyCi'),list=SK.DB.ctry.MA[1];
  for(var k=0;k<list.length;k++)if(list[k][0]==='Casablanca'){ci.value=String(k);break;}}
 var d=qs('hjSkyD');if(!d.value){var n0=new Date();d.value=n0.getFullYear()+'-'+('0'+(n0.getMonth()+1)).slice(-2)+'-'+('0'+n0.getDate()).slice(-2);}}
function skCities(sel){var cc=qs('hjSkyCo').value,list=SK.DB.ctry[cc][1],h='';
 list.forEach(function(c,i){if(c[0].indexOf('http')>-1)return;h+='<option value="'+i+'">'+skCityName(c)+'</option>';});
 var ci=qs('hjSkyCi');ci.innerHTML=h;if(sel!==null&&sel!==undefined&&ci.querySelector('option[value="'+sel+'"]'))ci.value=String(sel);}

function skCity(){var cc=qs('hjSkyCo').value,i=+qs('hjSkyCi').value;var c=SK.DB.ctry[cc][1][i];return {cc:cc,i:i,c:c,lat:c[2],lon:c[3],tzid:SK.DB.tz[c[4]]};}

function skRender(){
 if(!SK.DB)return;var ci=skCity();SK.cc=ci.cc;SK.i=ci.i;
 var d=qs('hjSkyD').value.split('-');if(d.length<3)return;
 var msDate=Date.UTC(+d[0],+d[1]-1,+d[2],12)-ci.lon*4*60000;
 var n=SKY.computeNight(msDate,ci.lat,ci.lon,ci.tzid);SK.night=n;
 var head=qs('hjSkyHead');
 if(n.polar){head.innerHTML='<div class="warn">في هذا التاريخ لا تغرب الشمس تمامًا أو لا تشرق في هذه المدينة (ليل/نهار قطبي).</div>';qs('hjSkyBar').innerHTML='';qs('hjSkyTime').textContent='';var ml0=qs('hjSkyMoon');if(ml0)ml0.textContent='';var cv0=qs('hjSkyMap'),cx0=cv0.getContext('2d');cv0.width=10;cv0.height=10;cx0.clearRect(0,0,10,10);qs('hjSkyPl').innerHTML='';qs('hjSkySt').innerHTML='';qs('hjSkyCs').innerHTML='';return;}
 var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 var dl=new Date(n.set);
 head.innerHTML='<div style="padding:9px 12px;border-radius:12px;background:#1c2c6e;border:1px solid #d4af37;color:#f3d27a;font-weight:700;font-size:15px;line-height:1.8">'
  +skCityName(ci.c)+' — ليلة '+WD[dl.getDay()]+' '+dl.getDate()+' '+SKY.GMS[dl.getMonth()]
  +'<br>من الغروب '+SKY.fmtT(n.set,ci.tzid)+' إلى الشروق '+SKY.fmtT(n.rise,ci.tzid)+' — طول الليلة '+SKY.fmtDur(n.nl)+'</div>';
 skBar(n,ci.tzid);
 var mv=n.moon.vis;
 qs('hjSkyMoon').textContent='القمر: عمره '+SKY.nf(n.moon.age,0)+' يوم · مضاء '+Math.round(n.moon.illum*100)+'%'+(mv?' · يظهر من '+SKY.fmtT(mv.first,ci.tzid)+' إلى '+SKY.fmtT(mv.last,ci.tzid):' · لا يظهر الليلة');
 var now=Date.now(),v=90;
 if(now>=n.set&&now<=n.rise)v=Math.floor((now-n.set)/60000);
 skCards(n,ci.tzid);
 skScrub(v);}

function skBar(n,tzid){
 var nl=(n.rise-n.set)/60000,mid=(n.set+n.rise)/2;
 var fr=function(t){return (n.rise-t)/(n.rise-n.set);}; /* 1 = الغروب (يمين), 0 = الشروق (يسار) */
 var stops=[[n.set,'#e8a33d'],[n.tw.civE,'#b06a3a'],[n.tw.nauE,'#4a4f9f'],[n.tw.astE,'#0d1638'],[n.tw.astM,'#0d1638'],[n.tw.nauM,'#4a4f9f'],[n.tw.civM,'#b06a3a'],[n.rise,'#e8a33d']].filter(function(x){return x[0];});
 var grad='linear-gradient(to left, '+stops.map(function(x){return x[1]+' '+((1-fr(x[0]))*100).toFixed(1)+'%';}).join(', ')+')';
 var evs=[[n.set,'الغروب',SKY.fmtT(n.set,tzid),'e'],[n.tw.astE,'نهاية الشفق',SKY.fmtT(n.tw.astE,tzid),'m2'],[mid,'منتصف الليل',SKY.fmtT(mid,tzid),'m'],[n.tw.astM,'الفجر',SKY.fmtT(n.tw.astM,tzid),'m2'],[n.rise,'الشروق',SKY.fmtT(n.rise,tzid),'s']];
 var times='',names='',ticks='';
 evs.forEach(function(e){if(!e[0])return;var u=fr(e[0])*100; /* الغروب يمين، الشروق يسار (مثل النموذج) */
  var tr=e[3]==='e'?'translateX(-95%)':(e[3]==='s'?'translateX(-5%)':'translateX(-50%)');
  times+='<span style="position:absolute;top:'+(e[3]==='m2'?13:0)+'px;left:'+u.toFixed(2)+'%;transform:'+tr+';white-space:nowrap">'+e[2]+'</span>';
  names+='<span style="position:absolute;top:'+(e[3]==='m2'?15:0)+'px;left:'+u.toFixed(2)+'%;transform:'+tr+';white-space:nowrap;font-weight:700">'+e[1]+'</span>';
  ticks+='<div style="position:absolute;left:'+u.toFixed(2)+'%;top:5px;bottom:5px;width:2px;margin-left:-1px;background:rgba(255,255,255,.75);border-radius:1px"></div>';});
 var h='<div style="position:relative;height:26px;font-size:9px;color:#9fb0d8">'+times+'</div>'
  +'<div id="hjSkyBarIn" style="position:relative;height:36px;border-radius:18px;background:'+grad+';box-shadow:inset 0 2px 7px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.4)">'+ticks
  +'<div id="hjSkyCur" style="position:absolute;top:-6px;left:50%;width:22px;height:48px;margin-left:-11px;pointer-events:none">'
  +'<div style="position:absolute;left:10px;top:0;bottom:0;width:2px;background:#f3d27a"></div>'
  +'<div style="position:absolute;left:3px;top:14px;width:16px;height:16px;border-radius:50%;background:#f3d27a;border:2px solid #1b1300;box-shadow:0 0 6px rgba(243,210,122,.8)"></div></div></div>'
  +'<div style="position:relative;height:29px;font-size:9.5px;color:#c6d0ea;margin-top:2px">'+names+'</div>'
  +'<div class="sm" style="font-size:10.5px;margin-top:3px;text-align:center">من الغروب إلى الشروق: '+SKY.fmtDur(nl)+' — اسحب على الشريط لرؤية السماء في أي دقيقة</div>';
 qs('hjSkyBar').innerHTML=h;}

function skScrub(mins){
 var n=SK.night;if(!n||n.polar)return;
 var ci=skCity();var t=n.set+mins*60000;SK.t0=t;SK.mins=mins;
 qs('hjSkyTime').textContent='الساعة '+SKY.fmtT(t,ci.tzid);
 var cur=qs('hjSkyCur');
 if(cur){var u=1-mins/((n.rise-n.set)/60000);cur.style.left=(u*100).toFixed(2)+'%';}
 skDrawMap(t,ci);}

function skCards(n,tzid){
 var row=function(a,b){return '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:7px 2px;border-bottom:1px solid #ffffff14;font-size:14.5px"><span style="font-weight:700">'+a+'</span><span style="color:#9fb0d8;font-size:12.5px;text-align:left" dir="rtl">'+b+'</span></div>';};
 var win=function(v){if(!v)return 'لا يظهر الليلة';
  var all=v.first<=n.set+60000&&v.last>=n.rise-60000;
  return all?'طوال الليل':'من '+SKY.fmtT(v.first,tzid)+' إلى '+SKY.fmtT(v.last,tzid);};
 var h=row('القمر ☾ <span style="color:#9fb0d8;font-size:11.5px">Lune</span>','مضاء بنسبة '+Math.round(n.moon.illum*100)+'% · عمره '+SKY.nf(n.moon.age,0)+' يوم · '+win(n.moon.vis));
 n.planets.forEach(function(x){var p=x.p;
  var w;if(!x.vis)w=x.pos.elong<8?'قريب جدًا من الشمس الليلة':'تحت الأفق طوال الليل';
  else w=win(x.vis)+' · أعلى ارتفاع '+SKY.nf(x.vis.maxAlt,0)+'° '+SKY.azName(x.vis.maxAz);
  h+=row(p.ar+' '+p.sym+' <span style="color:#9fb0d8;font-size:11.5px">'+p.fr+'</span>',w+' · لمعان '+SKY.nf(x.pos.mag,1));});
 qs('hjSkyPl').innerHTML=h;
 h='';n.stars.slice(0,12).forEach(function(x){h+=row(esc(x.s[0])+' <span style="color:#9fb0d8;font-size:11.5px">'+esc(x.s[1])+'</span>','لمعان '+SKY.nf(x.s[4],1)+' · '+win(x.vis));});
 qs('hjSkySt').innerHTML=h+(n.stars.length>12?'<div class="sm" style="margin-top:5px">و '+ (n.stars.length-12)+' نجمًا آخر ضمن الفهرس.</div>':'');
 h='';n.cons.forEach(function(x){h+=row(esc(x.c[0])+' <span style="color:#9fb0d8;font-size:11.5px">'+esc(x.c[1])+'</span>',x.per+' · أفضل شهر للرصد: '+x.bm);});
 qs('hjSkyCs').innerHTML=h;}

function skDrawMap(t,ci){
 var cv=qs('hjSkyMap');var cssW=cv.parentElement.clientWidth-6||340;var cssH=Math.round(cssW*0.94);
 var dpr=Math.min(window.devicePixelRatio||1,2);
 cv.width=cssW*dpr;cv.height=cssH*dpr;cv.style.height=cssH+'px';
 var g=cv.getContext('2d');g.scale(dpr,dpr);
 var W=cssW,H=cssH,cx=W/2,cy=H/2+6,R=Math.min(W,H)/2-11;
 var z=SK.z||1,px=SK.px||0,py=SK.py||0;
 var jd=t/864e5+2440587.5,gst=HJ.gmst(jd);
 var grd=g.createRadialGradient(cx,cy,10,cx,cy,Math.max(W,H));grd.addColorStop(0,'#0b1a45');grd.addColorStop(1,'#04081c');
 g.fillStyle=grd;g.fillRect(0,0,W,H);
 var CCX=cx+px,CCY=cy+py;
 var proj=function(alt,az){var rr=(90-alt)/90*R*z,a=(az-90)*Math.PI/180;return [CCX+rr*Math.cos(a),CCY+rr*Math.sin(a)];};
 /* alt-az grid (Stellarium-like) */
 g.strokeStyle='rgba(90,110,170,.22)';g.lineWidth=1;g.setLineDash([4,5]);
 [30,60].forEach(function(a0){g.beginPath();g.arc(CCX,CCY,(90-a0)/90*R*z,0,7);g.stroke();});
 g.setLineDash([]);
 for(var az0=0;az0<360;az0+=45){var p1=proj(0,az0);g.strokeStyle='rgba(90,110,170,.15)';g.beginPath();g.moveTo(CCX,CCY);g.lineTo(p1[0],p1[1]);g.stroke();}
 /* horizon */
 g.strokeStyle='#3a4a7f';g.lineWidth=1.5;g.beginPath();g.arc(CCX,CCY,R*z,0,7);g.stroke();
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
 SK.hits=[];
 /* constellation figures */
 var figCons={};SKY.FIGS.forEach(function(f){figCons[f[0]]=true;});
 g.strokeStyle='rgba(122,139,200,.55)';g.lineWidth=1;
 SKY.FIGS.forEach(function(f){
  var pts=f[1].map(function(p){var alt=SKY.altAz(gst,p[0]*15,p[1],ci.lat,ci.lon);return alt>2?proj(alt,SKY.azim(gst,p[0]*15,p[1],ci.lat,ci.lon)):null;});
  f[2].forEach(function(l){var a=pts[l[0]],b=pts[l[1]];if(a&&b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}});});
 /* stars (dots) + label candidates; naked-eye realism: size, spectral color, horizon fade */
 var labels=[],placed=[];
 function starCol(ty){if(ty.indexOf('\u0623\u0632\u0631\u0642')>-1)return '#bcd6ff';if(ty.indexOf('\u0623\u062d\u0645\u0631')>-1)return '#ffab8f';if(ty.indexOf('\u0628\u0631\u062a\u0642\u0627\u0644\u064a')>-1)return '#ffcf9e';if(ty.indexOf('\u0623\u0635\u0641\u0631')>-1)return '#ffe9b0';if(ty.indexOf('\u0623\u0628\u064a\u0636')>-1)return '#f4f7ff';return '#cfe0ff';}
 SKY.STARS.forEach(function(s){
  var alt=SKY.altAz(gst,s[2]*15,s[3],ci.lat,ci.lon);if(alt<=2)return;
  var p=proj(alt,SKY.azim(gst,s[2]*15,s[3],ci.lat,ci.lon));
  if(p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>H+20)return;
  var r=Math.max(1.1,(5.2-s[4])*0.85)*(z>1?1.15:1);
  var col=starCol(s[6]);
  g.globalAlpha=Math.min(1,Math.max(0.18,(alt-2)/18));
  if(s[4]<0.9){g.shadowColor=col;g.shadowBlur=9;}
  g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();
  g.shadowBlur=0;g.globalAlpha=1;
  if(s[4]<=(z>=1.8?2.3:1.7))labels.push({x:p[0],y:p[1],r:r,mag:s[4],text:s[1],prio:s[4]<=1?1:2,font:'9.5px sans-serif',fill:'rgba(230,238,255,.85)'});
  SK.hits.push({x:p[0],y:p[1],k:'s',o:s});
  placed.push({x0:p[0]-r-2,y0:p[1]-r-2,x1:p[0]+r+2,y1:p[1]+r+2});});
 /* constellation French labels at centers (lowest priority: dropped first when crowded) */
 SKY.CONS.forEach(function(c){if(!figCons[c[1]])return;
  var alt=SKY.altAz(gst,c[2]*15,c[3],ci.lat,ci.lon);if(alt<=4)return;
  var p=proj(alt,SKY.azim(gst,c[2]*15,c[3],ci.lat,ci.lon));
  labels.push({x:p[0],y:p[1],r:0,text:c[1],prio:3,font:'8.5px sans-serif',fill:'rgba(150,168,220,.6)',center:true});});
 /* planets (dots) + top-priority labels */
 var pc=['#c9b8a6','#f5e9c9','#e58a63','#e8cfa5','#e6d9a8'];
 SKY.PLANETS.forEach(function(p,pi){
  var v=SKY.planetPos(p,t);
  var alt=SKY.altAz(gst,v.ra,v.dec,ci.lat,ci.lon);if(alt<=1)return;
  var pt=proj(alt,SKY.azim(gst,v.ra,v.dec,ci.lat,ci.lon));
  if(pt[0]<-20||pt[0]>W+20||pt[1]<-20||pt[1]>H+20)return;
  g.shadowColor=pc[pi];g.shadowBlur=10;
  g.fillStyle=pc[pi];g.beginPath();g.arc(pt[0],pt[1],4.6,0,7);g.fill();
  g.shadowBlur=0;
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.arc(pt[0],pt[1],7,0,7);g.stroke();
  labels.push({x:pt[0],y:pt[1],r:7,mag:-3,text:p.fr+' '+p.sym,prio:0,font:'bold 10px sans-serif',fill:'#f3d27a'});
  SK.hits.push({x:pt[0],y:pt[1],k:'p',o:p,pos:v});
  placed.push({x0:pt[0]-9,y0:pt[1]-9,x1:pt[0]+9,y1:pt[1]+9});});
 /* moon */
 var mp=HJ.moonPos(jd);
 var malt=SKY.altAz(gst,mp.ra,mp.dec,ci.lat,ci.lon);
 if(malt>1){var pm=proj(malt,SKY.azim(gst,mp.ra,mp.dec,ci.lat,ci.lon));
  if(pm[0]>-20&&pm[0]<W+20&&pm[1]>-20&&pm[1]<H+20){
  g.shadowColor='#ffe9a8';g.shadowBlur=12;
  g.fillStyle='#ffe9a8';g.beginPath();g.arc(pm[0],pm[1],5.2,0,7);g.fill();
  g.shadowBlur=0;
  labels.push({x:pm[0],y:pm[1],r:6,mag:-4,text:'Lune ☾',prio:0,font:'bold 10px sans-serif',fill:'#f3d27a'});
  SK.hits.push({x:pm[0],y:pm[1],k:'m',o:mp});
  placed.push({x0:pm[0]-8,y0:pm[1]-8,x1:pm[0]+8,y1:pm[1]+8});}}
 /* label placement: brightest first, dots are obstacles, collision-free, fully inside the view */
 labels.sort(function(a,b){return (a.prio-b.prio)||((a.mag||0)-(b.mag||0));});
 labels.forEach(function(lb){
  g.font=lb.font;var w=g.measureText(lb.text).width,hh=lb.prio===3?9:11;
  var pad=lb.prio===3?7:4; /* constellation names need more room or are dropped */
  var cand=lb.center?[[-w/2,-hh/2-2],[-w/2,7],[-w/2,-hh-9]]
   :[[lb.r+4,-3],[-lb.r-4-w,-3],[-w/2,-lb.r-9],[-w/2,lb.r+10],[lb.r+4,-lb.r-11],[lb.r+4,lb.r+7],[-lb.r-4-w,-lb.r-11],[-lb.r-4-w,lb.r+7]];
  for(var k=0;k<cand.length;k++){
   var b={x0:lb.x+cand[k][0],y0:lb.y+cand[k][1],x1:lb.x+cand[k][0]+w,y1:lb.y+cand[k][1]+hh},ok=true,i;
   if(z<=1.01){var cnr=[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]];
    for(i=0;i<4;i++){var dx=cnr[i][0]-CCX,dy=cnr[i][1]-CCY;if(dx*dx+dy*dy>(R-2)*(R-2)){ok=false;break;}}}
   else{if(b.x0<2||b.y0<2||b.x1>W-2||b.y1>H-2)ok=false;}
   if(ok)for(i=0;i<placed.length;i++){var q=placed[i];if(b.x0<q.x1+pad&&b.x1>q.x0-pad&&b.y0<q.y1+pad&&b.y1>q.y0-pad){ok=false;break;}}
   if(ok){placed.push(b);g.fillStyle=lb.fill;g.textAlign='left';g.fillText(lb.text,b.x0,b.y0+hh-2);break;}}});
 g.restore();
 /* cardinals on the horizon ring */
 g.fillStyle='#9fb0d8';g.font='bold 12px sans-serif';g.textAlign='center';
 [[0,'ش'],[90,'شرق'],[180,'ج'],[270,'غرب']].forEach(function(cd){
  var p=proj(0,cd[0]);var vx=p[0]-CCX,vy=p[1]-CCY,L=Math.hypot(vx,vy)||1;
  var lx=p[0]+vx/L*13,ly=p[1]+vy/L*13+4;
  lx=Math.max(14,Math.min(W-14,lx));ly=Math.max(10,Math.min(H-4,ly));
  g.fillText(cd[1],lx,ly);});
 g.textAlign='left';}
function skTap(ev){
 if(SK.dragged){SK.dragged=false;return;}
 var cv=qs('hjSkyMap'),r=cv.getBoundingClientRect();
 var x=(ev.clientX-r.left),y=(ev.clientY-r.top);
 var best=null,bd=18;
 SK.hits.forEach(function(h){var d=Math.hypot(h.x-x,h.y-y);if(d<bd){bd=d;best=h;}});
 var pan=qs('hjSkyPan');
 if(!best){pan.innerHTML='';return;}
 var ci=skCity(),tzid=ci.tzid,n=SK.night,box=function(t){return '<div style="background:#0e1b4a;border:1px solid #d4af37;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.9">'+t+'</div>';};
 if(best.k==='p'){var p=best.o,v=best.pos;
  var km=Math.round(v.R*SKY.AU_KM/1e6);
  var pv=n.planets.filter(function(q){return q.p===p;})[0];
  var w=pv&&pv.vis?'يظهر الليلة: من '+SKY.fmtT(pv.vis.first,tzid)+' إلى '+SKY.fmtT(pv.vis.last,tzid):'';
  pan.innerHTML=box('<b style="color:#f3d27a;font-size:16px">'+p.ar+' '+p.sym+'</b> <span style="color:#9fb0d8;font-size:12px">'+p.fr+'</span><br>'
   +'<b>النوع:</b> '+p.type+'<br><b>المسافة الآن:</b> '+SKY.nf(v.R,2)+' وحدة فلكية ≈ '+km+' مليون كم<br><b>اللمعان:</b> '+SKY.nf(v.mag,1)+'<br>'+w+'<br>'+p.info);}
 else if(best.k==='s'){var s=best.o;
  var sv=n.stars.filter(function(q){return q.s===s;})[0];
  var w2=sv&&sv.vis?'يظهر الليلة: من '+SKY.fmtT(sv.vis.first,tzid)+' إلى '+SKY.fmtT(sv.vis.last,tzid):'';
  pan.innerHTML=box('<b style="color:#f3d27a;font-size:16px">'+esc(s[0])+'</b> <span style="color:#9fb0d8;font-size:12px">'+esc(s[1])+'</span><br>'
   +'<b>النوع:</b> '+esc(s[6])+'<br><b>المسافة:</b> '+s[5]+' سنة ضوئية<br><b>اللمعان:</b> '+SKY.nf(s[4],1)+'<br>'+w2);}
 else{var m=best.o,km2=Math.round(m.r*6371);
  pan.innerHTML=box('<b style="color:#f3d27a;font-size:16px">القمر ☾</b> <span style="color:#9fb0d8;font-size:12px">Lune</span><br>'
   +'<b>النوع:</b> قمر الأرض الطبيعي<br><b>المسافة الآن:</b> نحو '+km2.toLocaleString('en')+' كم<br><b>مضاء بنسبة:</b> '+Math.round(n.moon.illum*100)+'% · <b>عمره:</b> '+SKY.nf(n.moon.age,0)+' يوم<br>'
   +(n.moon.vis?'يظهر الليلة: من '+SKY.fmtT(n.moon.vis.first,tzid)+' إلى '+SKY.fmtT(n.moon.vis.last,tzid):''));}}

G.__sky={state:function(){return SK;},tap:function(x,y){skTap({clientX:x,clientY:y});},scrub:skScrub};
G.hjSkyOpen=function(){
 var host=qs('hjSky');if(!host)return;
 if(!host.dataset.built){host.dataset.built=1;host.innerHTML=skHtml();}
 if(SK.DB){skFill();skRender();return;}
 fetch('hijri/cities.json').then(function(r){return r.json();}).then(function(j){SK.DB=j;skFill();skRender();}).catch(function(){qs('hjSkyHead').innerHTML='<div class="warn">تعذر تحميل قائمة المدن.</div>';});};
})();
