/* عرض مكتبة المؤقتين المغاربة والقرويين داخل قسم «مكتبة الدراسة» */
(function () {
  'use strict';
  var Z = 1;
  function $(i) { return document.getElementById(i); }
  function esc(s) { var _x = String(s == null ? '' : s); try{ if(window.I18N&&I18N.tr){ var _t = I18N.tr(_x); if(_t!==null) _x = _t; } }catch(e){} s = _x; return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chip(t) { return '<span class="libchip">' + esc(t) + '</span>'; }

  function libTr(box){
    try{
      if(!box||!window.I18N||!I18N.tr)return;
      var els=box.querySelectorAll('*');
      for(var i=0;i<els.length;i++){
        var el=els[i];
        if(el.children.length)continue;
        var t=(el.textContent||'').trim();
        if(!t||t.length<2)continue;
        var v=I18N.tr(t);
        if(v!==null&&v!==undefined&&v!==''&&v!==t){el.textContent=v;}
      }
    }catch(e){}
  }
  window.libTranslate=function(){libTr(document.getElementById('libSources'));};
  function entryHtml(e) {
    var h = '<div class="libcard">'
      + '<div class="libt">' + esc(e.title) + '</div>'
      + '<div class="libm">' + esc(e.author) + ' · ' + esc(e.type) + ' · الصفحة: ' + esc(e.page) + '</div>'
      + '<blockquote class="libq">«' + esc(e.quote) + '»</blockquote>'
      + '<div class="libs">' + e.supports.map(chip).join(' ') + '</div>'
      + (e.note ? '<div class="libn">' + esc(e.note) + '</div>' : '');
    var btns = [];
    if (e.img) btns.push('<button type="button" class="libb" data-libview="' + esc(e.id) + '">افتح صفحة المصدر</button>');
    if (e.link) btns.push('<a class="libb" href="' + esc(e.link) + '" target="_blank" rel="noopener">' + esc(e.linkLabel || 'افتح الرابط') + '</a>');
    if (e.download && LIB.book.file) btns.push('<a class="libb" href="' + esc(LIB.book.file) + '" target="_blank" rel="noopener" download>تحميل الكتاب (PDF)</a>');
    if (btns.length) h += '<div class="libbtns">' + btns.join('') + '</div>';
    return h + '</div>';
  }

  window.libRender = function () {
    var box = $('libSources');
    if (!box || !window.LIB) return;
    if (box.getAttribute('data-done')) return;
    box.setAttribute('data-done', '1');
    var h = '<h3 class="libh">مكتبة المؤقتين المغاربة والقرويين</h3>'
      + '<p class="libintro">مداخل مرتبة بثلاث طبقات للدراسة النظرية. كل مقتطف منسوخ حرفيًا من مصدره، وكل رقم صفحة هو رقم الصفحة المطبوع في النسخة المتاحة. ما لم نتحقق منه لا نضعه.</p>';
    LIB.layers.forEach(function (L) {
      h += '<div class="liblayer"><div class="liblh">' + esc(L.name) + '</div><div class="libld">' + esc(L.desc) + '</div>';
      L.entries.forEach(function (e) { h += entryHtml(e); });
      h += '</div>';
    });
    h += '<div class="libpending"><b>ما لم يتحقق بعد:</b> ' + esc(LIB.pending) + '</div>';
    box.innerHTML = h;
    libTr(box);
    if (!document.getElementById('libView')) {
      var v = document.createElement('div');
      v.id = 'libView'; v.className = 'libview';
      v.innerHTML = '<div class="libvbar"><button type="button" id="libVz" class="libvb">تصغير −</button><button type="button" id="libVzp" class="libvb">تكبير +</button><a id="libVopen" class="libvb" href="#" target="_blank" rel="noopener">فتح الأصل</a><button type="button" id="libVclose" class="libvb libvx">إغلاق ✕</button></div><div class="libvbody" id="libVbody"></div>';
      document.body.appendChild(v);
    }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-libview]');
      if (b) { window.libOpen(b.getAttribute('data-libview')); }
    });
    $('libVclose').onclick = window.libClose;
    $('libVz').onclick = function () { window.libZoom(-1); };
    $('libVzp').onclick = function () { window.libZoom(1); };
  };

  function find(id) {
    var out = null;
    LIB.layers.forEach(function (L) { L.entries.forEach(function (e) { if (e.id === id) out = e; }); });
    return out;
  }

  window.libOpen = function (id) {
    var e = find(id); if (!e) return;
    if (!document.getElementById('libView') && window.libRender) window.libRender();
    var v = $('libView'), body = $('libVbody'), open = $('libVopen');
    if (!v || !body) return;
    Z = 1;
    if (e.img) {
      body.innerHTML = '<img id="libVimg" src="' + esc(e.img) + '" alt="صفحة ' + esc(e.page) + '" style="width:100%;display:block">';
      body.scrollTop = 0;
      open.style.display = '';
      open.href = e.img;
    } else {
      body.innerHTML = '<div class="libvtext"><div class="libm">' + esc(e.author) + ' · ' + esc(e.title) + '</div><blockquote class="libq">«' + esc(e.quote) + '»</blockquote>' + (e.note ? '<div class="libn">' + esc(e.note) + '</div>' : '') + (e.link ? '<p><a class="libb" href="' + esc(e.link) + '" target="_blank" rel="noopener">' + esc(e.linkLabel || 'افتح الرابط') + '</a></p>' : '') + '<p class="libm">لا يوجد ملف صفحة لهذا المدخل.</p></div>';
      open.style.display = 'none';
    }
    v.style.display = 'block';
  };
  window.libClose = function () { var v = $('libView'); if (v) v.style.display = 'none'; };
  window.libZoom = function (d) {
    var im = $('libVimg'); if (!im) return;
    Z = Math.max(0.6, Math.min(4, Z * (d > 0 ? 1.3 : 1 / 1.3)));
    im.style.width = Math.round(Z * 100) + '%';
  };
})();
