/* i18n.js — جدول الترجمة المركزي. المفتاح هو النص العربي الأصلي كما هو في الواجهة. */
var I18N = (function(){
  var LANGS=[['ar','العربية'],['fr','Français'],['en','English'],['es','Español'],['pt','Português']];
  var D={
"الحساب الفلكي وعلم التوقيت":{fr:"Calcul astronomique et science du temps",en:"Astronomical calculation and timekeeping",es:"Cálculo astronómico y ciencia del tiempo",pt:"Cálculo astronômico e ciência do tempo"},
"رؤية الهلال":{fr:"Vision du croissant",en:"Crescent sighting",es:"Visión del creciente",pt:"Visão do crescente"},
"التقويم والتواريخ":{fr:"Calendrier et dates",en:"Calendar and dates",es:"Calendario y fechas",pt:"Calendário e datas"},
"أوقات الصلاة":{fr:"Heures de prière",en:"Prayer times",es:"Horarios de oración",pt:"Horários de oração"},
"الكرة الأرضية":{fr:"Le globe",en:"Globe",es:"El globo",pt:"O globo"},
"الخريطة والمواقيت":{fr:"Carte et horaires",en:"Map and times",es:"Mapa y horarios",pt:"Mapa e horários"},
"الشمس والفصول":{fr:"Soleil et saisons",en:"Sun and seasons",es:"Sol y estaciones",pt:"Sol e estações"},
"السماء الليلة":{fr:"Le ciel cette nuit",en:"Tonight's sky",es:"El cielo esta noche",pt:"O céu esta noite"},
"المنهج والدقة":{fr:"Méthode et précision",en:"Method and accuracy",es:"Método y precisión",pt:"Método e precisão"},
"مكتبة الدراسة":{fr:"Bibliothèque d'étude",en:"Study library",es:"Biblioteca de estudio",pt:"Biblioteca de estudo"},
"دعم المشروع":{fr:"Soutenir le projet",en:"Support the project",es:"Apoyar el proyecto",pt:"Apoiar o projeto"},
"1) المكان: الدولة والمدينة":{fr:"1) Lieu : pays et ville",en:"1) Place: country and city",es:"1) Lugar: país y ciudad",pt:"1) Local: país e cidade"},
"الدولة":{fr:"Pays",en:"Country",es:"País",pt:"País"},
"المدينة":{fr:"Ville",en:"City",es:"Ciudad",pt:"Cidade"},
"توقيت العرض (الساعة المستعملة)":{fr:"Heure d'affichage (horloge utilisée)",en:"Display time (clock used)",es:"Hora mostrada (reloj usado)",pt:"Hora exibida (relógio usado)"},
"النموذج المعتمد لبداية الشهر (متقدم)":{fr:"Modèle retenu pour le début du mois (avancé)",en:"Model used for the month start (advanced)",es:"Modelo usado para el inicio del mes (avanzado)",pt:"Modelo usado para o início do mês (avançado)"},
"2) اختر تاريخ يوم الرصد":{fr:"2) Choisir la date de l'observation",en:"2) Choose the observation date",es:"2) Elija la fecha de observación",pt:"2) Escolha a data de observação"},
"التاريخ الميلادي لمساء الرصد":{fr:"Date grégorienne du soir d'observation",en:"Gregorian date of the observation evening",es:"Fecha gregoriana de la tarde de observación",pt:"Data gregoriana da noite de observação"},
"تعمّق: القاعدة والمصدر":{fr:"Approfondir : règle et source",en:"In depth: rule and source",es:"En detalle: regla y fuente",pt:"Em detalhe: regra e fonte"},
"القياسات التفصيلية (لكل قيمة زر «الإثبات الرياضي» ورسم توضيحي)":{fr:"Mesures détaillées (chaque valeur a sa preuve mathématique et un schéma)",en:"Detailed measurements (each value has its proof and a diagram)",es:"Medidas detalladas (cada valor tiene su prueba y un esquema)",pt:"Medições detalhadas (cada valor tem sua prova e um esquema)"},
"الإثبات الرياضي والرسم التوضيحي":{fr:"Preuve mathématique et schéma",en:"Mathematical proof and diagram",es:"Prueba matemática y esquema",pt:"Prova matemática e esquema"},
"نتائج النماذج بالتفصيل":{fr:"Résultats détaillés des modèles",en:"Detailed model results",es:"Resultados detallados de los modelos",pt:"Resultados detalhados dos modelos"},
"النص الذي يدعم هذا المؤشر ←":{fr:"Le texte qui soutient cet indicateur ←",en:"The text behind this indicator ←",es:"El texto que apoya este indicador ←",pt:"O texto que sustenta este indicador ←"},
"شهر":{fr:"Mois",en:"Month",es:"Mes",pt:"Mês"},
"بدايات الأشهر":{fr:"Débuts des mois",en:"Month starts",es:"Inicios de meses",pt:"Inícios dos meses"},
"المناسبات":{fr:"Occasions",en:"Occasions",es:"Ocasiones",pt:"Ocasiões"},
"تحويل":{fr:"Conversion",en:"Conversion",es:"Conversión",pt:"Conversão"},
"التقويم: الهجري والميلادي معًا":{fr:"Calendrier : hégirien et grégorien",en:"Calendar: Hijri and Gregorian",es:"Calendario: hiyri y gregoriano",pt:"Calendário: hijri e gregoriano"},
"شهر ميلادي":{fr:"Mois grégorien",en:"Gregorian month",es:"Mes gregoriano",pt:"Mês gregoriano"},
"شهر هجري":{fr:"Mois hégirien",en:"Hijri month",es:"Mes hiyri",pt:"Mês hijri"},
"اثنين":{fr:"Lundi",en:"Monday",es:"Lunes",pt:"Segunda"},
"ثلاثاء":{fr:"Mardi",en:"Tuesday",es:"Martes",pt:"Terça"},
"أربعاء":{fr:"Mercredi",en:"Wednesday",es:"Miércoles",pt:"Quarta"},
"خميس":{fr:"Jeudi",en:"Thursday",es:"Jueves",pt:"Quinta"},
"جمعة":{fr:"Vendredi",en:"Friday",es:"Viernes",pt:"Sexta"},
"سبت":{fr:"Samedi",en:"Saturday",es:"Sábado",pt:"Sábado"},
"أحد":{fr:"Dimanche",en:"Sunday",es:"Domingo",pt:"Domingo"},
"حساب مواقيت الصلاة فلكيًا":{fr:"Calcul astronomique des heures de prière",en:"Prayer times computed astronomically",es:"Cálculo astronómico de los horarios de oración",pt:"Cálculo astronômico dos horários de oração"},
"التاريخ":{fr:"Date",en:"Date",es:"Fecha",pt:"Data"},
"طريقة الحساب":{fr:"Méthode de calcul",en:"Calculation method",es:"Método de cálculo",pt:"Método de cálculo"},
"العصر":{fr:"Asr",en:"Asr",es:"Asr",pt:"Asr"},
"الكرة الأرضية (Globe Terre): النهار والليل الآن":{fr:"Le globe : jour et nuit maintenant",en:"Globe: day and night now",es:"El globo: día y noche ahora",pt:"O globo: dia e noite agora"},
"كرة":{fr:"Globe",en:"Globe",es:"Globo",pt:"Globo"},
"خريطة مسطحة":{fr:"Carte plate",en:"Flat map",es:"Mapa plano",pt:"Mapa plano"},
"القمر":{fr:"Lune",en:"Moon",es:"Luna",pt:"Lua"},
"− شهر ميلادي":{fr:"− mois grégorien",en:"− month",es:"− mes",pt:"− mês"},
"− شهر قمري":{fr:"− mois lunaire",en:"− lunar month",es:"− mes lunar",pt:"− mês lunar"},
"− يوم":{fr:"− jour",en:"− day",es:"− día",pt:"− dia"},
"− ساعة":{fr:"− heure",en:"− hour",es:"− hora",pt:"− hora"},
"الآن (مباشر)":{fr:"Maintenant (direct)",en:"Now (live)",es:"Ahora (en vivo)",pt:"Agora (ao vivo)"},
"+ ساعة":{fr:"+ heure",en:"+ hour",es:"+ hora",pt:"+ hora"},
"+ يوم":{fr:"+ jour",en:"+ day",es:"+ día",pt:"+ dia"},
"+ شهر قمري":{fr:"+ mois lunaire",en:"+ lunar month",es:"+ mes lunar",pt:"+ mês lunar"},
"+ شهر ميلادي":{fr:"+ mois grégorien",en:"+ month",es:"+ mes",pt:"+ mês"},
"تكبير +":{fr:"Zoom +",en:"Zoom +",es:"Zoom +",pt:"Zoom +"},
"تصغير −":{fr:"Zoom −",en:"Zoom −",es:"Zoom −",pt:"Zoom −"},
"تدوير تلقائي: متوقف":{fr:"Rotation auto : arrêtée",en:"Auto-rotate: off",es:"Rotación auto: apagada",pt:"Rotação automática: desligada"},
"أين القمر الآن؟":{fr:"Où est la Lune maintenant ?",en:"Where is the Moon now?",es:"¿Dónde está la Luna ahora?",pt:"Onde está a Lua agora?"},
"أين الشمس الآن؟":{fr:"Où est le Soleil maintenant ?",en:"Where is the Sun now?",es:"¿Dónde está el Sol ahora?",pt:"Onde está o Sol agora?"},
"الشروق والغروب الآن: العواصم والمدن الكبرى":{fr:"Lever et coucher maintenant : capitales et grandes villes",en:"Sunrise and sunset now: capitals and major cities",es:"Amanecer y atardecer ahora: capitales y grandes ciudades",pt:"Nascer e pôr do sol agora: capitais e grandes cidades"},
"الشروق (16)":{fr:"Lever (16)",en:"Sunrise (16)",es:"Amanecer (16)",pt:"Nascer (16)"},
"الغروب (30)":{fr:"Coucher (30)",en:"Sunset (30)",es:"Atardecer (30)",pt:"Pôr do sol (30)"},
"كيف تُحسب القوائم والقمر وما حدودها؟":{fr:"Comment sont calculés les fuseaux, la Lune et leurs limites ?",en:"How are time bands, the Moon and their limits computed?",es:"¿Cómo se calculan las franjas, la Luna y sus límites?",pt:"Como são calculadas as faixas, a Lua e os seus limites?"},
"(متصل = جهة الشروق، متقطع = جهة الغروب)":{fr:"(continu = côté lever, pointillé = côté coucher)",en:"(solid = sunrise side, dashed = sunset side)",es:"(continuo = lado del amanecer, discontinuo = lado del atardecer)",pt:"(contínuo = lado do nascer, tracejado = lado do pôr)"},
"حافة الشمس (0°)":{fr:"Bord du Soleil (0°)",en:"Sun's edge (0°)",es:"Borde del Sol (0°)",pt:"Borda do Sol (0°)"},
"شفق مدني (-6°)":{fr:"Crépuscule civil (-6°)",en:"Civil twilight (-6°)",es:"Crepúsculo civil (-6°)",pt:"Crepúsculo civil (-6°)"},
"شفق بحري (-12°)":{fr:"Crépuscule nautique (-12°)",en:"Nautical twilight (-12°)",es:"Crepúsculo náutico (-12°)",pt:"Crepúsculo náutico (-12°)"},
"شفق فلكي (-18°)":{fr:"Crépuscule astronomique (-18°)",en:"Astronomical twilight (-18°)",es:"Crepúsculo astronómico (-18°)",pt:"Crepúsculo astronômico (-18°)"},
"موقع الشمس بالنسبة لخط الاستواء":{fr:"Position du Soleil par rapport à l'équateur",en:"Sun's position relative to the equator",es:"Posición del Sol respecto al ecuador",pt:"Posição do Sol em relação ao equador"},
"طول النهار والليل خلال السنة":{fr:"Durée du jour et de la nuit sur l'année",en:"Day and night length over the year",es:"Duración del día y la noche en el año",pt:"Duração do dia e da noite no ano"},
"اختر أي يوم من السنة":{fr:"Choisir un jour de l'année",en:"Choose any day of the year",es:"Elija un día del año",pt:"Escolha um dia do ano"},
"اليوم السابق":{fr:"Jour précédent",en:"Previous day",es:"Día anterior",pt:"Dia anterior"},
"اليوم التالي":{fr:"Jour suivant",en:"Next day",es:"Día siguiente",pt:"Dia seguinte"},
"اليوم":{fr:"Aujourd'hui",en:"Today",es:"Hoy",pt:"Hoje"},
"مساء يوم":{fr:"Soir du",en:"Evening of",es:"Tarde del",pt:"Noite de"},
"خط زمن الليل — المس الشريط وحرّكه":{fr:"Chronologie de la nuit — touchez et faites glisser",en:"Night timeline — touch and drag the bar",es:"Línea de la noche — toque y arrastre",pt:"Linha da noite — toque e arraste"},
"خريطة السماء (الأسماء بالفرنسية كما في تطبيقات الرصد)":{fr:"Carte du ciel (noms en français comme dans les applis d'observation)",en:"Sky map (names as in observation apps)",es:"Mapa del cielo (nombres como en las apps de observación)",pt:"Mapa do céu (nomes como nas apps de observação)"},
"− تصغير":{fr:"− Réduire",en:"− Zoom out",es:"− Alejar",pt:"− Reduzir"},
"+ تكبير":{fr:"+ Agrandir",en:"+ Zoom in",es:"+ Acercar",pt:"+ Ampliar"},
"القمر والكواكب الليلة":{fr:"Lune et planètes cette nuit",en:"Moon and planets tonight",es:"Luna y planetas esta noche",pt:"Lua e planetas esta noite"},
"ألمع النجوم الظاهرة الليلة":{fr:"Étoiles les plus brillantes cette nuit",en:"Brightest stars tonight",es:"Estrellas más brillantes esta noche",pt:"Estrelas mais brilhantes esta noite"},
"الكوكبات الظاهرة الليلة":{fr:"Constellations visibles cette nuit",en:"Constellations visible tonight",es:"Constelaciones visibles esta noche",pt:"Constelações visíveis esta noite"},
"اسحب الخريطة لتحريكها عند التكبير · انقر نقرًا مزدوجًا للتكبير والرجوع":{fr:"Glissez la carte pour la déplacer · double-clic pour zoomer et revenir",en:"Drag the map to move it · double-tap to zoom and back",es:"Arrastre el mapa para moverlo · doble toque para ampliar y volver",pt:"Arraste o mapa para mover · toque duas vezes para ampliar e voltar"},
"مكتبة المؤقتين المغاربة والقرويين":{fr:"Bibliothèque des chronométreurs marocains et qarawiyyin",en:"Library of Moroccan and Qarawiyyin timekeepers",es:"Biblioteca de los cronómetras marroquíes y qarawiyyin",pt:"Biblioteca dos cronometristas marroquinos e qarawiyyin"},
"افتح صفحة المصدر":{fr:"Ouvrir la page source",en:"Open the source page",es:"Abrir la página de origen",pt:"Abrir a página de origem"},
"📚 مكتبة علم التوقيت والحساب الفلكي":{fr:"📚 Bibliothèque du temps et du calcul astronomique",en:"📚 Library of timekeeping and astronomy",es:"📚 Biblioteca del tiempo y del cálculo astronómico",pt:"📚 Biblioteca do tempo e do cálculo astronômico"},
"مسار التعلم: من مبتدئ إلى محترف":{fr:"Parcours d'apprentissage : du débutant à l'expert",en:"Learning path: beginner to expert",es:"Ruta de aprendizaje: de principiante a experto",pt:"Percurso de aprendizagem: de iniciante a especialista"},
"1) مبتدئ: افهم ما يحدث في السماء":{fr:"1) Débutant : comprendre le ciel",en:"1) Beginner: understand the sky",es:"1) Principiante: entienda el cielo",pt:"1) Iniciante: entenda o céu"},
"2) متوسط: اقرأ الأرقام":{fr:"2) Intermédiaire : lire les chiffres",en:"2) Intermediate: read the numbers",es:"2) Intermedio: lea los números",pt:"2) Intermediário: leia os números"},
"3) متقدم: افهم المعايير والحساب":{fr:"3) Avancé : critères et calcul",en:"3) Advanced: criteria and calculation",es:"3) Avanzado: criterios y cálculo",pt:"3) Avançado: critérios e cálculo"},
"4) محترف: قارن وانقد":{fr:"4) Expert : comparer et critiquer",en:"4) Expert: compare and critique",es:"4) Experto: comparar y criticar",pt:"4) Especialista: comparar e criticar"},
"خطاطات ذهنية: المفاهيم والمؤشرات وطرق الحساب":{fr:"Cartes mentales : concepts, indicateurs et calculs",en:"Mind maps: concepts, indicators and calculations",es:"Mapas mentales: conceptos, indicadores y cálculos",pt:"Mapas mentais: conceitos, indicadores e cálculos"},
"📘 كتب ومراجع":{fr:"📘 Livres et références",en:"📘 Books and references",es:"📘 Libros y referencias",pt:"📘 Livros e referências"},
"كتب تراثية في الميقات والهيئة (مكتبات رقمية مفتوحة)":{fr:"Livres classiques de mīqāt et d'astronomie (bibliothèques ouvertes)",en:"Classical works on mīqāt and astronomy (open libraries)",es:"Libros clásicos de mīqāt y astronomía (bibliotecas abiertas)",pt:"Livros clássicos de mīqāt e astronomia (bibliotecas abertas)"},
"أبحاث محكّمة ووثائق علمية حديثة":{fr:"Recherches évaluées et documents récents",en:"Peer-reviewed research and recent documents",es:"Investigaciones revisadas y documentos recientes",pt:"Investigações revistas e documentos recentes"},
"مواقع ومشاريع مرجعية":{fr:"Sites et projets de référence",en:"Reference sites and projects",es:"Sitios y proyectos de referencia",pt:"Sites e projetos de referência"},
"جناح الخريطة والمواقيت":{fr:"Aile carte et horaires",en:"Map and times wing",es:"Ala mapa y horarios",pt:"Ala mapa e horários"},
"المكان المختار":{fr:"Lieu choisi",en:"Chosen place",es:"Lugar elegido",pt:"Local escolhido"},
"إعادة الضبط":{fr:"Réinitialiser",en:"Reset",es:"Restablecer",pt:"Redefinir"},
"1) المكان المختار":{fr:"1) Lieu choisi",en:"1) Chosen place",es:"1) Lugar elegido",pt:"1) Local escolhido"},
"ابحث عن مدينة أو قرية أو دوار (بالعربية أو بالحروف اللاتينية)":{fr:"Chercher une ville, un village ou un douar (arabe ou latin)",en:"Search a city, village or douar (Arabic or Latin letters)",es:"Busque una ciudad, aldea o douar (árabe o latino)",pt:"Procure uma cidade, aldeia ou douar (árabe ou latim)"},
"2) مواقيت اليوم المختار":{fr:"2) Horaires du jour choisi",en:"2) Times for the chosen day",es:"2) Horarios del día elegido",pt:"2) Horários do dia escolhido"},
"3) الشهر الهجري كاملًا":{fr:"3) Le mois hégirien complet",en:"3) The whole Hijri month",es:"3) El mes hiyri completo",pt:"3) O mês hijri completo"},
"◀ الشهر السابق":{fr:"◀ Mois précédent",en:"◀ Previous month",es:"◀ Mes anterior",pt:"◀ Mês anterior"},
"الشهر الحالي":{fr:"Mois courant",en:"Current month",es:"Mes actual",pt:"Mês atual"},
"الشهر التالي ▶":{fr:"Mois suivant ▶",en:"Next month ▶",es:"Mes siguiente ▶",pt:"Próximo mês ▶"},
"◀ السابق":{fr:"◀ Précédent",en:"◀ Previous",es:"◀ Anterior",pt:"◀ Anterior"},
"التالي ▶":{fr:"Suivant ▶",en:"Next ▶",es:"Siguiente ▶",pt:"Seguinte ▶"},
"الميلادي":{fr:"Grégorien",en:"Gregorian",es:"Gregoriano",pt:"Gregoriano"},
"الفجر":{fr:"Fajr",en:"Fajr",es:"Fajr",pt:"Fajr"},
"الشروق":{fr:"Lever",en:"Sunrise",es:"Amanecer",pt:"Nascer"},
"الظهر":{fr:"Dhuhr",en:"Dhuhr",es:"Dhuhr",pt:"Dhuhr"},
"المغرب":{fr:"Maghreb",en:"Maghrib",es:"Magreb",pt:"Magreb"},
"العشاء":{fr:"Isha",en:"Isha",es:"Isha",pt:"Isha"},
"جارٍ حساب أيام الشهر…":{fr:"Calcul des jours du mois…",en:"Computing the month's days…",es:"Calculando los días del mes…",pt:"Calculando os dias do mês…"}
  };
  var lang='ar',orig=new WeakMap(),applying=false;
  function dict(){return D;}
  function tr(s){var e=D[s];return e&&e[lang]?e[lang]:null;}
  function walk(root){
    if(!root)return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
    var n,list=[];
    while(n=w.nextNode()){if(n.nodeValue&&n.nodeValue.trim())list.push(n);}
    list.forEach(function(t){
      var key=t.nodeValue.trim();
      if(!orig.has(t))orig.set(t,t.nodeValue);
      var o=orig.get(t);
      if(lang==='ar'){if(t.nodeValue!==o)t.nodeValue=o;return;}
      var v=tr(o.trim());
      if(v!==null){var lead=o.match(/^\s*/)[0],trail=o.match(/\s*$/)[0];if(t.nodeValue!==lead+v+trail)t.nodeValue=lead+v+trail;}
      else if(t.nodeValue!==o)t.nodeValue=o;
    });
    root.querySelectorAll&&root.querySelectorAll('[placeholder],[title]').forEach(function(e){
      ['placeholder','title'].forEach(function(a){
        var v=e.getAttribute(a);if(!v)return;
        if(!e.__o)e.__o={};if(!(a in e.__o))e.__o[a]=v;
        var o=e.__o[a];
        if(lang==='ar'){e.setAttribute(a,o);return;}
        var tv=tr(o.trim());e.setAttribute(a,tv!==null?tv:o);
      });
    });
  }
  function apply(l){
    if(l&&LANGS.some(function(x){return x[0]===l;}))lang=l;
    applying=true;
    var h=document.documentElement;
    h.setAttribute('lang',lang);h.setAttribute('dir',lang==='ar'?'rtl':'ltr');
    document.body.classList.toggle('lang-ltr',lang!=='ar');
    walk(document.body);
    applying=false;
  }
  function boot(){
    try{lang=localStorage.getItem('falak_lang')||'ar';}catch(e){lang='ar';}
    var sel=document.getElementById('falakLang');
    if(sel){sel.value=lang;sel.addEventListener('change',function(){try{localStorage.setItem('falak_lang',sel.value);}catch(e){}apply(sel.value);});}
    apply(lang);
    var t=null;
    new MutationObserver(function(){if(applying)return;clearTimeout(t);t=setTimeout(function(){apply(lang);},60);}).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
  return {apply:apply,tr:tr,dict:dict,langs:LANGS,get lang(){return lang;}};
})();
