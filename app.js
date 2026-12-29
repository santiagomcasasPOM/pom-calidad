// POM Living | Calidad & Operaciones · App del equipo
(function () {
  var $app = document.getElementById('app');
  var LOGO = 'icons/logo-claro.png';
  var S = { usuario: null, cache: {}, urls: [], nuevas: [] };
  var ACT = {};          // acciones de botones: data-act="nombre"
  var IN = {};           // cambios de campos: data-in="nombre"
  var DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  var DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  // ---------- utilidades ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function deISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function hoy() { return iso(new Date()); }
  function sumar(s, n) { var d = deISO(s); d.setDate(d.getDate() + n); return iso(d); }
  function fechaCorta(s) { var d = deISO(s); return DIAS[d.getDay()].toLowerCase() + ' ' + d.getDate() + ' ' + MESES[d.getMonth()]; }
  function fechaLarga(s) { var d = deISO(s); var t = DIAS_L[d.getDay()]; return t.charAt(0).toUpperCase() + t.slice(1) + ' ' + d.getDate() + ' ' + MESES[d.getMonth()]; }
  function horaAhora() { var d = new Date(); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function hm(isoStr) { if (!isoStr) return '—'; var d = new Date(isoStr); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function objURL(blob) { if (!blob) return ''; var u = URL.createObjectURL(blob); S.nuevas.push(u); return u; }
  function limpiarURLs() { S.urls.forEach(function (u) { URL.revokeObjectURL(u); }); S.urls = S.nuevas; S.nuevas = []; }
  function ir(h) { if (location.hash === h) render(); else location.hash = h; }
  function toast(t) {
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }
  // Diálogo propio (los navegadores dentro de otras apps bloquean prompt/confirm)
  function dialogo(o) {
    return new Promise(function (res) {
      var bg = document.createElement('div');
      bg.style.cssText = 'position:fixed;inset:0;background:rgba(31,31,29,.55);z-index:30;display:flex;align-items:flex-end;justify-content:center';
      bg.innerHTML = '<div role="dialog" aria-modal="true" style="background:var(--sascab);width:100%;max-width:480px;padding:20px 18px 22px;display:flex;flex-direction:column;gap:12px;border-top:2px solid var(--cenote)">' +
        '<span style="font-size:17px;font-weight:500">' + esc(o.titulo) + '</span>' + (o.texto ? '<span class="muted" style="white-space:pre-line">' + esc(o.texto) + '</span>' : '') +
        (o.campo ? '<input class="fld" id="dlgIn" placeholder="' + esc(o.placeholder || '') + '">' : '') +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sec2" id="dlgNo">' + esc(o.cancelar || 'Cancelar') + '</button><button class="btn" id="dlgSi">' + esc(o.aceptar || 'Aceptar') + '</button></div></div>';
      document.body.appendChild(bg);
      var inp = bg.querySelector('#dlgIn'); if (inp) setTimeout(function () { inp.focus(); }, 50);
      function fin(v) { bg.remove(); res(v); }
      bg.querySelector('#dlgNo').onclick = function () { fin(null); };
      bg.querySelector('#dlgSi').onclick = function () { fin(inp ? (inp.value.trim() || (o.opcional ? '' : null)) : true); };
      bg.onclick = function (e) { if (e.target === bg) fin(null); };
      if (inp) inp.onkeydown = function (e) { if (e.key === 'Enter') fin(inp.value.trim() || null); };
    });
  }
  var ICON = {
    hoy: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>',
    sem: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="4" y="5" width="16" height="15"/><path d="M4 9h16M8 3v4M16 3v4"/></svg>',
    rep: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M14.5 5.5a4 4 0 0 0 4.9 4.9L11 18.8 7.2 15l8.4-8.4"/><path d="M4 20l3.2-3.2"/></svg>',
    ind: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 20h16"/><rect x="5" y="12" width="3" height="6"/><rect x="10.5" y="7" width="3" height="11"/><rect x="16" y="10" width="3" height="8"/></svg>',
    pago: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="6" width="18" height="12"/><circle cx="12" cy="12" r="2.5"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    cam: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
  };

  // ---------- cámara: solo foto nueva, comprimida y con marca de fecha ----------
  var $cam = document.createElement('input');
  $cam.type = 'file'; $cam.accept = 'image/*'; $cam.setAttribute('capture', 'environment'); $cam.className = 'hidden';
  document.body.appendChild($cam);
  var alFoto = null;
  $cam.addEventListener('change', function () {
    var f = $cam.files && $cam.files[0]; $cam.value = '';
    if (!f || !alFoto) return;
    var cb = alFoto; alFoto = null;
    procesarFoto(f, cb.marca).then(function (blob) { return cb.fn(blob, { galeria: false, indice: 0, fecha: Date.now() }); }).catch(function () { toast('No se pudo leer la foto. Intenta de nuevo.'); });
  });
  // Galería del teléfono: una o varias fotos a la vez. La marca de fecha usa la fecha real de la foto, no la de hoy.
  var $gal = document.createElement('input');
  $gal.type = 'file'; $gal.accept = 'image/*'; $gal.multiple = true; $gal.className = 'hidden';
  document.body.appendChild($gal);
  var alGal = null;
  $gal.addEventListener('change', function () {
    var fs = Array.prototype.slice.call($gal.files || []); $gal.value = '';
    if (!fs.length || !alGal) return;
    var cb = alGal; alGal = null;
    fs.reduce(function (p, f, i) {
      return p.then(function () {
        return procesarFoto(f, cb.marca, f.lastModified || Date.now()).then(function (blob) { return cb.fn(blob, { galeria: true, indice: i, fecha: f.lastModified || Date.now() }); })
          .catch(function () { toast('No se pudo leer una de las fotos.'); });
      });
    }, Promise.resolve());
  });
  // Pregunta de dónde viene la foto. multi = se pueden elegir varias de la galería.
  function tomarFoto(marca, fn, multi) {
    var bg = document.createElement('div');
    bg.style.cssText = 'position:fixed;inset:0;background:rgba(31,31,29,.55);z-index:30;display:flex;align-items:flex-end;justify-content:center';
    bg.innerHTML = '<div role="dialog" aria-modal="true" style="background:var(--sascab);width:100%;max-width:480px;padding:20px 18px 22px;display:flex;flex-direction:column;gap:10px;border-top:2px solid var(--cenote)">' +
      '<span style="font-size:17px;font-weight:500">Agregar foto</span>' +
      (multi ? '<span class="muted">Puedes elegir varias fotos de la galería a la vez. Sugerimos de 3 a 4 por espacio.</span>' : '') +
      '<button class="btn" id="foCam" type="button">Tomar foto ahora</button><button class="btn sec2" id="foGal" type="button">Elegir de la galería</button><button class="btn sec2" id="foNo" type="button" style="border:0">Cancelar</button></div>';
    document.body.appendChild(bg);
    function cierra() { bg.remove(); }
    bg.querySelector('#foCam').onclick = function () { cierra(); alFoto = { marca: marca, fn: fn }; $cam.click(); };
    bg.querySelector('#foGal').onclick = function () { cierra(); alGal = { marca: marca, fn: fn }; $gal.multiple = !!multi; $gal.click(); };
    bg.querySelector('#foNo').onclick = cierra;
    bg.addEventListener('click', function (ev) { if (ev.target === bg) cierra(); });
  }
  function procesarFoto(file, marca, cuando) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var max = 1280, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
        var d = cuando ? new Date(cuando) : new Date(), txt = d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear() + ' · ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') + (cuando ? ' · galería' : '') + (marca ? ' · ' + marca : '');
        var fs = Math.max(16, Math.round(c.width / 40));
        x.font = fs + 'px sans-serif'; var tw = x.measureText(txt).width;
        x.fillStyle = 'rgba(31,31,29,.72)'; x.fillRect(0, c.height - fs * 1.8, tw + fs * 1.2, fs * 1.8);
        x.fillStyle = '#FAF8F3'; x.fillText(txt, fs * 0.6, c.height - fs * 0.55);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(); };
      img.src = u;
    });
  }

  // ---------- borrador del servicio (se guarda en el teléfono) ----------
  function borrador(codigo) {
    return Store.get('borrador:' + codigo).then(function (b) {
      return b || { iniciado: null, espacios: {}, huesped: [], maximas: [], quien: null, reportes: [] };
    });
  }
  function guardar(codigo, b) { return Store.set('borrador:' + codigo, b); }
  // El checklist viene armado del servidor (pestaña "Checklist Plantillas"); si no, se arma con la plantilla base.
  // Refresh y Check-in usan siempre la revisión corta de la app (mismos espacios, pocos puntos).
  function cksDe(sv) {
    if (Checklists.esAreas(sv.tipo)) return Checklists.armar([], sv.tipo);
    if (sv._cks && sv._cksTipo === sv.tipo) return sv._cks;
    var cks = null;
    if (Checklists.esCorto(sv.tipo)) {
      var esp = (sv.espacios && sv.espacios.length ? sv.espacios : (sv.checklist || []).map(function (c) { return { id: c.id, nombre: c.nombre }; })).filter(function (e) { return e.id !== 'INS'; });
      if (esp.length) cks = Checklists.armar(esp, sv.tipo);
    }
    if (!cks) cks = sv.checklist && sv.checklist.length ? sv.checklist : Checklists.armar(sv.espacios || [], sv.tipo);
    cks = Checklists.sumarInsumos(cks, sv.tipo);
    try { Object.defineProperty(sv, '_cks', { value: cks, writable: true, configurable: true }); Object.defineProperty(sv, '_cksTipo', { value: sv.tipo, writable: true, configurable: true }); } catch (e) {}
    return cks;
  }
  function espacioListo(e, ck) {
    if (!e || !e.foto) return false;
    if (iaBloquea(e)) return false;
    return ck.puntos.every(function (p) { var r = (e.puntos || {})[p.id]; return r && (r.estado === 'ok' || (r.estado === 'mal' && malCompleto(r))); });
  }
  // Falla o daño: comentario + foto obligatoria. Faltante (no hay jabón, papel…): comentario + quién lo repone; la foto es opcional.
  function malCompleto(r) { return r.tipo && r.comentario && r.comentario.trim().length > 2 && (r.tipo === 'faltante' ? !!r.quien : !!r.foto); }
  function iaCriticos(e) { return e && e.ia && e.ia.findings ? e.ia.findings.filter(function (f) { return f.severity === 'CRITICAL'; }) : []; }
  function iaBloquea(e) { return iaCriticos(e).length > 0 && !(e.justificacion && e.justificacion.trim().length > 4); }
  function contarListos(sv, b) {
    var cks = cksDe(sv);
    return cks.filter(function (ck) { return espacioListo(b.espacios[ck.id], ck); }).length;
  }

  // Servicios terminados en este teléfono (por si el cierre aún está en la cola sin señal)
  function marcarTerminados(lista) {
    return Store.get('terminados').then(function (t) {
      t = t || {};
      lista.forEach(function (sv) { if (t[sv.codigo] && sv.estado !== 'REALIZADO' && sv.estado !== 'REVISAR') sv.estado = 'REALIZADO'; });
      return lista;
    });
  }

  // ---------- piezas comunes ----------
  // Tema Caliza / Noche: el botón muestra a cuál se cambia. Se recuerda en localStorage ('pom-tema').
  function etqTema() { return document.documentElement.getAttribute('data-tema') === 'noche' ? 'Caliza' : 'Noche'; }
  function top(opts) {
    if (opts && opts.back) {
      return '<header class="top"><button class="back" data-act="atras" data-h="' + esc(opts.back) + '" aria-label="Volver">' + ICON.back + '</button>' +
        '<div class="grow"><span class="t1 sup">' + esc(opts.sup || '') + '</span><span style="font-size:15px">' + esc(opts.titulo || '') + '</span></div>' + (opts.der || '') + '</header>';
    }
    var u = S.usuario || {};
    return '<header class="top"><a href="#/hoy" aria-label="Ir al inicio" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;color:inherit;text-decoration:none"><img src="' + LOGO + '" alt="POM Living"><div class="grow"><span class="t1">POM Living</span><span class="t2">Calidad &amp; Operaciones</span></div></a>' +
      '<button class="tbtn" data-act="tema" type="button">' + etqTema() + '</button>' +
      '<button class="avatar" data-act="cuenta" aria-label="' + esc(u.nombre || 'Cuenta') + '">' + esc(u.iniciales || '·') + '</button></header>';
  }
  function avisos() {
    var h = '';
    if (API.demo) h += '<div class="banner demo">Modo demostración: datos de ejemplo, nada se envía.</div>';
    if (!navigator.onLine) h += '<div class="banner off">Sin señal. Todo se guarda en el teléfono y se envía al volver la conexión.</div>';
    else if (S.pend) h += bannerCola();
    return h;
  }
  // Banner de envíos: dice qué se está subiendo y cuánto falta, con una barra de avance.
  function bannerCola() {
    var e = API.colaEstado ? API.colaEstado() : { total: 0 }, n = S.pend;
    var txt = e.total ? 'Subiendo ' + Math.min(e.hecho + 1, e.total) + ' de ' + e.total + ' · ' + e.que + '…' : 'Pendiente de enviar: ' + n + (n > 1 ? ' envíos' : ' envío') + '. Se manda sola en cuanto haya conexión.';
    var pct = e.total ? Math.round(100 * e.hecho / e.total) : 0;
    return '<div class="banner off" id="bannerCola" style="display:flex;flex-direction:column;gap:6px"><span>' + esc(txt) + '</span>' + (e.total ? '<div class="bar" style="background:rgba(0,0,0,.08)"><i style="width:' + Math.max(6, pct) + '%"></i></div>' : '') + '</div>';
  }
  // Algunas personas no ven montos ni la sección Mi pago (campo "Ver pagos" en Usuarios).
  function esCoord() { return !!S.usuario && S.usuario.rol === 'coordinador'; }
  function verPagos() { return !S.usuario || S.usuario.verPagos !== false; }
  function tabs(on) {
    var t = [['#/hoy', 'hoy', 'Hoy'], ['#/semana', 'sem', 'Semana'], ['#/reportar', 'rep', 'Reportar'], ['#/indicadores', 'ind', 'Indicadores']];
    if (verPagos() && S.usuario.rol !== 'coordinador') t.push(['#/pago', 'pago', 'Mi pago']);
    return '<nav class="tabs" style="grid-template-columns:repeat(' + t.length + ',1fr)">' + t.map(function (x) { return '<a href="' + x[0] + '" class="' + (on === x[1] ? 'on' : '') + '">' + ICON[x[1]] + '<span>' + x[2] + '</span></a>'; }).join('') + '</nav>';
  }
  // n8n puede mandar la llegada como hora ("15:00") o solo como sí/no (true, "Si"). Nunca se muestra "true".
  // La hora puede venir sola ("15:00") o dentro de una fecha con hora ("2026-12-22T15:00").
  function horaLlegada(v) { var m = /(?:^|[T\s])(\d{1,2}):(\d{2})/.exec(typeof v === 'string' ? v.trim() : ''); return m ? m[1].padStart(2, '0') + ':' + m[2] : ''; }
  function soloFecha(v) { var m = /^(\d{4}-\d{2}-\d{2})/.exec(typeof v === 'string' ? v.trim() : ''); return m ? m[1] : ''; }
  // Fecha de la llegada: la que manda n8n (llegadaFecha), la de una fecha con hora, el día relativo (hoy / mañana) o la del servicio.
  function fechaLlegada(sv) { return soloFecha(sv.llegadaFecha) || soloFecha(sv.llegada) || (sv.llegadaDia === 'hoy' ? hoy() : sv.llegadaDia === 'mañana' ? sumar(hoy(), 1) : '') || sv.fechaISO || ''; }
  function fechaSalida(sv) { return soloFecha(sv.salidaFecha) || soloFecha(sv.salida) || sv.fechaISO || ''; }
  // Salida de arrendatarios: solo en servicios con Check-out y cuando hay hora.
  // Si Rentals no capturó la hora, se muestra la estándar marcada «est.» (llegada 15:00, salida 11:00).
  var HORA_LLEGADA_EST = '15:00', HORA_SALIDA_EST = '11:00';
  function tieneSalida(sv) { return !!sv && /Check-out/i.test(sv.tipo || ''); }
  function tieneLlegada(sv) { var v = sv && sv.llegada; return v === true || /^(true|s[ií])$/i.test(String(v == null ? '' : v).trim()) || !!horaLlegada(v); }
  function diaLlegada(sv) { return sv.llegadaDia || (sv.fechaISO === hoy() ? 'hoy' : ''); }
  // «hoy 22 dic», «mañana 23 dic» o «mié 23 dic».
  function fechaRel(f) { var d = deISO(f), c = d.getDate() + ' ' + MESES[d.getMonth()]; return f === hoy() ? 'hoy ' + c : f === sumar(hoy(), 1) ? 'mañana ' + c : fechaCorta(f); }
  function textoLlegada(sv) { var f = fechaLlegada(sv), h = horaLlegada(sv.llegada); return 'Llegada' + (f ? ' ' + fechaRel(f) : '') + ' · ' + (h || HORA_LLEGADA_EST + ' (est.)'); }
  function textoSalida(sv) { var f = fechaSalida(sv), h = horaLlegada(sv.salida); return 'Salida arrendatarios' + (f ? ' ' + fechaRel(f) : '') + ' · ' + (h || HORA_SALIDA_EST + ' (est.)'); }
  function etiqueta(sv) {
    var h = '';
    if (tieneSalida(sv)) h += '<span class="tag salida">' + esc(textoSalida(sv)) + '</span>';
    if (tieneLlegada(sv)) h += '<span class="tag llegada">' + esc(textoLlegada(sv)) + '</span>';
    if (sv.cambio) h += '<span class="tag ' + (sv.cambio === 'Nuevo' ? 'nuevo' : (sv.cambio === 'Cancelado' ? 'cancel' : 'cambio')) + '">' + esc(sv.cambio) + (sv.visto ? '' : ' · sin ver') + '</span>';
    return h;
  }
  function estadoPill(sv) {
    var m = { 'PROGRAMADO': ['Programado', ''], 'EN CURSO': ['En curso', 'curso'], 'REALIZADO': ['Terminado', 'hecho'], 'REVISAR': ['En revisión', 'revisar'], 'CANCELADO': ['Cancelado', ''] }[sv.estado] || [sv.estado, ''];
    return '<span class="pill ' + m[1] + '">' + esc(m[0]) + '</span>';
  }
  // Cada pantalla recuerda dónde quedó: al volver, aparece en el mismo lugar; al repintarse, no salta arriba.
  var POS = {}, ultimaPintada = '';
  window.addEventListener('scroll', function () { POS[location.hash || '#/hoy'] = window.scrollY; }, { passive: true });
  function pinta(html) {
    window.__pomOK = true; limpiarURLs();
    var h = location.hash || '#/hoy', y = h === ultimaPintada ? window.scrollY : (POS[h] || 0);
    $app.innerHTML = html; window.scrollTo(0, y); ultimaPintada = h;
    if (html.indexOf('<nav class="tabs"') >= 0) insertarCurso();
    if (S.buscar && /^#\/semana/.test(h)) filtrarBusqueda();
  }
  function cargando() { window.__pomOK = true; $app.innerHTML = top() + '<div class="cargando" role="status" aria-live="polite"><div class="spin"></div><span class="muted">Cargando…</span></div>'; }
  function error(e) {
    if (e && e.sesion) { salir(); return; }
    var porque = !e || (!e.status && !(e instanceof TypeError) && !/fetch|network|abort/i.test(String(e.message || e.name || '')))
      ? 'La app no pudo leer la respuesta del servidor' + (e && e.message ? ' (' + e.message + ')' : '') + '. Avísale a Santiago o a Alfonso.'
      : motivoError(e);
    try { console.error('[POM] Error al cargar', location.hash, e); } catch (x) {}
    pinta(top() + avisos() + '<main><div class="card"><b>No se pudo cargar.</b><span class="muted">' + esc(porque) + ' Lo que ya capturaste está guardado en el teléfono.</span><button class="btn" data-act="recargar">Reintentar</button></div></main>' + tabs(''));
  }

  // ---------- entrar con correo ----------
  function vistaLogin(paso, email) {
    pinta('<div class="center">' +
      '<div style="background:var(--obs);padding:20px;display:flex;align-items:center;gap:14px;border-bottom:1px solid var(--laton)"><img src="' + LOGO + '" alt="" style="width:44px;height:44px;object-fit:contain"><div style="display:flex;flex-direction:column;gap:4px;color:#FAF8F3"><span class="t1" style="font-family:var(--etq);letter-spacing:.2em;font-size:12px">POM LIVING</span><span style="font-size:14px;color:#CFCCC2">Calidad &amp; Operaciones</span></div></div>' +
      '<h1 class="disp">Entrar</h1>' +
      (paso === 2
        ? '<div class="card" style="border-top:2px solid var(--cenote);gap:6px" role="status"><span style="font-size:15px;font-weight:500">✓ Código enviado</span><span style="font-size:14px">Lo mandamos a <b>' + esc(email) + '</b>. Suele llegar en menos de un minuto.</span><span class="muted" style="font-size:13px">Si no lo ves, revisa Spam o Promociones. Solo llega si el correo está dado de alta.' + (API.demo ? ' En demostración, cualquier código de 6 dígitos funciona.' : '') + '</span></div>' +
          '<label class="f"><span class="lbl">Código de 6 dígitos</span><input class="fld" id="fCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" data-in="codigo" style="font-size:22px;letter-spacing:.3em;text-align:center"></label>' +
          '<button class="btn" id="btnEntrar" data-act="verificar" data-email="' + esc(email) + '">Entrar</button>' +
          '<button class="btn sec2" id="btnReenviar" data-act="reenviar" data-email="' + esc(email) + '" disabled>Reenviar código en 60 s</button><button class="btn sec2" data-act="loginOtro" style="border:0">Usar otro correo</button>'
        : '<p class="muted" style="margin:0">Escribe el correo con el que te dieron de alta. No necesitas contraseña.</p>' +
          '<label class="f"><span class="lbl">Correo</span><input class="fld" id="fEmail" type="email" autocomplete="email" placeholder="nombre@correo.com" value="' + esc(email || '') + '"></label>' +
          '<button class="btn" id="btnCodigo" data-act="enviarCodigo">Recibir código</button>') +
      (API.demo ? '<div class="banner demo">Modo demostración</div>' : '') + '</div>');
    if (paso === 2) {
      var inp = document.getElementById('fCodigo'); if (inp) setTimeout(function () { inp.focus(); }, 80);
      cuentaReenvio(60);
    }
  }
  var reenvioTimer = null;
  function cuentaReenvio(seg) {
    clearInterval(reenvioTimer);
    reenvioTimer = setInterval(function () {
      var b = document.getElementById('btnReenviar'); if (!b) return clearInterval(reenvioTimer);
      seg--; if (seg > 0) { b.textContent = 'Reenviar código en ' + seg + ' s'; return; }
      clearInterval(reenvioTimer); b.disabled = false; b.textContent = 'Reenviar código';
    }, 1000);
  }
  function ocupado(id, texto) {
    var b = document.getElementById(id); if (!b) return function () {};
    var antes = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin chico" aria-hidden="true"></span>' + esc(texto);
    return function () { var x = document.getElementById(id); if (x) { x.disabled = false; x.innerHTML = antes; } };
  }
  IN.codigo = function (d, el) {
    el.value = String(el.value).replace(/[^0-9]/g, '').slice(0, 6);
    if (el.value.length === 6) { var b = document.getElementById('btnEntrar'); if (b && !b.disabled) b.click(); }
  };
  ACT.reenviar = function (d) {
    var listo = ocupado('btnReenviar', 'Enviando…');
    API.enviarCodigo(d.email).then(function () { toast('Te mandamos un código nuevo.'); var b = document.getElementById('btnReenviar'); if (b) { b.disabled = true; } cuentaReenvio(60); })
      .catch(function () { listo(); toast('No se pudo enviar. Revisa tu señal.'); });
  };
  ACT.enviarCodigo = function () {
    var email = (document.getElementById('fEmail').value || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('Revisa el correo.');
    var listo = ocupado('btnCodigo', 'Enviando código…');
    API.enviarCodigo(email).then(function () { vistaLogin(2, email); }).catch(function () { listo(); toast('No se pudo enviar. Revisa tu señal e intenta de nuevo.'); });
  };
  ACT.verificar = function (d) {
    var c = (document.getElementById('fCodigo').value || '').trim();
    if (!/^[0-9]{6}$/.test(c)) return toast('El código tiene 6 dígitos.');
    var listo = ocupado('btnEntrar', 'Entrando…');
    API.verificarCodigo(d.email, c).then(function (r) {
      S.usuario = r.usuario; API.sesion(r);
      return Store.set('sesion', r);
    }).then(function () { ir('#/hoy'); }).catch(function () { listo(); toast('El código no es válido o venció. Pide uno nuevo si hace falta.'); });
  };
  ACT.loginOtro = function () { vistaLogin(1); };
  ACT.cuenta = function () { ir('#/cuenta'); };
  // Mi cuenta: datos de la persona y un diagnóstico simple (versión, conexión y cuánto tardó cada llamada a n8n).
  function vistaCuenta() {
    var u = S.usuario || {}, reg = API.registro ? API.registro() : [], ce = API.colaEstado ? API.colaEstado() : {};
    var sw = !('serviceWorker' in navigator) ? 'no disponible' : navigator.serviceWorker.controller ? 'activa' : 'instalándose';
    var filas = reg.map(function (x) {
      var mal = typeof x.estado !== 'number' || x.estado >= 400, lento = x.ms > 8000;
      return '<div class="row" style="font-size:13px;padding:4px 0;border-bottom:1px solid var(--piedra)"><span>' + esc(x.hora) + ' · ' + esc(x.path) + '</span><span style="color:' + (mal ? 'var(--palo)' : lento ? 'var(--laton)' : 'inherit') + '">' + (x.ms / 1000).toFixed(1) + ' s · ' + esc(String(x.estado)) + '</span></div>';
    }).join('') || '<span class="muted">Todavía no hubo llamadas en esta sesión.</span>';
    pinta(top({ back: '#/hoy', sup: 'Mi cuenta', titulo: u.nombre || 'Mi cuenta' }) + avisos() + '<main>' +
      '<div class="card" style="gap:4px"><span>' + esc(nombreEquipo(u.equipo || '')) + '</span><span class="muted">' + esc(u.email || '') + '</span></div>' +
      '<section class="sec"><span class="lbl">Diagnóstico</span><div class="card" style="gap:2px;font-size:13px">' +
      '<div class="row"><span>Versión</span><span>' + esc(VERSION) + '</span></div>' +
      '<div class="row"><span>Copia en el teléfono</span><span>' + esc(sw) + '</span></div>' +
      '<div class="row"><span>Conexión</span><span>' + (navigator.onLine ? 'con señal' : 'sin señal') + '</span></div>' +
      '<div class="row"><span>Envíos pendientes</span><span>' + (S.pend || 0) + (ce.total ? ' (subiendo)' : '') + '</span></div>' +
      '</div><span class="lbl" style="margin-top:12px;display:block">Últimas llamadas al sistema</span><div class="card" style="gap:0">' + filas + '</div>' +
      '<span class="muted" style="font-size:12px">Si algo anda lento o falla, mándale una captura de esta pantalla a coordinación.</span></section>' +
      '<button class="btn sec2" data-act="reparar" style="margin-top:8px">Reparar la app (vuelve a bajar sus archivos)</button>' +
      '<button class="btn sec2" data-act="salir" style="margin-top:8px">Cerrar sesión</button></main>' + tabs(''));
  }
  ACT.salir = function () { dialogo({ titulo: 'Cerrar sesión', texto: 'Para volver a entrar vas a necesitar un código nuevo por correo.', aceptar: 'Cerrar sesión', cancelar: 'Volver' }).then(function (ok) { if (ok) salir(); }); };
  ACT.reparar = function () { if (window.pomReparar) window.pomReparar(); else location.reload(); };
  function salir() { Store.del('sesion'); API.sesion(null); S.usuario = null; ir('#/login'); }

  // ---------- Hoy ----------
  // "Te quedan 2 de 5": servicios del día que faltan terminar.
  function quedanHtml(activos) {
    var total = activos.length, quedan = activos.filter(function (x) { return x.estado !== 'REALIZADO'; }).length;
    if (!total) return '<b>0</b><span>servicios hoy</span>';
    if (!quedan) return '<b>✓</b><span>' + total + ' de ' + total + ' terminados</span>';
    return '<b>' + quedan + ' de ' + total + '</b><span>te ' + (quedan === 1 ? 'queda' : 'quedan') + ' hoy</span>';
  }
  // Avisos de coordinación (Refresh por aprobar, tarifas): se guardan 10 min y nunca frenan la pantalla.
  var AVISOS_HOY = { t: 0, h: '' };
  function avisosHoy() {
    if (Date.now() - AVISOS_HOY.t < 10 * 60000) return Promise.resolve(AVISOS_HOY.h);
    return Promise.all([conTope(avisoAprobar(), 10000), conTope(avisoTarifas(), 10000)]).then(function (a) { AVISOS_HOY = { t: Date.now(), h: a.join('') }; return AVISOS_HOY.h; });
  }
  // Hoy abre al instante con la última copia guardada y se actualiza sola cuando llega la nueva.
  function vistaHoy() {
    var d = hoy(), ruta = location.hash || '#/hoy', fresco = false, mostrado = null;
    var sigue = function () { return (location.hash || '#/hoy') === ruta; };
    API.planGuardado(d, d).then(function (c) {
      if (fresco || !sigue()) return;
      if (c) { mostrado = JSON.stringify(c.servicios || []); hoyPintar(c, d, c._edad > 60000); } else cargando();
      return c && c._edad <= 60000 ? 'reciente' : null;
    }).then(function (rec) { if (rec) return; return API.plan(d, d); }).then(function (r) {
      if (!r) return;
      fresco = true; if (!sigue()) return;
      var nuevo = JSON.stringify(r.servicios || []);
      if (mostrado === nuevo) { var a = document.getElementById('actualizando'); if (a) a.remove(); return; }
      var y = mostrado ? window.scrollY : 0;
      return hoyPintar(r, d, false).then(function () { if (y) window.scrollTo(0, y); });
    }).catch(function (e) {
      if (mostrado && !(e && e.sesion)) { var a = document.getElementById('actualizando'); if (a) a.textContent = 'Sin conexión: mostrando lo último guardado'; return; }
      error(e);
    });
    avisosHoy().then(function (h) { var el = document.getElementById('avisosHoy'); if (el) el.innerHTML = h; });
  }
  function hoyPintar(r, d, deCopia) {
    var aviso = '<div id="avisosHoy">' + AVISOS_HOY.h + '</div>';
    return marcarTerminados(r.servicios).then(function (lista) {
      var ss = lista.sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; });
      return Promise.all(ss.map(function (sv) { return borrador(sv.codigo).then(function (b) { sv._b = b; return sv; }); }));
    }).then(function (ss) {
      var activos = ss.filter(function (x) { return x.estado !== 'CANCELADO'; });
      var llegan = activos.filter(function (x) { return tieneLlegada(x) && diaLlegada(x) === 'hoy'; }).length;
      var tarifas = activos.map(function (x) { return x.tarifa; });
      var cobro = tarifas.every(function (t) { return typeof t === 'number'; }) && tarifas.length ? '$' + tarifas.reduce(function (a, b) { return a + b; }, 0).toLocaleString('es-MX') : '$ —';
      var lista = ss.map(function (sv) {
        var tot = cksDe(sv).length, listos = contarListos(sv, sv._b);
        var progreso = sv._b.iniciado && sv.estado !== 'REALIZADO' ? '<div class="row" style="padding-top:2px"><div class="bar"><i style="width:' + Math.round(100 * listos / Math.max(1, tot)) + '%"></i></div><span class="muted" style="font-size:12px">' + listos + ' de ' + tot + ' espacios</span></div>' : '';
        return '<a class="card" href="#/s/' + esc(sv.codigo) + '"><div class="row"><span class="muted">' + esc(sv.inicio) + ' – ' + esc(sv.fin) + '</span>' + estadoPill(sv._b.iniciado && sv.estado === 'PROGRAMADO' ? Object.assign({}, sv, { estado: 'EN CURSO' }) : sv) + '</div>' +
          '<span class="prop">' + esc(sv.propiedad) + '</span><div class="wrap"><span class="tag tipo">' + esc(sv.tipo) + '</span>' + (esCoord() && sv.equipo ? '<span class="tag">' + esc(sv.equipo === 'Kaoba Team' ? 'K Team' : sv.equipo) + '</span>' : '') + etiqueta(sv) + '</div>' + progreso + '</a>';
      }).join('') || '<div class="card"><span class="muted">No tienes servicios hoy.</span></div>';
      pinta(top() + avisos() + '<main><div class="head"><span class="lbl">' + esc(fechaLarga(d)) + ' · ' + esc(nombreEquipo(S.usuario.equipo)) + '</span><h1 class="disp">Hoy</h1>' + (deCopia ? '<span class="muted" id="actualizando" style="font-size:12px">Actualizando…</span>' : '') + '</div>' +
        '<div class="kpis"' + (verPagos() ? '' : ' style="grid-template-columns:1fr 1fr"') + '><div>' + quedanHtml(activos) + '</div><div><b>' + llegan + '</b><span>llegan hoy</span></div>' + (verPagos() ? '<div><b>' + cobro + '</b><span>' + (esCoord() ? 'costo externo hoy' : 'a cobrar hoy') + '</span></div>' : '') + '</div>' +
        (esCoord() ? '<button class="btn" data-act="nuevoServicio" style="margin-bottom:4px">+ Nuevo servicio</button>' : '') + aviso + lista + '</main>' + tabs('hoy'));
    }).catch(error);
  }

  // ---------- Semana ----------
  // Mi semana: 7 días por defecto; con "Ver 7 días más" se amplía a 14. La elección queda recordada en el teléfono.
  function diasVista() { try { return localStorage.getItem('pom.semana14') === '1' ? 14 : 7; } catch (x) { return 7; } }
  // Pestañas de Semana (Próximos | Pasados) y buscador de propiedad. El buscador filtra lo que ya está en pantalla, sin pedir nada a n8n.
  function cabezaSemana(cual) {
    return '<div class="seg" role="group" aria-label="Qué servicios ver" style="margin-bottom:12px"><button data-act="semVista" data-v="prox" class="' + (cual === 'prox' ? 'on' : '') + '" aria-pressed="' + (cual === 'prox') + '">Próximos</button><button data-act="semVista" data-v="pasados" class="' + (cual === 'pasados' ? 'on' : '') + '" aria-pressed="' + (cual === 'pasados') + '">Pasados · 30 días</button></div>' +
      '<input class="fld" type="search" data-in="buscar" placeholder="Buscar propiedad…" value="' + esc(S.buscar || '') + '" style="margin-bottom:6px" autocomplete="off">';
  }
  ACT.semVista = function (d) { ir(d.v === 'pasados' ? '#/semana?v=pasados' : '#/semana'); };
  var sinTildes = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function filtrarBusqueda() {
    var q = sinTildes(S.buscar).trim(), main = document.querySelector('main'); if (!main) return;
    main.querySelectorAll('a.card[href^="#/s/"]').forEach(function (a) { a.style.display = !q || sinTildes(a.textContent).indexOf(q) >= 0 ? '' : 'none'; });
    main.querySelectorAll('section.sec').forEach(function (s) { var cs = s.querySelectorAll('a.card[href^="#/s/"]'); if (!cs.length) return; var vis = [].some.call(cs, function (a) { return a.style.display !== 'none'; }); s.style.display = vis ? '' : 'none'; });
    var nada = document.getElementById('sinResultados');
    var hay = [].some.call(main.querySelectorAll('a.card[href^="#/s/"]'), function (a) { return a.style.display !== 'none'; });
    if (q && !hay && !nada) main.insertAdjacentHTML('beforeend', '<div class="card" id="sinResultados"><span class="muted">No hay servicios de esa propiedad en estos días.</span></div>');
    if ((!q || hay) && nada) nada.remove();
  }
  IN.buscar = function (d, el) { S.buscar = el.value; filtrarBusqueda(); };

  // Pasados: los últimos 30 días, del más reciente al más viejo, con filtro Todos / Hechos / Sin cerrar.
  function vistaPasados(q) {
    var fin = sumar(hoy(), -1), ini = sumar(hoy(), -30), f = q.f || 'todos', ruta = location.hash, mostrado = null;
    var sigue = function () { return location.hash === ruta; };
    var pintar = function (r) {
      var lista = (r.servicios || []).filter(function (x) {
        if (x.estado === 'CANCELADO' && f !== 'todos') return false;
        if (f === 'hechos') return x.estado === 'REALIZADO';
        if (f === 'abiertos') return x.estado === 'EN CURSO' || x.estado === 'PROGRAMADO' || x.estado === 'REVISAR';
        return x.estado !== 'CANCELADO';
      });
      var porDia = {}; lista.forEach(function (x) { (porDia[x.fechaISO] = porDia[x.fechaISO] || []).push(x); });
      var abiertos = (r.servicios || []).filter(function (x) { return x.estado === 'EN CURSO' || x.estado === 'PROGRAMADO'; }).length;
      var chip = function (v, t) { return '<button data-act="pasFiltro" data-v="' + v + '" class="' + (f === v ? 'on' : '') + '" aria-pressed="' + (f === v) + '">' + t + '</button>'; };
      var estadoTag = function (e) { return e === 'REALIZADO' ? '<span class="tag nuevo">Hecho</span>' : e === 'EN CURSO' ? '<span class="tag cambio">Empezado, sin cerrar</span>' : e === 'PROGRAMADO' ? '<span class="tag cancel">No se hizo en la app</span>' : '<span class="tag">' + esc(e) + '</span>'; };
      var grupos = Object.keys(porDia).sort().reverse().map(function (fd) {
        return '<section class="sec"><span class="lbl">' + esc(fechaLarga(fd)) + '</span>' + porDia[fd].sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; }).map(function (sv) {
          return '<a class="card" href="#/s/' + esc(sv.codigo) + '" style="display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px"><span class="muted">' + esc(sv.inicio) + '</span><div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-size:15px;font-weight:500">' + esc(sv.propiedad) + '</span><div class="wrap"><span class="tag tipo">' + esc(sv.tipo) + '</span>' + (esCoord() && sv.equipo ? '<span class="tag">' + esc(sv.equipo === 'Kaoba Team' ? 'K Team' : sv.equipo) + '</span>' : '') + estadoTag(sv.estado) + '</div></div></a>';
        }).join('') + '</section>';
      }).join('') || '<div class="card"><span class="muted">No hay servicios con este filtro en los últimos 30 días.</span></div>';
      pinta(top() + avisos() + '<main>' + cabezaSemana('pasados') +
        '<div class="opt" style="margin:8px 0 4px">' + chip('todos', 'Todos') + chip('hechos', 'Hechos') + chip('abiertos', 'Sin cerrar' + (abiertos ? ' (' + abiertos + ')' : '')) + '</div>' +
        (abiertos && f !== 'abiertos' ? '<span class="muted" style="font-size:13px">Hay ' + abiertos + ' servicio' + (abiertos > 1 ? 's' : '') + ' sin cerrar: no entran en la liquidación hasta que se cierren.</span>' : '') +
        grupos + '</main>' + tabs('sem'));
    };
    API.planGuardado(ini, fin).then(function (c) {
      if (!sigue()) return 'fuera';
      if (c) { mostrado = JSON.stringify(c.servicios || []); pintar(c); if (c._edad <= 300000) return 'reciente'; } else cargando();
    }).then(function (x) { if (x) return; return API.plan(ini, fin); }).then(function (r) {
      if (!r || !sigue() || mostrado === JSON.stringify(r.servicios || [])) return;
      pintar(r);
    }).catch(function (e) { if (mostrado && !(e && e.sesion)) return; error(e); });
  }
  ACT.pasFiltro = function (d) { ir('#/semana?v=pasados&f=' + d.v); };

  // Semana abre al instante con la copia guardada; si tiene menos de 2 min (por ejemplo, al tocar otro día) no vuelve a pedir a n8n.
  function vistaSemana(q) {
    var n14 = diasVista(), ini = hoy(), fin = sumar(ini, n14 - 1), sel = q.d || null, corte = sumar(ini, 7);
    var ruta = location.hash, mostrado = null, sigue = function () { return location.hash === ruta; };
    API.planGuardado(ini, fin).then(function (c) {
      if (!sigue()) return 'fuera';
      if (c) { mostrado = JSON.stringify(c.servicios || []); semanaPintar(c); if (c._edad <= 120000) return 'reciente'; } else cargando();
    }).then(function (x) { if (x) return; return API.plan(ini, fin); }).then(function (r) {
      if (!r || !sigue() || mostrado === JSON.stringify(r.servicios || [])) return;
      var y = mostrado ? window.scrollY : 0; semanaPintar(r); if (y) window.scrollTo(0, y);
    }).catch(function (e) { if (mostrado && !(e && e.sesion)) return; error(e); });
    function semanaPintar(r) {
      var porDia = {};
      r.servicios.forEach(function (x) { (porDia[x.fechaISO] = porDia[x.fechaISO] || []).push(x); });
      function tira(desde) {
        var h = '';
        for (var i = 0; i < 7; i++) {
          var f = sumar(desde, i), dd = deISO(f), n = (porDia[f] || []).filter(function (x) { return x.estado !== 'CANCELADO'; }).length;
          h += '<button data-act="dia" data-d="' + f + '" class="' + (sel === f ? 'on' : '') + '"><small>' + DIAS[dd.getDay()] + '</small><b>' + dd.getDate() + '</b><i>' + (n || '') + '</i></button>';
        }
        return '<div class="days">' + h + '</div>';
      }
      var tiras = tira(ini);
      if (n14 === 14) tiras += '<span class="lbl" style="display:block;margin:14px 0 6px">Semana siguiente</span>' + tira(corte);
      var fechas = Object.keys(porDia).sort().filter(function (f) { return !sel || f === sel; });
      var separado = false;
      var grupos = fechas.map(function (f) {
        var sep = '';
        if (n14 === 14 && !sel && f >= corte && !separado) {
          separado = true;
          sep = '<div class="sec" style="border-top:1px solid var(--piedra);padding-top:14px"><span class="lbl">Semana siguiente</span><span class="muted" style="display:block;font-size:13px">Lo que sigue puede cambiar con nuevas reservas.</span></div>';
        }
        return sep + '<section class="sec"><span class="lbl">' + esc(fechaLarga(f)) + '</span>' + porDia[f].sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; }).map(function (sv) {
          return '<a class="card" href="#/s/' + esc(sv.codigo) + '" style="display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px"><span class="muted">' + esc(sv.inicio) + '</span><div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-size:15px;font-weight:500">' + esc(sv.propiedad) + '</span><div class="wrap"><span style="font-size:12px;color:var(--cenote-osc)">' + esc(sv.tipo) + '</span>' + etiqueta(sv) + '</div></div></a>';
        }).join('') + '</section>';
      }).join('') || '<div class="card"><span class="muted">Sin servicios en estos días.</span></div>';
      if (n14 === 14 && !sel && !separado) grupos += '<div class="sec" style="border-top:1px solid var(--piedra);padding-top:14px"><span class="lbl">Semana siguiente</span><span class="muted" style="display:block;font-size:14px">Todavía no hay servicios programados. Se irán sumando con las nuevas reservas.</span></div>';
      var ampliar = n14 === 14
        ? '<button class="btn sec2" data-act="semanaDias" data-v="7" style="margin-top:18px">Volver a 7 días</button>'
        : '<button class="btn sec2" data-act="semanaDias" data-v="14" style="margin-top:18px">Ver 7 días más →</button>';
      pinta(top() + avisos() + '<main>' + cabezaSemana('prox') +
        (esCoord() ? '<button class="btn" data-act="nuevoServicio"' + (sel ? ' data-d="' + esc(sel) + '"' : '') + ' style="margin:4px 0 8px">+ Nuevo servicio' + (sel ? ' para el ' + esc(fechaCorta(sel)) : '') + '</button>' : '') +
        '<div class="head"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="lbl">Próximos ' + n14 + ' días · ' + esc(S.usuario.equipo) + '</span><button data-act="semanaDias" data-v="' + (n14 === 14 ? '7' : '14') + '" style="background:none;border:0;padding:6px 0;color:var(--cenote-osc);font-size:13px;text-decoration:underline">' + (n14 === 14 ? 'Ver 7 días' : 'Ver 14 días') + '</button></div><h1 class="disp">' + (n14 === 14 ? 'Mis 2 semanas' : 'Mi semana') + '</h1></div>' + tiras + grupos + ampliar + '</main>' + tabs('sem'));
    }
  }
  ACT.semanaDias = function (d) {
    try { if (d.v === '14') localStorage.setItem('pom.semana14', '1'); else localStorage.removeItem('pom.semana14'); } catch (x) {}
    if (d.v === '7') { var q = parseQ(); if (q.d && q.d >= sumar(hoy(), 7)) return ir('#/semana'); }
    render(); window.scrollTo(0, 0);
  };
  ACT.dia = function (d) { var q = parseQ(); ir(q.d === d.d ? '#/semana' : '#/semana?d=' + d.d); };

  // ---------- Tarjeta de servicio ----------
  function vistaServicio(codigo) {
    cargando();
    Promise.all([API.servicio(codigo).then(function (x) { return marcarTerminados([x]).then(function (l) { return l[0]; }); }), borrador(codigo)]).then(function (r) {
      var sv = r[0], b = r[1]; S.cache[codigo] = sv;
      if (sv.cambio && !sv.visto) { API.evento(codigo, 'visto'); sv.visto = true; }
      var quien = sinCoord(b.quien || sv.quienTrabajo || []);
      var base = sinCoord(esCoord() ? (sv.miembrosEquipo || MIEMBROS_EQUIPO[sv.equipo] || []) : (S.usuario.miembros || []));
      var miembros = base.concat(quien.filter(function (q) { return base.indexOf(q) < 0; }));
      var cks = cksDe(sv), listos = contarListos(sv, b);
      var accion;
      if (sv.estado === 'CANCELADO') accion = '<button class="btn" disabled>Servicio cancelado</button>';
      else if (sv.estado === 'REALIZADO' || sv.estado === 'REVISAR') accion = '<button class="btn" disabled>Servicio terminado</button>';
      else if (esExterno(sv.equipo) && esCoord()) {
        // Antes del día: lo principal es mandarle el servicio; desde el día del servicio: cerrarlo con sus fotos.
        var wa = 'https://wa.me/' + telWa(sv.proveedorTelefono) + '?text=' + encodeURIComponent(textoWhatsApp(sv)), antes = sv.fechaISO > hoy();
        accion = antes
          ? '<a class="btn" target="_blank" rel="noopener" href="' + wa + '">Enviar el servicio por WhatsApp</a><a class="btn sec2" href="#/cierre-externo/' + esc(codigo) + '">Cerrar servicio externo</a>'
          : '<a class="btn" href="#/cierre-externo/' + esc(codigo) + '">Cerrar servicio externo</a><a class="btn sec2" target="_blank" rel="noopener" href="' + wa + '">Reenviar por WhatsApp</a>';
      }
      else if (/^inventario$/i.test(sv.tipo || '')) accion = '<a class="btn" href="#/inventario/' + esc(codigo) + '">Hacer inventario</a>';
      else if (!b.iniciado) accion = '<button class="btn" data-act="iniciar" data-c="' + esc(codigo) + '">Iniciar servicio</button>';
      else if (listos >= cks.length) accion = '<a class="btn" href="#/fin/' + esc(codigo) + '">Revisión final y terminar</a>';
      else accion = '<a class="btn" href="#/c/' + esc(codigo) + '/' + primerPendiente(sv, b) + '">Continuar checklist · ' + listos + ' de ' + cks.length + '</a>';
      pinta(top({ back: '#/hoy', sup: sv.codigo, titulo: 'Tarjeta de servicio', der: sv.carpeta ? '<a href="' + esc(sv.carpeta) + '" target="_blank" rel="noopener" style="color:#FAF8F3;font-size:13px">Drive</a>' : '' }) + avisos() +
        '<main style="padding-bottom:150px"><div class="head"><span class="lbl">' + esc(sv.tipo) + ' · Tamaño ' + esc(sv.tamano || '—') + ' · ' + esc(sv.tipoProp || '') + '</span><h1 class="disp" style="font-size:32px;line-height:38px">' + esc(sv.propiedad) + '</h1><div class="wrap" style="padding-top:4px">' + etiqueta(sv) + (b.iniciado ? '<span class="tag nuevo">En curso desde ' + hm(b.iniciado) + '</span>' : '') + '</div></div>' +
        '<div class="kpis" style="grid-template-columns:' + (verPagos() ? '1fr 1fr' : '1fr') + '"><div style="border-top:0"><span class="lbl">Horario</span><span style="font-size:15px;color:var(--tinta)">' + esc(fechaCorta(sv.fechaISO)) + ' · ' + esc(sv.inicio) + ' – ' + esc(sv.fin) + '</span>' + (esCoord() && editable(sv) ? '<a href="#/editar/' + esc(codigo) + '" style="font-size:13px;color:var(--cenote);text-decoration:underline;padding-top:2px">' + (esExterno(sv.equipo) ? 'Cambiar fecha, horario o equipo' : 'Cambiar fecha u horario') + '</a>' : puedeMover(sv) ? '<a href="#/mover/' + esc(codigo) + '" style="font-size:13px;color:var(--cenote);text-decoration:underline;padding-top:2px">Cambiar fecha u hora</a>' : '') + '</div>' + (verPagos() ? '<div style="border-top:0"><span class="lbl">' + (esCoord() ? 'Costo del servicio' : 'Tu pago') + '</span><span style="font-size:15px;color:var(--tinta)">' + (esExterno(sv.equipo) ? (sv.costoExterno ? '$' + Number(sv.costoExterno).toLocaleString('es-MX') + ' MXN · externo' : 'Costo por acordar') : (typeof sv.tarifa === 'number' ? '$' + sv.tarifa.toLocaleString('es-MX') + ' MXN' : 'Tarifa pendiente')) + '</span></div>' : '') + '</div>' +
        (sv.nota ? '<section class="sec"><span class="lbl">Nota del coordinador</span><p class="card" style="margin:0;font-size:15px;line-height:22px">' + esc(sv.nota) + '</p></section>' : '') +
        '<section class="sec"><span class="lbl">Acceso</span><span class="muted">Consultar el canal seguro. La app no guarda códigos.</span></section>' +
        (esExterno(sv.equipo) ? '<section class="sec"><span class="lbl">Proveedor externo</span><span class="muted">' + esc(nombreEquipo(sv.equipo).replace('Externo · ', '')) + ' no usa la app. Mándale el servicio por WhatsApp y, al terminar, ciérralo con sus fotos.</span>' + (quien.length && esCoord() ? '<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px"><span class="muted">Todavía figuran en «¿Quién trabajó?»: ' + esc(quien.join(', ')) + '. Si lo hizo el proveedor, quítalas para que no se les liquide.</span><button class="btn sec2" data-act="quienVaciar" data-c="' + esc(codigo) + '">Quitar del servicio</button></div>' : '') + '</section>' : '<section class="sec"><span class="lbl">¿Quién trabajó?</span><div class="chips">' + miembros.map(function (m) { var on = quien.indexOf(m) >= 0; return '<button class="chip ' + (on ? '' : 'off') + '" data-act="quien" data-c="' + esc(codigo) + '" data-n="' + esc(m) + '" aria-pressed="' + on + '">' + esc(m) + '</button>'; }).join('') + '<button class="chip off" data-act="quienOtro" data-c="' + esc(codigo) + '">+ Otra persona</button></div></section>') +
        (sv.hallazgos && sv.hallazgos.length ? '<section class="sec"><span class="lbl">Últimos hallazgos de esta propiedad</span><div class="list">' + sv.hallazgos.map(function (h) { return '<div><div style="font-size:14px">' + esc(h.texto) + '</div><div class="muted" style="font-size:12px">' + esc(h.detalle) + '</div></div>'; }).join('') + '</div></section>' : '') +
        '</main><div class="foot">' + accion + (esExterno(sv.equipo) && esCoord() && sv.estado !== 'REALIZADO' && sv.estado !== 'CANCELADO' ? '' : esCoord() && editable(sv) ? '<a class="btn sec2" href="#/editar/' + esc(codigo) + '">Editar fecha, horario o equipo</a>' : '<a class="btn sec2" href="#/reportar?s=' + esc(codigo) + '">Reportar mantenimiento o faltante</a>') + '</div>');
    }).catch(error);
  }
  // Servicios iniciados y sin terminar: se ven arriba en cada sección para volver a ellos.
  function enCurso() {
    return API.plan(sumar(hoy(), -1), hoy()).then(function (r) { return marcarTerminados(r.servicios || []); }).then(function (lista) {
      var ss = lista.filter(function (x) { return x.estado !== 'CANCELADO' && x.estado !== 'REALIZADO'; });
      return Promise.all(ss.map(function (sv) { return borrador(sv.codigo).then(function (b) { return { sv: sv, b: b }; }); }));
    }).then(function (l) { return l.filter(function (x) { return x.b.iniciado; }); }).catch(function () { return []; });
  }
  function bannerCurso(l) {
    return l.map(function (x) {
      var cks = []; try { cks = cksDe(x.sv); } catch (e) {}
      var listos = cks.filter(function (c) { return espacioListo(x.b.espacios[c.id], c); }).length, idx = 0;
      try { idx = primerPendiente(x.sv, x.b); } catch (e) {}
      return '<a class="card curso" href="#/c/' + esc(x.sv.codigo) + '/' + idx + '"><span class="lbl">Trabajo en curso</span><span class="prop">' + esc(x.sv.propiedad) + '</span>' +
        '<span class="muted">Iniciado ' + hm(x.b.iniciado) + (cks.length ? ' · ' + listos + ' de ' + cks.length + ' espacios' : '') + ' · Continuar →</span></a>';
    }).join('');
  }
  function insertarCurso() {
    enCurso().then(function (l) {
      var m = document.querySelector('nav.tabs') && document.querySelector('main');
      if (!l.length || !m || m.querySelector('.card.curso')) return;
      m.insertAdjacentHTML('afterbegin', bannerCurso(l));
    });
  }
  ACT.salirCurso = function () { toast('Guardado en trabajo en curso. Puedes volver cuando quieras.'); ir('#/hoy'); };
  function primerPendiente(sv, b) {
    var cks = cksDe(sv);
    for (var i = 0; i < cks.length; i++) if (!espacioListo(b.espacios[cks[i].id], cks[i])) return i;
    return 0;
  }
  ACT.iniciar = function (d) {
    borrador(d.c).then(function (b) {
      b.iniciado = new Date().toISOString();
      return guardar(d.c, b);
    }).then(function () { API.evento(d.c, 'iniciar'); ir('#/c/' + d.c + '/0'); });
  };
  // "¿Quién trabajó?" es solo para el equipo que hizo la limpieza: nunca coordinación.
  var MIEMBROS_EQUIPO = { 'Limpi-Ar': ['Lucero', 'Gisella', 'Sofía'], 'Kaoba Team': ['Guadalupe', 'Jesica'] };
  function esNombreCoord(n) { return /^\s*(alfonso|santiago|serena)\b/i.test(n || '') || /sof[ií]a\s+alcaraz/i.test(n || '') || /pom-rentals\.com/i.test(n || ''); }
  function sinCoord(l) { return (l || []).filter(function (n) { return n && !esNombreCoord(n); }); }
  ACT.quienVaciar = function (d) {
    return borrador(d.c).then(function (b) { b.quien = []; return guardar(d.c, b).then(function () { API.quienTrabajo(d.c, []); toast('Listo: ya no figuran en este servicio.'); render(); }); });
  };
  ACT.quien = function (d) {
    borrador(d.c).then(function (b) {
      var sv = S.cache[d.c] || {}, q = sinCoord(b.quien || sv.quienTrabajo || []), i = q.indexOf(d.n);
      if (i >= 0) q.splice(i, 1); else q.push(d.n);
      b.quien = q; return guardar(d.c, b).then(function () { API.quienTrabajo(d.c, q); render(); });
    });
  };
  ACT.quienOtro = function (d) {
    dialogo({ titulo: '¿Quién más trabajó?', campo: true, placeholder: 'Nombre', aceptar: 'Agregar' }).then(function (n) { if (!n) return;
    if (esNombreCoord(n)) return toast('Coordinación no se anota en ¿Quién trabajó?: solo quien hizo la limpieza.');
    borrador(d.c).then(function (b) {
      var sv = S.cache[d.c] || {}, q = sinCoord(b.quien || sv.quienTrabajo || []); if (q.indexOf(n) < 0) q.push(n);
      b.quien = q; return guardar(d.c, b).then(function () { API.quienTrabajo(d.c, q); render(); });
    }); });
  };

  // ---------- Checklist por espacio ----------
  function vistaChecklist(codigo, idx) {
    var sv = S.cache[codigo];
    var cargar = sv ? Promise.resolve(sv) : API.servicio(codigo).then(function (x) { S.cache[codigo] = x; return x; });
    Promise.all([cargar, borrador(codigo)]).then(function (r) {
      sv = r[0]; var b = r[1];
      var cks = cksDe(sv); idx = Math.max(0, Math.min(cks.length - 1, idx));
      var ck = cks[idx], e = b.espacios[ck.id] || { puntos: {} }, ultimo = idx === cks.length - 1;
      var pasos = cks.map(function (c, i) { return '<i class="' + (i === idx ? 'now' : (espacioListo(b.espacios[c.id], c) ? 'ok' : '')) + '"></i>'; }).join('');
      var master = (sv.espacios[idx] || {}).master;
      var fotos = '<div class="photos"><div class="ph">' + (master ? '<img src="' + esc(master) + '" alt="">' : '') + '<span>' + (master ? 'Foto de referencia' : 'Sin foto de referencia') + '</span></div>' +
        (e.foto ? '<button class="ph" data-act="foto" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" style="border:0;padding:8px" aria-label="Tomar otra foto"><img src="' + objURL(e.foto) + '" alt="Tu foto de ' + esc(ck.nombre) + '"><span>Tu foto · tocar para repetir</span></button>'
          : '<button class="ph empty" data-act="foto" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '">' + ICON.cam + 'Agregar foto</button>') + '</div>';
      var ia = '';
      if (e.foto) {
        if (e.ia === 'revisando') ia = '<div class="ai"><div class="row" style="justify-content:flex-start"><div class="spin" style="width:20px;height:20px;border-width:2px"></div><p>La IA está revisando la foto… suele tardar entre 5 y 10 segundos.</p></div></div>';
        else if (e.ia === 'diferido') ia = '<div class="ai warn"><span class="lbl" style="color:var(--tinta)">Foto en camino</span><p>La foto quedó guardada y se sube sola. La IA la revisa en cuanto llegue. Puedes seguir con el siguiente espacio.</p></div>';
        else if (e.ia && e.ia.photo_quality && e.ia.photo_quality.status === 'INSUFFICIENT') ia = '<div class="ai warn"><span class="lbl" style="color:var(--tinta)">Foto poco clara</span><p>' + esc(e.ia.photo_quality.reason || 'Vuelve a tomarla con más luz y de frente.') + '</p></div>';
        else if (e.ia && e.ia.findings) {
          var crit = iaCriticos(e), avis = e.ia.findings.filter(function (f) { return f.severity !== 'CRITICAL'; });
          if (crit.length) ia += '<div class="ai crit" role="alert"><span class="lbl" style="color:var(--tinta)">IA · Crítico</span>' + crit.map(function (f) { return '<p>' + esc(f.difference) + '</p>'; }).join('') +
            '<button class="btn osc sm" data-act="foto" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '">Ya lo corregí: tomar otra foto</button>' +
            '<label class="f"><span class="lbl" style="color:var(--tinta)">Si no se puede corregir, explica por qué</span><textarea class="fld" data-in="justif" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" placeholder="Ej. es humedad de la pared, necesita mantenimiento">' + esc(e.justificacion || '') + '</textarea></label></div>';
          if (avis.length) ia += '<div class="ai warn"><span class="lbl" style="color:var(--tinta)">IA · Aviso</span>' + avis.map(function (f) { return '<p>' + esc(f.difference) + '</p>'; }).join('') + '<span class="muted">Puedes corregirlo y tomar otra foto, o seguir.</span></div>';
          if (!crit.length && !avis.length) ia = '<div class="ai"><span class="lbl" style="color:var(--tinta)">IA · Revisado</span><p>Sin diferencias con el estándar.</p></div>';
        }
      }
      var puntos = ck.puntos.map(function (p) {
        var r = (e.puntos || {})[p.id] || {};
        var det = '';
        if (r.estado === 'mal') {
          det = '<div class="detail"><div class="opt"><button data-act="pTipo" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="falla" class="' + (r.tipo === 'falla' ? 'on' : '') + '">Falla o daño</button><button data-act="pTipo" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="faltante" class="' + (r.tipo === 'faltante' ? 'on' : '') + '">Faltante</button></div>' +
            (r.tipo === 'faltante' ? '<span class="muted">¿Quién lo repone?</span><div class="opt"><button data-act="pQuien" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="yo" class="' + (r.quien === 'yo' ? 'on' : '') + '">Lo compro yo</button><button data-act="pQuien" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="ops" class="' + (r.quien === 'ops' ? 'on' : '') + '">Que lo compre Operaciones</button></div>' : '') +
            '<textarea class="fld" style="min-height:60px" data-in="pCom" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" placeholder="Qué pasa (obligatorio)">' + esc(r.comentario || '') + '</textarea>' +
            '<div class="row" style="justify-content:flex-start">' + (r.foto ? '<img class="thumb" src="' + objURL(r.foto) + '" alt="">' : '') + '<button class="btn sec2 sm" data-act="pFoto" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '">' + ICON.cam + (r.foto ? 'Repetir foto' : r.tipo === 'faltante' ? 'Foto (opcional)' : 'Foto (obligatoria)') + '</button></div></div>';
        }
        return '<div class="item"><div class="row"><div><span style="font-size:15px;line-height:20px">' + esc(p.nombre) + '</span>' + (p.nota ? '<span class="muted" style="font-size:12px">' + esc(p.nota) + '</span>' : '') + '</div>' +
          '<button class="ck ' + (r.estado === 'ok' ? 'ok' : '') + '" data-act="pMarca" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="ok" aria-label="Revisado" aria-pressed="' + (r.estado === 'ok') + '">✓</button>' +
          '<button class="ck ' + (r.estado === 'mal' ? 'mal' : '') + '" data-act="pMarca" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-p="' + esc(p.id) + '" data-v="mal" aria-label="Hay un problema" aria-pressed="' + (r.estado === 'mal') + '">✕</button></div>' + det + '</div>';
      }).join('');
      var faltan = [];
      if (!e.foto) faltan.push('la foto del espacio');
      if (iaBloquea(e)) faltan.push('resolver o explicar el crítico');
      var sinMarca = ck.puntos.filter(function (p) { return !((e.puntos || {})[p.id] || {}).estado; }).length;
      if (sinMarca) faltan.push(sinMarca + ' punto' + (sinMarca > 1 ? 's' : '') + ' por marcar');
      var incompletos = ck.puntos.filter(function (p) { var r = (e.puntos || {})[p.id]; return r && r.estado === 'mal' && !malCompleto(r); }).length;
      if (incompletos) faltan.push('completar ' + incompletos + ' problema' + (incompletos > 1 ? 's' : ''));
      var listo = !faltan.length;
      pinta('<header class="top" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row" style="justify-content:flex-start;gap:10px"><button class="back" data-act="atras" data-h="#/s/' + esc(codigo) + '" aria-label="Volver">' + ICON.back + '</button><div class="grow"><span class="t1 sup">Espacio ' + (idx + 1) + ' de ' + cks.length + '</span><span style="font-size:15px">' + esc(sv.propiedad) + '</span></div><button class="tbtn" data-act="salirCurso" type="button">Guardar y salir</button></div><div class="progress" style="grid-template-columns:repeat(' + cks.length + ',1fr)">' + pasos + '</div></header>' + avisos() +
        '<main style="padding-bottom:130px"><h1 class="disp">' + esc(ck.nombre) + '</h1>' + fotos + ia + extrasHtml(codigo, ck, e) +
        '<section class="sec"><span class="lbl">Revisión final · marca cada punto</span><div class="list">' + puntos + '</div>' +
        '<button class="btn sec2 sm" style="align-self:flex-start" data-act="todoOk" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '">Marcar lo que falta como ✓</button></section>' +
        (idx > 0 ? '<a href="#/c/' + esc(codigo) + '/' + (idx - 1) + '" class="muted">← Espacio anterior</a>' : '') + '</main>' +
        '<div class="foot"><button class="btn" data-act="siguiente" data-c="' + esc(codigo) + '" data-i="' + idx + '" ' + (listo ? '' : 'disabled') + '>' + (ultimo ? 'Revisión final' : 'Siguiente: ' + esc(cks[idx + 1].nombre)) + '</button><span class="muted">' + (listo ? 'Todo se guarda en el teléfono aunque no haya señal.' : 'Falta: ' + esc(faltan.join(' · ')) + '.') + '</span></div>');
    }).catch(error);
  }
  function conEspacio(c, eid, fn) {
    return borrador(c).then(function (b) { var e = b.espacios[eid] = b.espacios[eid] || { puntos: {} }; e.puntos = e.puntos || {}; fn(e, b); return guardar(c, b); });
  }
  // ---------- Más fotos por espacio ----------
  // La primera foto del espacio es la que revisa la IA contra la foto de referencia (una sola revisión por espacio).
  // Las demás (hasta completar MAX_FOTOS) son evidencia: se guardan en la carpeta del servicio sin pasar por la IA.
  var MAX_FOTOS = 30;   // sin tope pensado para el equipo; 30 solo cuida la memoria del teléfono. Se sugieren 3 a 4 por espacio.
  function extrasHtml(codigo, ck, e) {
    if (!e.foto) return '';
    var ex = (e.extras || []).filter(function (x) { return !x.quitada; }), total = 1 + ex.length;
    return '<section class="sec" style="gap:8px"><div class="row"><span class="lbl">Más fotos (opcional)</span><span class="muted" style="font-size:12px;white-space:nowrap">' + total + (total === 1 ? ' foto' : ' fotos') + ' · sugeridas 3 a 4</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' +
      ex.map(function (x) {
        return '<button data-act="fotoExtraQuitar" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" data-n="' + x.n + '" aria-label="Quitar foto" style="position:relative;border:0;padding:0;background:none">' +
          '<img src="' + objURL(x.blob) + '" alt="Foto adicional de ' + esc(ck.nombre) + '" style="width:100%;aspect-ratio:1;object-fit:cover;display:block">' +
          '<span style="position:absolute;top:4px;right:4px;background:var(--tinta);color:var(--sobre);border-radius:999px;width:22px;height:22px;font-size:13px;line-height:22px;text-align:center">×</span>' +
          (x.enviada ? '' : '<span style="position:absolute;left:0;right:0;bottom:0;background:rgba(31,31,29,.6);color:var(--sobre);font-size:10px;padding:2px 4px">por enviar</span>') + '</button>';
      }).join('') +
      (total < MAX_FOTOS ? '<button class="ph empty" data-act="fotoExtra" data-c="' + esc(codigo) + '" data-e="' + esc(ck.id) + '" style="aspect-ratio:1;font-size:12px;gap:2px;padding:4px">' + ICON.cam + 'Agregar</button>' : '') +
      '</div><span class="muted" style="font-size:12px">Detalles, rincones o algo que quieras dejar registrado. Puedes elegir varias de la galería. La IA revisa solo la primera foto.</span></section>';
  }
  function datosOrigen(meta) { return { origen_foto: meta && meta.galeria ? 'galeria' : 'camara', fecha_foto: meta && meta.fecha ? new Date(meta.fecha).toISOString() : '' }; }
  function agregarExtra(c, eid, blob, meta) {
    var n, d = { c: c, e: eid };
    return conEspacio(d.c, d.e, function (e) { e.extras = e.extras || []; e.extrasN = (e.extrasN || 0) + 1; n = e.extrasN; e.extras.push({ n: n, blob: blob, enviada: false, galeria: !!(meta && meta.galeria) }); }).then(function () {
      render();
      var sv = S.cache[d.c] || {}, esp = (sv.espacios || []).find(function (x) { return x.id === d.e; }) || {};
      return API.fotoExtra(Object.assign({ codigo_servicio: d.c, property_id: sv.propiedad || '', space_id: d.e, space_name: esp.nombre || d.e, numero: n + 1, accion: 'guardar', usuario_email: S.usuario.email, usuario_nombre: S.usuario.nombre }, datosOrigen(meta)), blob, d.e + '_' + String(n + 1).padStart(2, '0') + '.jpg');
    }).then(function () {
      return conEspacio(d.c, d.e, function (e) { (e.extras || []).forEach(function (x) { if (x.n === n) x.enviada = true; }); });
    }).then(render).catch(function (err) { if (err && err.sesion) return salir(); });
  }
  ACT.fotoExtra = function (d) {
    tomarFoto(d.c, function (blob, meta) { return agregarExtra(d.c, d.e, blob, meta); }, true);
  };
  ACT.fotoExtraQuitar = function (d) {
    dialogo({ titulo: 'Quitar esta foto', texto: 'Deja de contar como evidencia de este espacio.', aceptar: 'Quitar', cancelar: 'Volver' }).then(function (ok) {
      if (!ok) return;
      var n = +d.n;
      conEspacio(d.c, d.e, function (e) { (e.extras || []).forEach(function (x) { if (x.n === n) x.quitada = true; }); }).then(render).then(function () {
        var sv = S.cache[d.c] || {};
        API.fotoExtra({ codigo_servicio: d.c, property_id: sv.propiedad || '', space_id: d.e, numero: n + 1, accion: 'descartar', usuario_email: S.usuario.email }, null, d.e + '_' + String(n + 1).padStart(2, '0') + '.jpg');
      });
    });
  };

  function fotoPrincipal(c, eid, blob, meta) {
    var d = { c: c, e: eid };
    return conEspacio(d.c, d.e, function (e) { e.reintentos = e.foto ? (e.reintentos || 0) + 1 : 0; e.foto = blob; e.ia = 'revisando'; e.justificacion = ''; e.fotoGaleria = !!(meta && meta.galeria); }).then(function () {
      render();
      var sv = S.cache[d.c], esp = (sv.espacios || []).find(function (x) { return x.id === d.e; }) || {};
      return borrador(d.c).then(function (b) {
        var e = b.espacios[d.e];
        return API.validarEspacio(Object.assign({ codigo_servicio: d.c, property_id: sv.propiedad, space_id: d.e, space_name: esp.nombre || d.e, master_url: esp.master || '', tipo_servicio: sv.tipo, reintento: e.reintentos || 0, usuario_email: S.usuario.email, usuario_nombre: S.usuario.nombre }, datosOrigen(meta)), blob);
      });
    }).then(function (res) {
      return conEspacio(d.c, d.e, function (e) { e.ia = res === null ? 'diferido' : res; });
    }).then(render).catch(function (err) {
      if (err && err.sesion) return salir();
      conEspacio(d.c, d.e, function (e) { e.ia = 'diferido'; }).then(render);
    });
  }
  // La primera foto va a la IA; si eligen varias de la galería, las demás pasan como fotos adicionales del espacio.
  ACT.foto = function (d) {
    tomarFoto(d.c, function (blob, meta) { return meta && meta.indice > 0 ? agregarExtra(d.c, d.e, blob, meta) : fotoPrincipal(d.c, d.e, blob, meta); }, true);
  };
  ACT.pMarca = function (d) {
    conEspacio(d.c, d.e, function (e) { var r = e.puntos[d.p] = e.puntos[d.p] || {}; r.estado = r.estado === d.v ? null : d.v; }).then(render);
  };
  ACT.pTipo = function (d) { conEspacio(d.c, d.e, function (e) { e.puntos[d.p].tipo = d.v; }).then(render); };
  ACT.pQuien = function (d) { conEspacio(d.c, d.e, function (e) { e.puntos[d.p].quien = d.v; }).then(render); };
  ACT.pFoto = function (d) { tomarFoto(d.c, function (blob) { conEspacio(d.c, d.e, function (e) { e.puntos[d.p].foto = blob; }).then(render); }); };
  ACT.todoOk = function (d) {
    var sv = S.cache[d.c], ck = cksDe(sv).find(function (x) { return x.id === d.e; });
    conEspacio(d.c, d.e, function (e) { ck.puntos.forEach(function (p) { if (!e.puntos[p.id] || !e.puntos[p.id].estado) e.puntos[p.id] = { estado: 'ok' }; }); }).then(render);
  };
  IN.justif = function (d, el) { conEspacio(d.c, d.e, function (e) { e.justificacion = el.value; }); };
  IN.pCom = function (d, el) { conEspacio(d.c, d.e, function (e) { e.puntos[d.p].comentario = el.value; }); };
  ACT.siguiente = function (d) {
    var sv = S.cache[d.c], i = +d.i, cks = cksDe(sv), ck = cks[i];
    enviarProblemas(d.c, ck).then(function () { ir(i >= cks.length - 1 ? '#/fin/' + d.c : '#/c/' + d.c + '/' + (i + 1)); });
  };
  // Cada ✕ se envía como reporte: falla → Mantenimiento, faltante → Órdenes de Compra.
  function enviarProblemas(c, ck) {
    var sv = S.cache[c];
    return borrador(c).then(function (b) {
      var e = b.espacios[ck.id] || { puntos: {} }, envios = [];
      ck.puntos.forEach(function (p) {
        var r = e.puntos[p.id];
        if (!r || r.estado !== 'mal' || r.enviado) return;
        r.enviado = true;
        b.reportes.push({ espacio: ck.nombre, punto: p.nombre, tipo: r.tipo, quien: r.quien, comentario: r.comentario });
        envios.push(API.reporte({
          property_id: sv.propiedad, area: ck.nombre, description: p.nombre + ': ' + r.comentario,
          priority: r.tipo === 'falla' ? 'INTERMEDIO' : '', tipo: r.tipo === 'falla' ? 'mantenimiento' : 'compra',
          categoria_compra: r.tipo === 'faltante' ? p.nombre : '', compra_a_cargo: r.tipo === 'faltante' ? (r.quien === 'yo' ? 'Equipo' : 'Operaciones POM') : '',
          codigo_servicio: c, origen: 'App Calidad & Operaciones · checklist', supervisor: S.usuario.nombre, reportado_por: S.usuario.email
        }, r.foto));
      });
      return guardar(c, b).then(function () { return Promise.all(envios); });
    });
  }

  // ---------- Terminar servicio ----------
  function vistaCierre(codigo) {
    var sv = S.cache[codigo];
    var cargar = sv ? Promise.resolve(sv) : API.servicio(codigo).then(function (x) { S.cache[codigo] = x; return x; });
    Promise.all([cargar, borrador(codigo)]).then(function (r) {
      sv = r[0]; var b = r[1];
      var cks = cksDe(sv), listos = contarListos(sv, b);
      var totalP = 0, okP = 0, crit = 0;
      cks.forEach(function (ck) { var e = b.espacios[ck.id] || { puntos: {} }; totalP += ck.puntos.length; ck.puntos.forEach(function (p) { if ((e.puntos[p.id] || {}).estado === 'ok') okP++; }); crit += iaCriticos(e).length; });
      var maxOk = Checklists.MAXIMAS.every(function (_, i) { return b.maximas[i]; });
      var huesped = Checklists.conHuespedSaliente(sv.tipo);
      var quien = sinCoord(b.quien || sv.quienTrabajo || []);
      var faltan = [];
      if (listos < cks.length) faltan.push((cks.length - listos) + ' espacio' + (cks.length - listos > 1 ? 's' : '') + ' sin terminar');
      if (!maxOk) faltan.push('confirmar las máximas');
      if (!quien.length) faltan.push('indicar quién trabajó');
      if (sv.fechaISO && sv.fechaISO < hoy() && horasPasado(sv, b).fin <= horasPasado(sv, b).ini) faltan.push('corregir las horas de ese día');
      pinta(top({ back: '#/s/' + codigo, sup: sv.codigo, titulo: sv.propiedad }) + avisos() +
        '<main style="padding-bottom:130px"><div class="head"><span class="lbl">' + esc(sv.tipo) + ' · Revisión final</span><h1 class="disp">Terminar servicio</h1></div>' +
        '<div class="kpis"><div><b>' + listos + '/' + cks.length + '</b><span>espacios listos</span></div><div><b>' + okP + '/' + totalP + '</b><span>puntos con ✓</span></div><div><b>' + crit + '</b><span>críticos explicados</span></div></div>' +
        (b.reportes.length ? '<section class="sec"><span class="lbl">Lo que se reportó</span><div class="list">' + b.reportes.map(function (x) { return '<div><div style="font-size:14px">' + esc(x.espacio + ' · ' + x.punto) + '</div><div class="muted" style="font-size:12px">' + esc(x.tipo === 'falla' ? 'Falla · enviada a Mantenimiento' : ('Faltante · ' + (x.quien === 'yo' ? 'lo compra el equipo' : 'lo compra Operaciones'))) + ' · ' + esc(x.comentario) + '</div></div>'; }).join('') + '</div></section>' : '') +
        (huesped ? '<section class="sec"><span class="lbl">Daños y faltantes del huésped</span>' + (b.huesped.length ? '<div class="list">' + b.huesped.map(function (h) { return '<div class="row" style="justify-content:flex-start;gap:10px">' + (h.foto ? '<img class="thumb" src="' + objURL(h.foto) + '" alt="">' : '') + '<span style="font-size:14px">' + esc(h.texto) + '</span></div>'; }).join('') + '</div>' : '<span class="muted">Si el huésped rompió o se llevó algo, regístralo aquí. Va a la reserva para reclamarlo.</span>') + '<button class="btn sec2 sm" style="align-self:flex-start" data-act="huesped" data-c="' + esc(codigo) + '">+ Agregar daño o faltante</button></section>' : '') +
        (sv.fechaISO && sv.fechaISO < hoy()
          ? '<section class="sec"><span class="lbl">Horario real de ese día · ' + esc(fechaCorta(sv.fechaISO)) + '</span><span class="muted" style="font-size:13px">Este servicio era de un día anterior. Indica a qué hora empezaste y terminaste ese día.</span>' +
            '<div class="row" style="gap:10px;justify-content:flex-start"><label class="f" style="flex:1"><span class="lbl">Empecé</span><input class="fld" type="time" data-in="cierreIni" data-c="' + esc(codigo) + '" value="' + esc(horasPasado(sv, b).ini) + '"></label>' +
            '<label class="f" style="flex:1"><span class="lbl">Terminé</span><input class="fld" type="time" data-in="cierreFin" data-c="' + esc(codigo) + '" value="' + esc(horasPasado(sv, b).fin) + '"></label></div>' +
            (horasPasado(sv, b).fin <= horasPasado(sv, b).ini ? '<span style="color:var(--palo);font-size:13px">La hora de fin tiene que ser después de la de inicio.</span>' : '') + '</section>'
          : '<section class="sec"><span class="lbl">Horario real</span><span style="font-size:15px">Inicio ' + hm(b.iniciado) + ' · Fin ' + horaAhora() + ' <span class="muted">(programado ' + esc(sv.inicio) + ' – ' + esc(sv.fin) + ')</span></span></section>') +
        '<section class="sec"><span class="lbl">¿Quién trabajó?</span><span style="font-size:15px">' + (quien.length ? esc(quien.join(', ')) : '<span class="muted">Nadie marcado</span>') + ' · <a href="#/s/' + esc(codigo) + '">cambiar</a></span></section>' +
        '<section class="sec"><span class="lbl">Máximas generales</span>' + Checklists.MAXIMAS.map(function (m, i) { return '<label class="chk"><input type="checkbox" data-in="maxima" data-c="' + esc(codigo) + '" data-i="' + i + '" ' + (b.maximas[i] ? 'checked' : '') + '>' + esc(m) + '</label>'; }).join('') + '</section></main>' +
        '<div class="foot"><button class="btn" data-act="terminar" data-c="' + esc(codigo) + '" ' + (faltan.length ? 'disabled' : '') + '>Terminar servicio</button><span class="muted">' + (faltan.length ? 'Falta: ' + esc(faltan.join(' · ')) + '.' : 'Se envía aunque no haya señal: queda guardado y sale al volver la conexión.') + '</span></div>');
    }).catch(error);
  }
  // Horas de un servicio de un día anterior: lo que eligió la persona; si no, la hora de inicio guardada de ese día o la programada.
  function horasPasado(sv, b) {
    var iniDia = b.iniciado && String(b.iniciado).slice(0, 10) === sv.fechaISO ? hm(b.iniciado) : '';
    var aHM = function (t) { var m = String(t || '').match(/(\d{1,2}):(\d{2})\s*([ap])?/i); if (!m) return ''; var h = +m[1]; if (m[3]) { if (/p/i.test(m[3]) && h < 12) h += 12; if (/a/i.test(m[3]) && h === 12) h = 0; } return ('0' + h).slice(-2) + ':' + m[2]; };
    return { ini: b.horaIniDia || aHM(iniDia) || aHM(sv.inicio) || '09:00', fin: b.horaFinDia || aHM(sv.fin) || '12:00' };
  }
  IN.cierreIni = function (d, el) { borrador(d.c).then(function (b) { b.horaIniDia = el.value; return guardar(d.c, b); }).then(function () { render(); }); };
  IN.cierreFin = function (d, el) { borrador(d.c).then(function (b) { b.horaFinDia = el.value; return guardar(d.c, b); }).then(function () { render(); }); };
  IN.maxima = function (d, el) { borrador(d.c).then(function (b) { b.maximas[+d.i] = el.checked; return guardar(d.c, b); }).then(function () { render(true); }); };
  ACT.huesped = function (d) {
    dialogo({ titulo: 'Daño o faltante del huésped', texto: 'Después toma una foto como evidencia.', campo: true, placeholder: 'Ej. 2 copas rotas', aceptar: 'Tomar foto' }).then(function (t) {
      if (!t) return;
      tomarFoto(d.c, function (blob) { borrador(d.c).then(function (b) { b.huesped.push({ texto: t, foto: blob }); return guardar(d.c, b); }).then(render); });
    });
  };
  ACT.terminar = function (d) {
    var sv = S.cache[d.c];
    borrador(d.c).then(function (b) {
      var cks = cksDe(sv), archivos = [];
      var checklist = [], resultados = [];
      cks.forEach(function (ck) {
        var e = b.espacios[ck.id] || { puntos: {} };
        ck.puntos.forEach(function (p) { var r = e.puntos[p.id] || {}; checklist.push({ espacio: ck.nombre, punto: p.nombre, estado: r.estado === 'ok' ? 'OK' : (r.tipo === 'faltante' ? 'FALTANTE' : 'FALLA'), comentario: r.comentario || '' }); });
        resultados.push({ space_id: ck.id, fotos: (e.foto ? 1 : 0) + (e.extras || []).filter(function (x) { return !x.quitada; }).length, analysis_status: e.ia && e.ia.analysis_status ? e.ia.analysis_status : 'PENDIENTE', findings: e.ia && e.ia.findings ? e.ia.findings : [], reintentos: e.reintentos || 0, justificacion: e.justificacion || '' });
      });
      b.huesped.forEach(function (h, i) { if (h.foto) archivos.push({ campo: 'huesped_' + i + '_foto', blob: h.foto, nombre: 'huesped_' + i + '.jpg' }); });
      var bloq = resultados.some(function (x) { return x.findings.some(function (f) { return f.severity === 'CRITICAL'; }) && !x.justificacion; });
      var pasado = !!(sv.fechaISO && sv.fechaISO < hoy()), hp = pasado ? horasPasado(sv, b) : null;
      if (pasado && hp.fin <= hp.ini) { toast('La hora de fin tiene que ser después de la de inicio.'); return; }
      return API.cierre({
        codigo_servicio: d.c, property_id: sv.propiedad, tipo_servicio: sv.tipo, equipo: S.usuario.equipo,
        quien_trabajo: sinCoord(b.quien || sv.quienTrabajo || []),
        hora_inicio: pasado ? new Date(sv.fechaISO + 'T' + hp.ini + ':00-05:00').toISOString() : b.iniciado,
        hora_fin: pasado ? new Date(sv.fechaISO + 'T' + hp.fin + ':00-05:00').toISOString() : new Date().toISOString(),
        cerrado_despues: pasado ? 'Cerrado el ' + hoy() + ' (servicio del ' + sv.fechaISO + ')' : '',
        checklist: checklist, resultados_ia: resultados, maximas_confirmadas: true, bloqueante: bloq,
        huesped: b.huesped.map(function (h, i) { return { descripcion: h.texto, foto_campo: 'huesped_' + i + '_foto' }; }), folio_reserva: sv.folioReserva || '',
        usuario_email: S.usuario.email, usuario_nombre: S.usuario.nombre
      }, archivos);
    }).then(function () {
      return Store.get('terminados').then(function (t) { t = t || {}; t[d.c] = Date.now(); return Store.set('terminados', t); });
    }).then(function () { return Store.del('borrador:' + d.c); }).then(function () {
      delete S.cache[d.c]; toast('Servicio terminado. ¡Gracias!'); ir('#/hoy');
    });
  };

  // ---------- Reportar: mantenimiento, faltante o pedir limpieza ----------
  var R = { tipo: 'mant', foto: null };
  function vistaReportar(q) {
    cargando();
    var sv = q.s ? S.cache[q.s] : null;
    API.propiedades().then(function (props) {
      var t = R.tipo, prop = R.prop || (sv && sv.propiedad) || '';
      var areas = sv && sv.espacios ? sv.espacios.map(function (e) { return e.nombre; }) : ['Entrada', 'Sala', 'Cocina', 'Lavandería', 'Recámara', 'Baño', 'Terraza', 'Alberca', 'Exterior', 'Toda la propiedad'];
      var tipos = ['Refresh', 'Check-in', 'Check-out', 'Profunda', 'Especial', 'Check-out + Check-in', 'Limpieza general con huésped'];
      var seg = [['mant', 'Mantenimiento'], ['falt', 'Faltante'], ['limp', 'Pedir limpieza']].map(function (x) { return '<button data-act="rTipo" data-v="' + x[0] + '" class="' + (t === x[0] ? 'on' : '') + '" aria-pressed="' + (t === x[0]) + '">' + x[1] + '</button>'; }).join('');
      var cuerpo = t === 'limp'
        ? '<label class="f"><span class="lbl">Tipo de servicio</span><select class="fld" id="rTipoL">' + tipos.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="f"><span class="lbl">Día</span><input type="date" class="fld" id="rFecha" value="' + sumar(hoy(), 1) + '"></label><label class="f"><span class="lbl">Hora</span><input type="time" class="fld" id="rHora" value="09:00"></label></div>' +
          '<label class="f"><span class="lbl">Notas (opcional)</span><textarea class="fld" id="rDesc"></textarea></label>' +
          '<p class="muted" style="margin:0">Se crea con código QUALI y equipo según la propiedad. Si ese día ya hay una limpieza, tu pedido se suma a esa.</p>'
        : '<label class="f"><span class="lbl">Área</span><select class="fld" id="rArea">' + areas.map(function (a) { return '<option>' + esc(a) + '</option>'; }).join('') + '</select></label>' +
          '<label class="f"><span class="lbl">' + (t === 'falt' ? 'Qué falta' : 'Qué pasa') + '</span><textarea class="fld" id="rDesc" placeholder="' + (t === 'falt' ? 'Ej. 2 rollos de papel, jabón de trastes' : 'Ej. fuga bajo el lavabo, ventilador no enciende') + '"></textarea></label>' +
          (t === 'mant' ? '<label class="f"><span class="lbl">Prioridad</span><select class="fld" id="rPrio"><option>BAJO - LEVE</option><option selected>INTERMEDIO</option><option>URGENTE / GRAVE</option></select></label>' :
            '<div class="sec"><span class="lbl">¿Quién lo repone?</span><div class="opt"><button data-act="rQuien" data-v="yo" class="' + (R.quien === 'yo' ? 'on' : '') + '">Lo compro yo</button><button data-act="rQuien" data-v="ops" class="' + (R.quien === 'ops' ? 'on' : '') + '">Que lo compre Operaciones</button></div><span class="muted">Si lo compras tú: hasta $500 de insumos básicos se aprueba solo. Sube el ticket después de comprar' + (verPagos() ? ' desde Mi pago' : ' o entrégalo a tu equipo') + '.</span></div>') +
          '<div class="row" style="justify-content:flex-start">' + (R.foto ? '<img class="thumb" src="' + objURL(R.foto) + '" alt="">' : '') + '<button class="btn sec2 sm" data-act="rFoto">' + ICON.cam + (R.foto ? 'Repetir foto' : R.tipo === 'falt' ? 'Tomar foto (opcional)' : 'Tomar foto') + '</button></div>';
      pinta(top() + avisos() + '<main style="padding-bottom:150px"><div class="head"><span class="lbl">Reporte rápido' + (sv ? ' · ' + esc(sv.codigo) : '') + '</span><h1 class="disp">Mantenimiento y limpieza</h1></div>' +
        '<div class="seg" role="group" aria-label="Tipo de reporte">' + seg + '</div>' +
        '<label class="f"><span class="lbl">Propiedad</span><select class="fld" id="rProp" data-in="rProp">' + (prop ? '' : '<option value="">Elige la propiedad</option>') + ordenProps(props).map(function (p) { return '<option value="' + esc(p.id) + '" ' + (p.id === prop ? 'selected' : '') + '>' + esc(p.id) + '</option>'; }).join('') + '</select></label>' +
        cuerpo + '</main><div class="foot" style="bottom:62px"><button class="btn" id="btnREnviar" data-act="rEnviar" data-s="' + esc(q.s || '') + '">' + (t === 'limp' ? 'Solicitar limpieza' : (t === 'falt' ? 'Enviar faltante' : 'Enviar a Mantenimiento')) + '</button></div>' + tabs('rep'));
    }).catch(error);
  }
  ACT.rTipo = function (d) { R.tipo = d.v; R.prop = (document.getElementById('rProp') || {}).value || R.prop; render(); };
  ACT.rQuien = function (d) { R.quien = d.v; R.prop = (document.getElementById('rProp') || {}).value || R.prop; render(); };
  IN.rProp = function (d, el) { R.prop = el.value; };
  ACT.rFoto = function () { R.prop = (document.getElementById('rProp') || {}).value || R.prop; tomarFoto('', function (b) { R.foto = b; render(); }); };
  ACT.rEnviar = function (d) {
    var v = function (id) { var n = document.getElementById(id); return n ? n.value.trim() : ''; };
    var prop = v('rProp'); if (!prop) return toast('Elige la propiedad.');
    var campos = { property_id: prop, codigo_servicio: d.s || '', origen: 'App Calidad & Operaciones · reporte rápido', supervisor: S.usuario.nombre, reportado_por: S.usuario.email, date: hoy() };
    if (R.tipo === 'limp') {
      Object.assign(campos, { tipo: 'limpieza', area: 'Toda la propiedad', tipo_limpieza: v('rTipoL'), fecha_limpieza: v('rFecha'), hora_limpieza: v('rHora'), description: v('rDesc') });
      if (!campos.fecha_limpieza) return toast('Elige el día.');
    } else {
      var desc = v('rDesc'); if (desc.length < 3) return toast('Describe qué pasa.');
      if (R.tipo === 'mant' && !R.foto) return toast('Toma una foto del daño.');
      if (R.tipo === 'falt' && !R.quien) return toast('Indica quién lo repone.');
      Object.assign(campos, { tipo: R.tipo === 'mant' ? 'mantenimiento' : 'compra', area: v('rArea'), description: desc, priority: R.tipo === 'mant' ? v('rPrio') : '', categoria_compra: R.tipo === 'falt' ? desc : '', compra_a_cargo: R.tipo === 'falt' ? (R.quien === 'yo' ? 'Equipo' : 'Operaciones POM') : '' });
    }
    if (R.enviando) return;
    R.enviando = true;
    var listo = ocupado('btnREnviar', 'Enviando…');
    API.reporte(campos, R.tipo === 'limp' ? null : R.foto).then(function () {
      toast(R.tipo === 'limp' ? 'Limpieza solicitada.' : 'Reporte enviado.');
      R = { tipo: R.tipo, foto: null }; render();
    }, function () { R.enviando = false; listo(); toast('No se pudo enviar. Prueba otra vez.'); });
  };

  // ---------- Mi pago ----------
  function vistaPago() {
    cargando();
    API.miPago().then(function (p) {
      var monto = function (m) { return typeof m === 'number' ? '$' + m.toLocaleString('es-MX') : '[Tarifa]'; };
      pinta(top() + avisos() + '<main><div class="head"><span class="lbl">' + esc(S.usuario.equipo) + ' · ' + esc(p.corte) + '</span><h1 class="disp">Mi pago</h1></div>' +
        '<a class="card" href="#/ganancias" style="background:var(--tinta);color:var(--sobre);border:0;gap:4px"><div class="row"><span style="font-size:16px">Ganancias y premios</span><span style="color:var(--laton)">Ver →</span></div><span style="font-size:13px;opacity:.8">Lo que lleva ganado tu equipo, día por día, y los retos de la semana.</span></a>' +
        '<div class="card" style="border-top:2px solid var(--cenote)"><span class="lbl">Total a pagar · ' + esc(p.pago) + '</span><span style="font-size:40px;line-height:46px;font-weight:300">' + (typeof p.total === 'number' ? '$' + p.total.toLocaleString('es-MX') : '$ —') + ' MXN</span><span class="muted">' + p.servicios.length + ' servicios aprobados' + (p.compras.length ? ' + ' + p.compras.length + ' compras' : '') + '. ' + (typeof p.total === 'number' ? 'El viernes recibes el PDF por correo.' : 'Los montos aparecen cuando se carguen las tarifas del equipo.') + '</span>' + (p.pdf ? '<a class="btn sec2 sm" href="' + esc(p.pdf) + '" target="_blank" rel="noopener">Descargar PDF</a>' : '') + '</div>' +
        '<section class="sec"><span class="lbl">Servicios aprobados</span><div class="list">' + p.servicios.map(function (s) { return '<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px"><span style="font-size:14px">' + esc(s.propiedad) + '</span><span class="muted">' + monto(s.monto) + '</span><span class="muted" style="font-size:12px">' + esc(s.tipo + ' · ' + (s.tamano || '') + ' · ' + fechaCorta(s.fechaISO)) + '</span></div>'; }).join('') + '</div></section>' +
        (p.compras.length ? '<section class="sec"><span class="lbl">Compras a reembolsar</span><div class="list">' + p.compras.map(function (c) { return '<div class="row"><span style="font-size:14px">' + esc(c.descripcion) + '</span><span class="muted">' + monto(c.monto) + '</span></div>'; }).join('') + '</div></section>' : '') +
        (p.pendientes.length ? '<section class="sec"><span class="lbl">Pasan a la próxima semana</span>' + p.pendientes.map(function (x) { return '<div class="card" style="background:var(--miel-t);border:0"><span style="font-size:14px">' + esc(x.propiedad) + '</span><span class="muted" style="color:var(--tinta)">' + esc(x.detalle) + '</span></div>'; }).join('') + '</section>' : '') +
        (puedeTarifas() ? '<a class="card" href="#/tarifas"><div class="row"><span style="font-size:15px">Tarifas del equipo</span><span class="muted">Ver →</span></div><span class="muted">Propuesta de montos por servicio y tamaño, y el acuerdo vigente.</span></a>' : '') +
        '<section class="sec"><span class="lbl">Compras que hiciste</span><span class="muted">Si compraste algo para una propiedad, sube la foto del ticket para que se te reembolse el viernes.</span><button class="btn sec2" data-act="ticket">' + ICON.cam + 'Subir ticket de compra</button></section>' +
        '</main>' + tabs('pago'));
    }).catch(error);
  }
  ACT.ticket = function () {
    dialogo({ titulo: 'Ticket de compra', texto: '¿Qué compraste y para qué propiedad? Después toma la foto del ticket.', campo: true, placeholder: 'Ej. shampoo para Wayak Villa Sa’am', aceptar: 'Tomar foto' }).then(function (t) {
      if (!t) return;
      tomarFoto('', function (blob) {
        API.subirTicket({ descripcion: t, usuario_email: S.usuario.email, usuario_nombre: S.usuario.nombre, equipo: S.usuario.equipo }, blob).then(function () { toast('Ticket enviado. La IA lee el monto.'); });
      });
    });
  };

  // ---------- Indicadores ----------
  // El servidor decide qué bloques manda según el nivel de acceso: "publico" a todos,
  // "equipo" a operativos y tercerizados (solo su equipo), "coordinacion" solo a coordinadores.
  // Nunca hay indicadores por persona. La app muestra lo que llega y nada más.
  function vistaIndicadores(q) {
    var per = q.p === 'mes' ? 'mes' : 'semana';
    cargando();
    API.indicadores(per).then(function (d) {
      var pct = function (n) { return typeof n === 'number' ? Math.round(n) + '%' : '—'; };
      var num = function (n) { return typeof n === 'number' ? n.toLocaleString('es-MX') : '—'; };
      var pts = function (n) { return typeof n === 'number' ? n.toFixed(1).replace('.', ',') : '—'; };
      var tablero = function (x) {
        return '<div class="kpis" style="grid-template-columns:1fr 1fr">' +
          '<div><b>' + num(x.servicios) + '</b><span>servicios terminados</span></div>' +
          '<div><b>' + pts(x.puntaje) + '</b><span>puntaje promedio (de 10)</span></div>' +
          '<div><b>' + pct(x.aTiempo) + '</b><span>listos 1 h antes de la llegada</span></div>' +
          '<div><b>' + pct(x.criticosCorregidos) + '</b><span>críticos corregidos en sitio</span></div></div>';
      };
      var seg = [['semana', 'Esta semana'], ['mes', 'Este mes']].map(function (x) { return '<button data-act="indPer" data-v="' + x[0] + '" class="' + (per === x[0] ? 'on' : '') + '" aria-pressed="' + (per === x[0]) + '">' + x[1] + '</button>'; }).join('');
      var h = top() + avisos() + '<main><div class="head"><span class="lbl">' + esc(d.periodo || '') + '</span><h1 class="disp">Indicadores</h1></div>' +
        '<div class="seg" role="group" aria-label="Periodo">' + seg + '</div>';
      if (d.publico) {
        var pu = d.publico;
        h += '<section class="sec"><span class="lbl">Toda la operación POM Living</span>' + tablero(pu) +
          (typeof pu.listasHoy === 'number' ? '<div class="card"><div class="row"><span style="font-size:14px">Propiedades listas hoy</span><span style="font-size:20px;font-weight:300">' + pu.listasHoy + ' de ' + num(pu.programadasHoy) + '</span></div><div class="bar"><i style="width:' + (pu.programadasHoy ? Math.round(100 * pu.listasHoy / pu.programadasHoy) : 0) + '%"></i></div></div>' : '') + '</section>';
      }
      if (d.equipo) {
        h += '<section class="sec"><span class="lbl">Tu equipo · ' + esc(d.equipo.nombre) + '</span>' + tablero(d.equipo) +
          '<span class="muted">Son los números del equipo completo, no de cada persona.</span></section>';
      }
      if (d.coordinacion) {
        var c = d.coordinacion;
        h += '<section class="sec"><span class="lbl">Solo coordinación · comparación entre equipos</span><div class="list">' +
          '<div style="display:grid;grid-template-columns:1fr 56px 56px 64px;gap:8px;font-size:12px;color:var(--suave)"><span>Equipo</span><span>Serv.</span><span>Puntaje</span><span>A tiempo</span></div>' +
          (c.equipos || []).map(function (e) { return '<div style="display:grid;grid-template-columns:1fr 56px 56px 64px;gap:8px;font-size:14px;font-variant-numeric:tabular-nums"><span>' + esc(e.nombre) + '</span><span>' + num(e.servicios) + '</span><span>' + pts(e.puntaje) + '</span><span>' + pct(e.aTiempo) + '</span></div>'; }).join('') + '</div></section>';
        if (c.propiedadesBajas && c.propiedadesBajas.length) h += '<section class="sec"><span class="lbl">Propiedades con puntaje más bajo</span><div class="list">' + c.propiedadesBajas.map(function (x) { return '<div class="row"><span style="font-size:14px">' + esc(x.propiedad) + '</span><span class="muted">' + pts(x.puntaje) + '</span></div>'; }).join('') + '</div></section>';
        h += '<section class="sec"><span class="lbl">Para atender</span><div class="list">' +
          '<a class="row" href="#/tarifas" style="text-decoration:none;color:var(--tinta)"><span style="font-size:14px">Tarifas de equipos</span><span class="muted">Ver →</span></a>' +
          '<a class="row" href="#/ganancias" style="text-decoration:none;color:var(--tinta)"><span style="font-size:14px">Ganancias (servicios + premios) · vista previa</span><span class="muted">Ver →</span></a>' +
          '<a class="row" href="#/premios" style="text-decoration:none;color:var(--tinta)"><span style="font-size:14px">Premios y objetivos · vista previa</span><span class="muted">Ver →</span></a>' +
          '<div class="row"><span style="font-size:14px">Excepciones abiertas</span><span class="muted">' + num(c.excepcionesAbiertas) + '</span></div>' +
          '<div class="row"><span style="font-size:14px">Tiempo real vs. estándar</span><span class="muted">' + (typeof c.tiempoVsEstandar === 'number' ? (c.tiempoVsEstandar > 0 ? '+' : '') + Math.round(c.tiempoVsEstandar) + '%' : '—') + '</span></div>' +
          '<div class="row"><span style="font-size:14px">Costo de limpieza externa</span><span class="muted">' + (typeof c.costoExterno === 'number' ? '$' + c.costoExterno.toLocaleString('es-MX') + ' MXN' : 'Tarifas pendientes') + '</span></div></div></section>';
      }
      h += '</main>' + tabs('ind');
      pinta(h);
    }).catch(error);
  }
  ACT.indPer = function (d) { ir('#/indicadores' + (d.v === 'mes' ? '?p=mes' : '')); };

  // Un aviso secundario nunca frena la pantalla: si tarda, se muestra sin él.
  // Explica por qué no se pudo guardar, según lo que respondió el servidor.
  function motivoError(e) {
    // Si una función no existe en n8n, el navegador no ve el 404 (falta CORS) y la llamada se corta como si no hubiera señal.
    // Con señal, lo más probable es eso: la función todavía no está instalada.
    if (!e || !e.status) return navigator.onLine === false
      ? 'Estás sin señal. Intenta de nuevo cuando tengas conexión.'
      : 'El sistema no está respondiendo en este momento. Lo que ya guardaste en el teléfono se envía solo cuando vuelva. Si dura más de 15 minutos, avísale a Alfonso.';
    if (e.status === 402 || e.status === 429 || e.status >= 500) return 'El sistema no está respondiendo en este momento (' + e.status + '). Lo que ya guardaste en el teléfono se envía solo cuando vuelva. Si dura más de 15 minutos, avísale a Alfonso.';
    if (e.status === 404) return 'Esta función todavía no está activa en el servidor (falta instalarla en n8n). Avísale a Alfonso.';
    if (e.status === 403) return 'Tu usuario no tiene permiso para hacer esto.';
    if (e.status === 409) return 'El servicio ya no se puede cambiar: está en curso, terminado o cancelado.';
    if (e.status === 400) return e.detalle ? 'Revisa los datos: ' + e.detalle : 'Revisa los datos e intenta de nuevo.';
    return 'El servidor respondió con un error (' + e.status + '). Intenta de nuevo en unos minutos.';
  }
  function conTope(p, ms) { return Promise.race([p, new Promise(function (res) { setTimeout(function () { res(''); }, ms); })]).catch(function () { return ''; }); }

  // ---------- Refresh por aprobar (solo coordinación) ----------
  // Los Refresh automáticos nacen "Por confirmar": el equipo no los ve hasta que un coordinador los aprueba.
  function avisoAprobar() {
    if (!esCoord()) return Promise.resolve('');
    return API.porConfirmar().then(function (r) {
      var n = (r.servicios || []).length;
      return n ? '<a class="card" href="#/aprobar" style="border-top:2px solid var(--laton)"><span style="font-size:15px">' + n + ' Refresh por aprobar</span><span class="muted">El equipo no los ve hasta que los apruebes →</span></a>' : '';
    }).catch(function () { return ''; });
  }
  // ---------- Premios y objetivos (VISTA PREVIA: solo coordinación, datos de ejemplo) ----------
  // Todavía no se muestra al equipo. Cuando se active: solo equipos con Ver pagos = Sí (nunca Sofía Valverdi).
  // Ejemplo de temporada alta realista (ene–abr 2026: Limpi-Ar 16 a 20 servicios por semana; K Team 5 a 8).
  var PREMIOS_EJEMPLO = {
    'Limpi-Ar': {
      semana: { rango: 'vie 18 al jue 24', hallazgos: 5, hallazgoValor: 220, dias: 3, diasValor: 360, racha: 1, rachaValor: 300, semanas: 1, semanaValor: 250, inventarios: 1, inventarioValor: 600, danos: 1, enCamino: 480, embudo: [11, 5, 3, 3] },
      mes: { rango: 'diciembre', hallazgos: 29, hallazgoValor: 1220, dias: 10, diasValor: 1200, racha: 2, rachaValor: 600, semanas: 4, semanaValor: 1500, inventarios: 4, inventarioValor: 2400, danos: 4, enCamino: 1320, embudo: [46, 29, 20, 16] },
      // Racha actual: vie 4 + sáb 4 + dom 4 + lun 2 = 14 servicios en 4 días (nivel 1 logrado el domingo).
      hoy: 2, rachaServ: 14, rachaNivel: 1, semanaServ: 14,
      ultimos: [['+$600', 'Inventario completo · tamaño M', 'Wayak - B1 · hoy'], ['+$300', 'Racha nivel 1: 12 servicios en 3 días', 'dom 20'], ['+$250', 'Meta semanal nivel 1: 12 servicios', 'dom 20'], ['+$120', 'Día fuerte: 4 servicios', 'dom 20'], ['+$200', 'Daño de huésped cobrado', 'Luum Zama PH 12 · sáb 19']],
      insignias: { sinCorrecciones: true, impecable: true }
    },
    'Kaoba Team': {
      semana: { rango: 'vie 18 al jue 24', hallazgos: 3, hallazgoValor: 100, dias: 1, diasValor: 120, racha: 0, rachaValor: 0, semanas: 1, semanaValor: 120, inventarios: 1, inventarioValor: 400, danos: 1, enCamino: 240, embudo: [6, 3, 2, 1] },
      mes: { rango: 'diciembre', hallazgos: 10, hallazgoValor: 400, dias: 4, diasValor: 480, racha: 2, rachaValor: 800, semanas: 4, semanaValor: 880, inventarios: 2, inventarioValor: 1000, danos: 1, enCamino: 600, embudo: [24, 10, 7, 5] },
      hoy: 1, rachaServ: 1, rachaNivel: 0, semanaServ: 6,
      ultimos: [['+$400', 'Inventario completo · tamaño S', 'Kaoba 503 · hoy'], ['+$120', 'Meta semanal nivel 1: 5 servicios', 'sáb 19'], ['+$200', 'Daño de huésped cobrado', 'Kaoba 202 · sáb 19'], ['+$120', 'Día fuerte: 3 servicios', 'vie 18']],
      insignias: { sinCorrecciones: true, impecable: false }
    }
  };
  // Reglas calibradas con el histórico 2026 del Maestro: Limpi-Ar hace 25 a 80 servicios por mes (pico ene–abr) y llega a 4 o más
  // en un día unas 3 veces por mes; K Team (2 personas) hace 15 a 23 por mes y como máximo 3 por día. Por eso los umbrales van por equipo.
  // La meta semanal es por niveles (12 · 16 · 20): el monto de cada nivel es el total acumulado de la semana.
  // Rebalanceo 21-dic (decisión de Dirección): los aceleradores (Día fuerte, Racha, Meta semanal) quedan en ~8–10% de la tarifa,
  // porque se pagan con el margen de limpieza (~$1,700 netos por reserva en el Tracker 2026). Los premios con ingreso propio
  // (hallazgo, inventario, daño) siguen altos porque se cobran aparte. Inventario al propietario: S $900 · M $1,300 · L $1,700 · XL $2,100.
  // Racha escalonada: servicios acumulados en días seguidos; paga el nivel más alto alcanzado (el monto es el total de la racha).
  var PREMIOS_REGLAS_EQ = {
    'Limpi-Ar': { hallazgo: { validado: 20, resuelto: 40 }, diaFuerte: { min: 4, monto: 120, recordMin: 5, record: 200 }, rachas: [[3, 12, 300], [4, 16, 500], [5, 20, 800], [6, 24, 1200]], niveles: [[12, 250], [16, 500], [20, 800]], inventario: { S: 400, M: 600, L: 800, XL: 1000 }, danoCobrado: 200 },
    'Kaoba Team': { hallazgo: { validado: 20, resuelto: 40 }, diaFuerte: { min: 3, monto: 120, recordMin: 4, record: 200 }, rachas: [[3, 9, 300], [4, 12, 500], [5, 15, 800], [6, 18, 1200]], niveles: [[5, 120], [7, 240], [9, 400]], inventario: { S: 400, M: 600, L: 800, XL: 1000 }, danoCobrado: 200 }
  };
  // Copia intacta de las reglas por defecto: si llegan reglas de n8n inválidas, se vuelve a éstas.
  var REGLAS_BASE = JSON.parse(JSON.stringify(PREMIOS_REGLAS_EQ));
  // Traduce las reglas que manda n8n (una fila por nivel, como en "Premios - Reglas") al formato de la app.
  // Si no se pueden traducir, devuelve null y se usan las reglas por defecto.
  function reglasDesdeServidor(x, eq) {
    try {
      if (!x) return null;
      if (!Array.isArray(x) && x.diaFuerte && x.rachas && x.niveles) return x; // ya viene en el formato de la app
      var filas = Array.isArray(x) ? x : (x[eq] || x.filas || x.reglas || []);
      if (!Array.isArray(filas) || !filas.length) return null;
      var R = JSON.parse(JSON.stringify(REGLAS_BASE[eq] || REGLAS_BASE['Limpi-Ar']));
      var rachas = [], niveles = [];
      var campo = function (f, k) { return f[k] != null ? f[k] : f[k.charAt(0).toUpperCase() + k.slice(1)] != null ? f[k.charAt(0).toUpperCase() + k.slice(1)] : f[k.replace('parametros', 'Parámetros')]; };
      filas.forEach(function (f) {
        if (Array.isArray(f)) f = { equipo: f[0], premio: f[1], nivel: f[2], parametros: f[3], monto: f[4] };
        var equipo = String(campo(f, 'equipo') || '*'), premio = String(campo(f, 'premio') || '').toLowerCase(), monto = +campo(f, 'monto') || 0;
        if (equipo !== '*' && equipo !== eq) return;
        var p = {}; String(campo(f, 'parametros') || f['Parámetros'] || '').split(';').forEach(function (kv) { var a = kv.split('='); if (a[0]) p[a[0].trim()] = isNaN(+a[1]) ? String(a[1]).trim() : +a[1]; });
        if (premio === 'dia_fuerte') { R.diaFuerte.min = p.min || R.diaFuerte.min; R.diaFuerte.monto = monto; }
        else if (premio === 'dia_record') { R.diaFuerte.recordMin = p.min || R.diaFuerte.recordMin; R.diaFuerte.record = monto; }
        else if (premio === 'racha' && p.dias && p.serv) rachas.push([p.dias, p.serv, monto]);
        else if (premio === 'meta_semanal' && p.serv) niveles.push([p.serv, monto]);
        else if (premio === 'hallazgo_aprobado') R.hallazgo.validado = monto;
        else if (premio === 'hallazgo_resuelto') R.hallazgo.resuelto = monto;
        else if (premio === 'inventario' && p.tam) R.inventario[p.tam] = monto;
        else if (premio === 'dano_cobrado') R.danoCobrado = monto;
      });
      if (rachas.length) R.rachas = rachas.sort(function (a, b) { return a[1] - b[1]; });
      if (niveles.length) R.niveles = niveles.sort(function (a, b) { return a[0] - b[0]; });
      return R;
    } catch (e) { return null; }
  }
  // Próximo nivel de racha según servicios acumulados en la racha actual y el nivel ya logrado.
  function rachaSig(R, servRacha, nivelLogrado) {
    var n = R.rachas[nivelLogrado]; if (!n) return null;
    var acum = nivelLogrado ? R.rachas[nivelLogrado - 1][2] : 0;
    return { nivel: nivelLogrado + 1, dias: n[0], serv: n[1], monto: n[2] - acum, hecho: servRacha };
  }
  // Próximo objetivo del día: primero Día fuerte, después Día récord.
  function diaSig(R, hoyServ) {
    return hoyServ < R.diaFuerte.min ? { nombre: 'Día fuerte', de: R.diaFuerte.min, monto: R.diaFuerte.monto } : { nombre: 'Día récord', de: R.diaFuerte.recordMin, monto: R.diaFuerte.record - R.diaFuerte.monto };
  }
  // Devuelve las reglas del equipo y el próximo nivel semanal según los servicios ya hechos en la semana.
  function reglasDe(eq, servSemana) {
    var R = PREMIOS_REGLAS_EQ[eq] || PREMIOS_REGLAS_EQ['Limpi-Ar'], hecho = 0, sig = null;
    R.niveles.forEach(function (n, i) { if (servSemana >= n[0]) hecho = i + 1; });
    var acum = hecho ? R.niveles[hecho - 1][1] : 0;
    sig = R.niveles[hecho] ? { min: R.niveles[hecho][0], monto: R.niveles[hecho][1] - acum, nivel: hecho + 1 } : null;
    var copia = {}; for (var k in R) copia[k] = R[k];
    copia.semana = sig || { min: R.niveles[R.niveles.length - 1][0], monto: 0, nivel: R.niveles.length };
    copia.textoNiveles = R.niveles.map(function (n) { return n[0]; }).join(' · ');
    return copia;
  }
  var PREMIOS_EQUIPO = 'Limpi-Ar', PREMIOS_PERIODO = 'semana';
  var PICON = {
    lupa: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
    rayo: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>',
    llama: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.7 3.2-5.6 4-9.5 2.6 1.6 3.4 4 3.2 6.2 1-.6 1.7-1.6 2-2.9 1.8 1.6 3.8 3.7 3.8 6.4 0 3.3-2.5 5.8-6.5 5.8z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4M8.5 14.5l2.2 2.2 4.5-4.5"/></svg>',
    caja: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>',
    escudo: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.4-3 7.8-7 9.5-4-1.7-7-5.1-7-9.5V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    estrella: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    candado: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'
  };
  function vistaPremios() {
    if (!esCoord()) return ir('#/hoy');
    var d = PREMIOS_EJEMPLO[PREMIOS_EQUIPO], R = reglasDe(PREMIOS_EQUIPO, d.semanaServ), per = d[PREMIOS_PERIODO];
    var $ = function (n) { return '$' + Number(n).toLocaleString('es-MX'); };
    var premios = [
      { id: 'hallazgo', icon: 'lupa', nombre: 'Ojo de mantenimiento', regla: '+' + $(R.hallazgo.validado) + ' al aprobarse con anticipo · +' + $(R.hallazgo.resuelto) + ' al resolverse y cobrarse', monto: R.hallazgo.validado, n: per.hallazgos, valor: per.hallazgoValor },
      { id: 'dia', icon: 'rayo', nombre: 'Día fuerte', regla: R.diaFuerte.min + '+ servicios en un día: ' + $(R.diaFuerte.monto) + ' · ' + R.diaFuerte.recordMin + '+: ' + $(R.diaFuerte.record), monto: R.diaFuerte.monto, n: per.dias, valor: per.diasValor },
      { id: 'racha', icon: 'llama', nombre: 'Racha de fuego', regla: R.rachas.map(function (x) { return x[1] + ' en ' + x[0] + ' días'; }).join(' · ') + ' seguidos', monto: R.rachas[0][2], n: per.racha, valor: per.rachaValor },
      { id: 'semana', icon: 'cal', nombre: 'Meta semanal', regla: 'Niveles de ' + R.textoNiveles + ' servicios (vie a jue)', monto: R.niveles[0][1], n: per.semanas, valor: per.semanaValor },
      { id: 'dano', icon: 'escudo', nombre: 'Guardiana', regla: 'Daño de huésped detectado y cobrado', monto: R.danoCobrado, n: per.danos }
    ];
    var total = premios.reduce(function (t, x) { return t + (x.valor != null ? x.valor : x.n * x.monto); }, 0);
    // La próxima meta: la más cercana de lograr hoy o esta semana.
    var metas = [
      (function () { var x = diaSig(R, d.hoy); return { falta: x.de - d.hoy, hecho: d.hoy, de: x.de, txt: 'servicios hoy', premio: x.monto, nombre: x.nombre }; })(),
      { falta: R.semana.min - d.semanaServ, hecho: d.semanaServ, de: R.semana.min, txt: 'servicios esta semana', premio: R.semana.monto, nombre: 'Meta semanal nivel ' + R.semana.nivel },
      (function () { var x = rachaSig(R, d.rachaServ, d.rachaNivel); return x ? { falta: x.serv - x.hecho, hecho: x.hecho, de: x.serv, txt: 'servicios en ' + x.dias + ' días seguidos', premio: x.monto, nombre: 'Racha nivel ' + x.nivel } : { falta: 0 }; })()
    ].filter(function (m) { return m.falta > 0; }).sort(function (a, b) { return a.falta / a.de - b.falta / b.de; });
    var meta = metas[0];
    var seg = '<div style="display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(250,248,243,.25);border-radius:999px;padding:3px;gap:3px">' +
      [['semana', 'Esta semana'], ['mes', 'Este mes']].map(function (x) { var on = PREMIOS_PERIODO === x[0]; return '<button data-act="premiosPeriodo" data-v="' + x[0] + '" style="border:0;border-radius:999px;padding:7px 0;font-size:13px;' + (on ? 'background:var(--laton);color:var(--tinta);font-weight:500' : 'background:none;color:var(--sobre)') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var hero = '<div style="background:var(--tinta);color:var(--sobre);padding:18px 18px 20px;display:flex;flex-direction:column;gap:14px;border-bottom:2px solid var(--laton)">' + seg +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 2px"><span style="color:var(--laton)">' + PICON.estrella + '</span>' +
      '<b id="premTotal" data-v="' + total + '" style="font-size:52px;line-height:58px;font-weight:300;font-variant-numeric:tabular-nums;letter-spacing:-1px">$0</b>' +
      '<span style="font-size:13px;opacity:.75">ganados ' + (PREMIOS_PERIODO === 'semana' ? 'esta semana · ' : 'en ') + esc(per.rango) + '</span></div>' +
      '<div style="align-self:center;font-size:13px;padding:5px 12px;border:1px solid var(--laton);border-radius:999px;color:var(--laton)">+' + $(per.enCamino) + ' en camino</div></div>';
    var metaH = meta ? '<a class="card" href="#/hoy" style="border:1px solid var(--cenote);gap:10px"><div class="row"><span class="lbl" style="color:var(--cenote-osc)">Tu próxima meta</span><span style="font-size:15px;color:var(--cenote-osc);font-weight:500">+' + $(meta.premio) + '</span></div>' +
      '<span style="font-size:18px;line-height:24px">' + (meta.falta === 1 ? 'Te falta 1' : 'Te faltan ' + meta.falta) + ' para <b style="font-weight:500">' + meta.nombre + '</b></span>' +
      '<div style="height:10px;background:var(--caliza);border-radius:5px;overflow:hidden"><div style="height:100%;width:' + Math.round(meta.hecho / meta.de * 100) + '%;background:var(--cenote);border-radius:5px"></div></div>' +
      '<span class="muted" style="font-size:13px">' + meta.hecho + ' de ' + meta.de + ' ' + meta.txt + '</span></a>' : '';
    var tiles = premios.map(function (x) {
      var on = x.n > 0;
      return '<div class="card" style="align-items:flex-start;gap:6px;padding:14px;' + (on ? 'border-top:2px solid var(--laton)' : 'opacity:.72') + '">' +
        '<div class="row" style="width:100%"><span style="width:44px;height:44px;border-radius:999px;display:flex;align-items:center;justify-content:center;' + (on ? 'background:var(--laton);color:var(--tinta)' : 'background:var(--caliza);color:var(--suave)') + '">' + PICON[x.icon] + '</span>' +
        (on ? '<b style="font-size:20px;font-weight:400;font-variant-numeric:tabular-nums">×' + x.n + '</b>' : '<span class="muted" style="display:flex;align-items:center;gap:4px;font-size:12px">' + PICON.candado + 'Por ganar</span>') + '</div>' +
        '<span style="font-size:14px;font-weight:500;line-height:18px">' + x.nombre + '</span>' +
        '<span class="muted" style="font-size:12px;line-height:16px">' + x.regla + '</span>' +
        '<span style="font-size:14px;color:' + (on ? 'var(--cenote-osc)' : 'var(--suave)') + ';font-variant-numeric:tabular-nums">' + (on ? $(x.valor != null ? x.valor : x.n * x.monto) : (x.id === 'inv' ? 'desde ' : '+') + $(x.monto) + (x.id === 'semana' ? ' nivel 1' : (x.id === 'inv' ? '' : ' c/u'))) + '</span></div>';
    }).join('');
    var pasos = ['Reportados', 'Aprobados +' + $(R.hallazgo.validado), 'Programados', 'Resueltos +' + $(R.hallazgo.resuelto)];
    var track = '<div class="card" style="gap:12px"><div class="row"><span style="font-size:15px;font-weight:500">Tus hallazgos</span><span class="muted" style="font-size:13px">' + 'Se pagan en 2 partes</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);position:relative">' +
      '<div style="position:absolute;left:12.5%;right:12.5%;top:17px;height:2px;background:var(--piedra)"></div>' +
      per.embudo.map(function (n, i) { var fin = i === 3; return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;position:relative"><span style="width:36px;height:36px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:15px;font-variant-numeric:tabular-nums;' + (fin ? 'background:var(--laton);color:var(--tinta)' : 'background:var(--sascab);border:1.5px solid var(--cenote);color:var(--cenote-osc)') + '">' + n + '</span><span style="font-size:11px;line-height:14px;text-align:center;color:var(--suave)">' + pasos[i] + '</span></div>'; }).join('') + '</div></div>';
    var feed = d.ultimos.length ? '<section class="sec"><span class="lbl">Últimos premios</span><div class="list">' + d.ultimos.map(function (u) { return '<div class="row"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-size:14px">' + esc(u[1]) + '</span><span class="muted" style="font-size:12px">' + esc(u[2]) + '</span></div><b style="font-weight:500;color:var(--cenote-osc);font-variant-numeric:tabular-nums">' + esc(u[0]) + '</b></div>'; }).join('') + '</div></section>' : '';
    function insignia(on, nombre, regla) { return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;flex:1;' + (on ? '' : 'opacity:.5') + '"><span style="width:52px;height:52px;border-radius:999px;display:flex;align-items:center;justify-content:center;border:2px solid ' + (on ? 'var(--laton)' : 'var(--piedra)') + ';color:' + (on ? 'var(--laton)' : 'var(--suave)') + '">' + PICON.estrella + '</span><span style="font-size:13px;font-weight:500">' + nombre + '</span><span class="muted" style="font-size:11px;line-height:14px">' + regla + '</span></div>'; }
    var selector = '<div class="chips" style="justify-content:center">' + Object.keys(PREMIOS_EJEMPLO).map(function (e) { return '<button class="chip ' + (e === PREMIOS_EQUIPO ? '' : 'off') + '" data-act="premiosEquipo" data-v="' + esc(e) + '">' + esc(e === 'Kaoba Team' ? 'K Team' : e) + '</button>'; }).join('') + '</div>';
    pinta(top({ back: '#/indicadores', sup: 'Vista previa', titulo: 'Premios' }) +
      '<div class="banner demo">Vista previa solo para coordinación, con datos de ejemplo. Ver como:</div>' +
      '<div style="padding:8px 16px 10px;background:var(--cenote-t)">' + selector + '</div>' + hero +
      '<main style="padding-bottom:110px">' + metaH +
      '<section class="sec"><span class="lbl">Tus premios ' + (PREMIOS_PERIODO === 'semana' ? 'de la semana' : 'del mes') + '</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + tiles + '</div></section>' +
      track + feed +
      '<section class="sec"><span class="lbl">Insignias del mes</span><div class="card" style="flex-direction:row;gap:12px;padding:16px 12px">' + insignia(d.insignias.sinCorrecciones, 'Mes perfecto', 'Sin correcciones ni quejas') + insignia(d.insignias.impecable, 'Propiedad impecable', '5 cierres seguidos con 100') + '</div></section>' +
      '<p class="muted" style="font-size:12px;line-height:17px;margin:0;text-align:center">Los premios se pagan al equipo con la liquidación del viernes, solo con trabajo ya cobrado: el hallazgo, una parte cuando el propietario paga el anticipo y otra cuando se cobra el arreglo. Solo cuentan servicios con 90 puntos o más.</p>' +
      '</main>' + tabs('ind'));
    // Contador animado del total.
    var el = document.getElementById('premTotal'); if (!el) return;
    var fin = Number(el.getAttribute('data-v')) || 0, t0 = null;
    if (fin === 0 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { el.textContent = $(fin); return; }
    function paso(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = $(Math.round(fin * e)); if (k < 1) requestAnimationFrame(paso); }
    requestAnimationFrame(paso);
  }
  ACT.premiosEquipo = function (d) { PREMIOS_EQUIPO = d.v; render(); };
  ACT.premiosPeriodo = function (d) { PREMIOS_PERIODO = d.v; render(); };

  // ---------- Ganancias (VISTA PREVIA: solo coordinación, datos de ejemplo) ----------
  // Une Mi pago + Premios + proyección. Inspirada en el patrón de las apps de servicios (barras por día, recibo, retos, billetera).
  // Cuando se active reemplaza "Mi pago"; solo equipos con Ver pagos = Sí (nunca Sofía Valverdi). El equipo ve solo lo que cobra.
  var GANANCIAS_EJEMPLO = {
    'Limpi-Ar': {
      vsAnterior: 14, reembolsos: 640, cobro: 'viernes 25',
      // [día, fecha, servicios, valor, premios, 'hoy'|null, programado(servicios), programado(valor)]
      dias: [['Vie', '18', 4, 2600, 180], ['Sáb', '19', 4, 2700, 340], ['Dom', '20', 4, 2550, 730], ['Lun', '21', 2, 1250, 680, 'hoy'], ['Mar', '22', 0, 0, 0, null, 1, 650], ['Mié', '23', 0, 0, 0, null, 1, 650], ['Jue', '24', 0, 0, 0, null, 0, 0]],
      detalle: {
        '18': [['Wayak - Villa Yikal (1)', 'Check-out', 700], ['Luum Zama - 777 - PH 11', 'Check-out', 650], ['Edena 75', 'Refresh', 500], ['Xalet PH B-401', 'Check-out', 750], ['Premio', 'Día fuerte', 120, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1], ['Premio', 'Hallazgo resuelto y cobrado', 40, 1]],
        '19': [['Luum Zama - 777 - PH 12', 'Check-out + Check-in', 900], ['Wayak - Master Garden', 'Check-out', 700], ['Paramar Black - 12', 'Refresh', 500], ['Zama 120 - 2', 'Check-in', 600], ['Premio', 'Día fuerte', 120, 1], ['Premio', 'Daño de huésped cobrado', 200, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1]],
        '20': [['Wayak - B1', 'Check-in', 600], ['Luum Zama - 777 - PH 12', 'Check-in', 600], ['Wayak - Villa Sa’am (2)', 'Profunda', 850], ['Kune - Unidad 211', 'Refresh', 500], ['Premio', 'Racha nivel 1: 12 en 3 días', 300, 1], ['Premio', 'Meta semanal nivel 1', 250, 1], ['Premio', 'Día fuerte', 120, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1], ['Premio', 'Hallazgo resuelto y cobrado', 40, 1]],
        '21': [['Central Park Lagunas D309', 'Check-out + Check-in', 800], ['Mistiq Gardens - 023', 'Refresh', 450], ['Premio', 'Inventario Wayak - B1 · M', 600, 1], ['Premio', '2 hallazgos aprobados por el propietario', 40, 1], ['Premio', 'Hallazgo resuelto y cobrado', 40, 1]]
      },
      semanas: [['27 nov – 3 dic', 13, 8450, 1100, 'Pagado vie 4'], ['4 – 10 dic', 17, 11050, 2200, 'Pagado vie 11'], ['11 – 17 dic', 18, 11700, 2490, 'Pagado vie 18'], ['18 – 24 dic', 14, 9100, 1930, 'en curso', 2, 1300], ['25 – 31 dic', 0, 0, 0, 'programada', 19, 12350]]
    },
    'Kaoba Team': {
      vsAnterior: 9, reembolsos: 280, cobro: 'viernes 25',
      dias: [['Vie', '18', 3, 1950, 180], ['Sáb', '19', 2, 1300, 340], ['Dom', '20', 0, 0, 0], ['Lun', '21', 1, 650, 420, 'hoy'], ['Mar', '22', 0, 0, 0, null, 1, 650], ['Mié', '23', 0, 0, 0, null, 1, 650], ['Jue', '24', 0, 0, 0, null, 0, 0]],
      detalle: {
        '18': [['Kaoba 202 - Bahía Tankah', 'Check-out', 650], ['Kaoba 203 - Bahía Tankah', 'Check-out', 650], ['Kaoba 503 - Bahía Tankah', 'Refresh', 650], ['Premio', 'Día fuerte', 120, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1], ['Premio', 'Hallazgo resuelto y cobrado', 40, 1]],
        '19': [['Kaoba 202 - Bahía Tankah', 'Check-in', 650], ['Kaoba 203 - Bahía Tankah', 'Check-in', 650], ['Premio', 'Meta semanal nivel 1', 120, 1], ['Premio', 'Daño de huésped cobrado', 200, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1]],
        '20': [],
        '21': [['Kaoba 503 - Bahía Tankah', 'Check-in', 650], ['Premio', 'Inventario Kaoba 503 · S', 400, 1], ['Premio', 'Hallazgo aprobado por el propietario', 20, 1]]
      },
      semanas: [['27 nov – 3 dic', 5, 3250, 500, 'Pagado vie 4'], ['4 – 10 dic', 8, 5200, 1050, 'Pagado vie 11'], ['11 – 17 dic', 9, 5850, 1270, 'Pagado vie 18'], ['18 – 24 dic', 6, 3900, 940, 'en curso', 2, 1300], ['25 – 31 dic', 0, 0, 0, 'programada', 8, 5200]]
    }
  };
  function premiosDe(per, R) {
    return [
      { icon: 'lupa', nombre: 'Ojo de mantenimiento', monto: R.hallazgo.validado, n: per.hallazgos, valor: per.hallazgoValor },
      { icon: 'rayo', nombre: 'Día fuerte', monto: R.diaFuerte.monto, n: per.dias, valor: per.diasValor },
      { icon: 'llama', nombre: 'Racha de fuego', monto: R.rachas[0][2], n: per.racha, valor: per.rachaValor },
      { icon: 'cal', nombre: 'Meta semanal', monto: R.niveles[0][1], n: per.semanas, valor: per.semanaValor },
      { icon: 'escudo', nombre: 'Guardiana', monto: R.danoCobrado, n: per.danos }
    ];
  }
  var GAN_PERIODO = 'semana', GAN_SEL = null;
  // Datos reales: GET ganancias (punto 15 de n8n). Mientras no exista, se usa el ejemplo y el banner lo dice.
  var GAN_CACHE = {};
  // Convierte la respuesta de n8n al formato interno de la pantalla.
  function ganDesdeServidor(r) {
    var dd = function (f) { return f ? String(+f.slice(8, 10)) : ''; };
    var det = {};
    Object.keys(r.detalle || {}).forEach(function (f) { det[dd(f)] = (r.detalle[f] || []).map(function (x) { return x.premio ? ['Premio', x.concepto, x.monto, 1] : [x.propiedad, x.tipo, x.monto]; }); });
    var g = {
      aviso: r.aviso || '',
      vsAnterior: r.vsAnterior || 0, reembolsos: r.reembolsos || 0, cobro: r.cobro || 'viernes', rango: r.rango, mes: r.mes, mesAnterior: r.mesAnterior, cierreSemana: r.cierreSemana, cierreMes: r.cierreMes,
      dias: (r.dias || []).map(function (d) { return [d.dia, dd(d.fecha), d.servicios || 0, d.valor || 0, d.premios || 0, d.fecha === hoy() ? 'hoy' : null, d.programadoServicios || 0, d.programadoValor || 0]; }),
      detalle: det,
      semanas: (r.semanas || []).map(function (w) { return [w.rango, w.servicios || 0, w.valor || 0, w.premios || 0, w.estado || '', w.programadoServicios || 0, w.programadoValor || 0]; }),
      movimientos: (r.movimientos || []).map(function (m) { return [fechaCorta(m.fecha), m.concepto, m.monto]; }),
      pagos: (r.pagosAnteriores || []).map(function (x) { return [x.semana, 'Pagado ' + fechaCorta(x.fechaPago), x.servicios, x.total, x.pdf]; })
    };
    var pr = r.premios || {}, emb = r.embudo || {}, rt = r.retos || {};
    var pd = {
      semana: Object.assign({ embudo: emb.semana || [0, 0, 0, 0] }, pr.semana || {}), mes: Object.assign({ embudo: emb.mes || [0, 0, 0, 0] }, pr.mes || {}),
      hoy: rt.hoy || 0, rachaServ: rt.rachaServ || 0, rachaNivel: rt.rachaNivel || 0, semanaServ: rt.semanaServ || 0,
      ultimos: (r.ultimos || []).map(function (u) { return ['+$' + Number(u.monto).toLocaleString('es-MX'), u.concepto, u.detalle]; }),
      insignias: { sinCorrecciones: !!(r.insignias && r.insignias.mesSinCorrecciones), impecable: !!(r.insignias && r.insignias.propiedadImpecable) }
    };
    return { g: g, pd: pd, reglas: r.reglas || null };
  }
  // Ganancias: coordinación (vista de cualquier equipo) y personas del equipo que ven pagos (solo su equipo y solo datos reales).
  function puedeGanancias() { return esCoord() || (!!S.usuario && S.usuario.rol === 'operativo' && verPagos()); }
  function vistaGanancias() {
    if (!puedeGanancias()) return ir('#/hoy');
    if (!esCoord()) PREMIOS_EQUIPO = S.usuario.equipo;
    var eq = PREMIOS_EQUIPO, ruta = location.hash, c = GAN_CACHE[eq];
    if (c && Date.now() - c.t < 180000) return pintaGanancias(c);
    // Primero la última copia guardada en el teléfono (si hay), después la nueva.
    var guardada = Store.get('gan:' + eq).then(function (x) { if (x && x.real && location.hash === ruta && !GAN_CACHE[eq]) { pintaGanancias(x); return true; } return false; }).catch(function () { return false; });
    guardada.then(function (hay) { if (!hay && location.hash === ruta && !GAN_CACHE[eq]) { window.__pomOK = true; $app.innerHTML = top() + '<div class="cargando" role="status"><div class="spin"></div><span class="muted">Calculando las ganancias… puede tardar hasta 30 segundos.</span></div>' + tabs(esCoord() ? 'ind' : 'pago'); } });
    // Si n8n no responde, o contesta algo incompleto, se dice por qué (coordinación ve el ejemplo; el equipo, un aviso).
    API.ganancias(eq).then(function (r) {
      if (!r || !Array.isArray(r.dias) || !r.dias.length || !Array.isArray(r.semanas) || !r.semanas.length) return { t: Date.now(), real: false, motivo: 'respuesta incompleta de n8n' + (r && r.error ? ': ' + r.error : '') };
      return { t: Date.now(), real: true, datos: ganDesdeServidor(r) };
    }, function (e) { return { t: Date.now(), real: false, motivo: e && e.name === 'AbortError' ? 'n8n tardó más de 40 s' : e && e.status ? 'n8n respondió ' + e.status : 'sin conexión con n8n' }; })
      .then(function (x) {
        if (location.hash !== ruta) { if (x.real) GAN_CACHE[eq] = x; return; }
        try { pintaGanancias(x); GAN_CACHE[eq] = x; if (x.real) Store.set('gan:' + eq, x).catch(function () {}); }
        catch (e) { var y = { t: Date.now(), real: false, motivo: 'datos de n8n con otro formato (' + (e && e.message || e) + ')' }; GAN_CACHE[eq] = y; pintaGanancias(y); }
      }).catch(error);
  }
  function pintaGanancias(cache) {
    var eq = PREMIOS_EQUIPO, real = cache && cache.real;
    if (!esCoord() && !real) {
      return pinta(top({ back: '#/pago', sup: nombreEquipo(eq), titulo: 'Ganancias' }) + avisos() +
        '<main><div class="card" style="gap:8px"><span style="font-size:16px">Tus ganancias se están preparando</span><span class="muted">Aquí vas a ver lo que lleva ganado tu equipo en servicios y premios. Si no aparece en unos minutos, desliza hacia abajo para actualizar.</span>' + (cache && cache.motivo ? '<span class="muted" style="font-size:12px">Detalle: ' + esc(cache.motivo) + '</span>' : '') + '</div>' +
        '<a class="btn sec2" href="#/pago">Ver Mi pago</a></main>' + tabs('pago'));
    }
    if (!GANANCIAS_EJEMPLO[eq] && !real) eq = PREMIOS_EQUIPO = 'Limpi-Ar';
    var g = real ? cache.datos.g : GANANCIAS_EJEMPLO[eq], pd = real ? cache.datos.pd : PREMIOS_EJEMPLO[eq];
    // Reglas: las de n8n traducidas; si no sirven, las de siempre (nunca se deja una regla rota).
    PREMIOS_REGLAS_EQ[eq] = (real && reglasDesdeServidor(cache.datos.reglas, eq)) || JSON.parse(JSON.stringify(REGLAS_BASE[eq] || REGLAS_BASE['Limpi-Ar']));
    var R = reglasDe(eq, pd.semanaServ), sem = GAN_PERIODO === 'semana';
    var $ = function (n) { return '$' + Math.round(n).toLocaleString('es-MX'); };
    // ----- Totales del período
    var barras, total, servicios, valor, premios, proy, rango, diasTrab;
    if (sem) {
      barras = g.dias.map(function (d) { return { k: d[1], top: d[0], bot: d[1], serv: d[2], val: d[3], pre: d[4], hoy: d[5] === 'hoy', progN: d[6] || 0, progV: d[7] || 0 }; });
      rango = g.rango || '18 – 24 dic';
    } else {
      barras = g.semanas.map(function (w, i) { return { k: 'w' + i, top: 'Sem ' + (i + 1), bot: w[0].replace(' dic', '').replace(' nov', ''), serv: w[1], val: w[2], pre: w[3], hoy: w[4] === 'en curso', progN: w[5] || 0, progV: w[6] || 0, estado: w[4] }; });
      rango = g.mes || 'Diciembre 2026';
    }
    servicios = barras.reduce(function (t, b) { return t + b.serv; }, 0);
    valor = barras.reduce(function (t, b) { return t + b.val; }, 0);
    premios = barras.reduce(function (t, b) { return t + b.pre; }, 0);
    proy = barras.reduce(function (t, b) { return t + b.progV; }, 0);
    total = valor + premios;
    diasTrab = sem ? barras.filter(function (b) { return b.serv > 0; }).length : 0;
    if (!GAN_SEL || !barras.some(function (b) { return b.k === GAN_SEL; })) GAN_SEL = (barras.filter(function (b) { return b.hoy; })[0] || barras[0]).k;
    var sel = barras.filter(function (b) { return b.k === GAN_SEL; })[0];
    // ----- Gráfico de barras (servicios + premios; lo programado con rayas)
    var max = Math.max.apply(null, barras.map(function (b) { return b.val + b.pre + b.progV; })) || 1;
    var chart = '<div style="display:grid;grid-template-columns:repeat(' + barras.length + ',1fr);gap:6px;align-items:end;padding-top:6px">' + barras.map(function (b) {
      var h = function (v) { return Math.round(v / max * 118); };
      var on = b.k === GAN_SEL;
      var col = '<div style="display:flex;flex-direction:column;justify-content:flex-end;height:118px;width:100%;max-width:34px;margin:0 auto">' +
        (b.progV ? '<div style="height:' + h(b.progV) + 'px;border:1px dashed rgba(250,248,243,.55);border-bottom:0;background:repeating-linear-gradient(135deg,rgba(250,248,243,.10) 0 4px,transparent 4px 8px)"></div>' : '') +
        (b.pre ? '<div style="height:' + h(b.pre) + 'px;background:var(--laton)"></div>' : '') +
        (b.val ? '<div style="height:' + h(b.val) + 'px;background:' + (on ? 'var(--sobre)' : 'rgba(250,248,243,.62)') + '"></div>' : '') +
        (!b.val && !b.pre && !b.progV ? '<div style="height:3px;background:rgba(250,248,243,.25)"></div>' : '') + '</div>';
      return '<button data-act="ganSel" data-v="' + b.k + '" style="background:none;border:0;padding:0;color:var(--sobre);display:flex;flex-direction:column;align-items:center;gap:5px">' + col +
        '<span style="font-size:11px;line-height:13px;' + (on ? 'font-weight:600' : 'opacity:.7') + '">' + b.top + '</span>' +
        '<span style="font-size:11px;line-height:13px;width:26px;height:18px;display:flex;align-items:center;justify-content:center;border-radius:999px;' + (on ? 'background:var(--laton);color:var(--tinta);font-weight:600' : (b.hoy ? 'border:1px solid var(--laton)' : 'opacity:.7')) + '">' + (sem ? b.bot : (b.hoy ? '•' : '')) + '</span></button>';
    }).join('') + '</div>' +
      '<div style="display:flex;gap:14px;justify-content:center;font-size:11px;opacity:.85;margin-top:4px"><span><i style="display:inline-block;width:9px;height:9px;background:var(--sobre);margin-right:5px"></i>Servicios</span><span><i style="display:inline-block;width:9px;height:9px;background:var(--laton);margin-right:5px"></i>Premios</span><span><i style="display:inline-block;width:9px;height:9px;border:1px dashed var(--sobre);margin-right:5px"></i>Programado</span></div>';
    var tabsPer = '<div style="display:grid;grid-template-columns:1fr 1fr">' + [['semana', 'Semana'], ['mes', 'Mes']].map(function (x) { var on = GAN_PERIODO === x[0]; return '<button data-act="ganPeriodo" data-v="' + x[0] + '" style="background:none;border:0;border-bottom:2px solid ' + (on ? 'var(--laton)' : 'rgba(250,248,243,.15)') + ';color:var(--sobre);padding:10px 0;font-size:14px;' + (on ? 'font-weight:600' : 'opacity:.7') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var hero = '<div style="background:var(--tinta);color:var(--sobre);padding:0 16px 16px;display:flex;flex-direction:column;gap:12px">' + tabsPer +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:0"><span style="font-size:13px;opacity:.75">' + rango + '</span>' +
      '<b id="ganTotal" data-v="' + total + '" style="font-size:48px;line-height:56px;font-weight:300;font-variant-numeric:tabular-nums;letter-spacing:-1px">$0</b>' +
      '<span style="font-size:12px;color:var(--laton)">▲ ' + g.vsAnterior + '% vs ' + (sem ? 'la semana pasada a esta altura' : (g.mesAnterior || 'noviembre')) + '</span></div>' + chart +
      '<div style="display:flex;justify-content:space-between;font-size:13px;border-top:1px solid rgba(250,248,243,.15);padding-top:10px"><span style="opacity:.8">Proyectado ' + (sem ? (g.cierreSemana || 'al jueves 24') : (g.cierreMes || 'al 31 de diciembre')) + '</span><b style="font-weight:500">' + $(total + proy) + '</b></div>' +
      (sem && R.semana.monto && servicios + barras.reduce(function (t, b) { return t + b.progN; }, 0) >= R.semana.min ? '<div style="font-size:12px;color:var(--laton);text-align:center;margin-top:-4px">…y desbloqueas Meta semanal nivel ' + R.semana.nivel + ': +' + $(R.semana.monto) + '</div>' : '') + '</div>';
    // ----- Detalle del día (o semana) tocado
    var det = '';
    if (sem) {
      var items = g.detalle[sel.k];
      var nombreDia = { Vie: 'Viernes', 'Sáb': 'Sábado', Dom: 'Domingo', Lun: 'Lunes', Mar: 'Martes', 'Mié': 'Miércoles', Jue: 'Jueves' }[sel.top] + ' ' + sel.bot;
      det = '<section class="sec"><div class="row"><span class="lbl">' + nombreDia + (sel.hoy ? ' · hoy' : '') + '</span><b style="font-weight:500;font-variant-numeric:tabular-nums">' + $(sel.val + sel.pre) + '</b></div>' +
        (items === undefined ? '<div class="card"><span style="font-size:14px">' + sel.progN + ' servicio' + (sel.progN === 1 ? '' : 's') + ' programado' + (sel.progN === 1 ? '' : 's') + '</span><span class="muted" style="font-size:13px">Si los terminas, sumas ' + $(sel.progV) + '.</span></div>'
          : (items.length ? '<div class="list">' + items.map(function (x) { var pr = x[3]; return '<div class="row"><div style="display:flex;align-items:center;gap:10px;min-width:0">' + (pr ? '<span style="width:26px;height:26px;border-radius:999px;background:var(--laton);color:var(--tinta);display:flex;align-items:center;justify-content:center;flex:none;transform:scale(.8)">' + PICON.estrella + '</span>' : '<span style="width:26px;height:26px;border-radius:999px;background:var(--cenote-t);color:var(--cenote-osc);display:flex;align-items:center;justify-content:center;flex:none;font-size:12px">✓</span>') + '<div style="display:flex;flex-direction:column;min-width:0"><span style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(pr ? x[1] : x[0]) + '</span><span class="muted" style="font-size:12px">' + esc(pr ? 'Premio' : x[1]) + '</span></div></div><span style="font-variant-numeric:tabular-nums;' + (pr ? 'color:var(--cenote-osc)' : '') + '">' + (pr ? '+' : '') + $(x[2]) + '</span></div>'; }).join('') + '</div>' : '<div class="card"><span class="muted">Día libre.</span></div>')) + '</section>';
    } else {
      det = '<section class="sec"><div class="row"><span class="lbl">Semana ' + sel.bot + ' dic</span><b style="font-weight:500">' + $(sel.val + sel.pre) + '</b></div><div class="list">' +
        '<div class="row"><span style="font-size:14px">' + sel.serv + ' servicios</span><span>' + $(sel.val) + '</span></div><div class="row"><span style="font-size:14px">Premios</span><span style="color:var(--cenote-osc)">+' + $(sel.pre) + '</span></div>' +
        (sel.progV ? '<div class="row"><span style="font-size:14px">' + sel.progN + ' servicios programados</span><span class="muted">' + $(sel.progV) + '</span></div>' : '') +
        '<div class="row"><span class="muted" style="font-size:13px">' + esc(sel.estado) + '</span><span class="muted" style="font-size:13px">' + (sel.estado.indexOf('Pagado') === 0 ? 'Ver PDF →' : '') + '</span></div></div></section>';
    }
    // ----- Recibo del período
    var reemb = sem ? g.reembolsos : g.reembolsos;
    var linea = function (a, v, extra) { return '<div class="row" style="' + (extra || '') + '"><span style="font-size:14px">' + a + '</span><span style="font-size:14px;font-variant-numeric:tabular-nums">' + v + '</span></div>'; };
    var recibo = '<section class="sec"><span class="lbl">Resumen ' + (sem ? 'de la semana' : 'del mes') + '</span><div class="card" style="gap:10px">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + [servicios + ' servicios', sem ? diasTrab + ' días trabajados' : '4 semanas', $(valor / Math.max(1, servicios)) + ' por servicio', '+' + Math.round(premios / Math.max(1, valor) * 100) + '% extra en premios'].map(function (c) { return '<span class="tag">' + c + '</span>'; }).join('') + '</div>' +
      linea('Servicios terminados', $(valor)) + linea('Premios', '+' + $(premios), 'color:var(--cenote-osc)') +
      linea('<b style="font-weight:500">Ganancias</b>', '<b style="font-weight:500">' + $(total) + '</b>', 'border-top:1px solid var(--piedra);padding-top:8px') + '</div></section>';
    // ----- Retos (anillos de progreso)
    function anillo(hecho, de, icon) {
      var r = 22, c = 2 * Math.PI * r, k = Math.max(0, Math.min(1, hecho / de)), lleno = k >= 1;
      return '<span style="position:relative;width:56px;height:56px;display:inline-flex;align-items:center;justify-content:center;color:' + (lleno ? 'var(--laton)' : 'var(--cenote-osc)') + '"><svg width="56" height="56" viewBox="0 0 56 56" style="position:absolute;inset:0;transform:rotate(-90deg)"><circle cx="28" cy="28" r="' + r + '" fill="none" stroke="var(--caliza)" stroke-width="5"/><circle cx="28" cy="28" r="' + r + '" fill="none" stroke="' + (lleno ? 'var(--laton)' : 'var(--cenote)') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (c * k).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>' + PICON[icon] + '</span>';
    }
    var retos = [
      (function () { var x = diaSig(R, pd.hoy); return ['rayo', x.nombre, pd.hoy, x.de, 'servicios hoy', x.monto]; })(),
      ['cal', 'Meta semanal · nivel ' + R.semana.nivel, pd.semanaServ, R.semana.min, 'servicios esta semana', R.semana.monto],
      (function () { var x = rachaSig(R, pd.rachaServ, pd.rachaNivel); return x ? ['llama', 'Racha · nivel ' + x.nivel, x.hecho, x.serv, 'en ' + x.dias + ' días seguidos', x.monto] : ['llama', 'Racha · máxima', 1, 1, 'nivel máximo', 0]; })(),
      ['lupa', 'Ojo de mantenimiento', pd.semana.embudo[3], pd.semana.embudo[1], 'aprobados ya resueltos', R.hallazgo]
    ];
    var retosH = '<section class="sec"><div class="row"><span class="lbl">Retos activos</span>' + (esCoord() ? '<a href="#/premios" class="muted" style="font-size:12px">Ver todos →</a>' : '') + '</div>' +
      '<div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory">' + retos.map(function (r) {
        var falta = Math.max(0, r[3] - r[2]);
        return '<div class="card" style="width:156px;min-width:156px;flex:none;scroll-snap-align:start;align-items:flex-start;gap:6px">' + anillo(r[2], r[3], r[0]) +
          '<span style="font-size:14px;font-weight:500">' + r[1] + '</span><span class="muted" style="font-size:12px">' + r[2] + ' de ' + r[3] + ' ' + r[4] + '</span>' +
          '<span style="font-size:13px;color:var(--cenote-osc)">' + (r[1] === 'Ojo de mantenimiento' ? '+' + $(r[5].validado) + ' aprobado · +' + $(r[5].resuelto) + ' resuelto' : (falta ? 'Faltan ' + falta + ' · +' + $(r[5]) : 'Logrado · +' + $(r[5]))) + '</span></div>';
      }).join('') + '</div></section>';
    // ----- Billetera / estado de cuenta
    var w = g.semanas, actual = w.filter(function (x) { return x[4] === 'en curso'; })[0] || w[w.length - 1] || [0, 0, 0, 0], aCobrar = actual[2] + actual[3] + g.reembolsos;
    var pagadas = w.filter(function (x) { return /^Pagado/.test(x[4]); });
    var mov = g.movimientos || [
      ['lun 21', 'Servicios y premios del día', g.dias[3][3] + g.dias[3][4]],
      ['dom 20', 'Servicios y premios del día', g.dias[2][3] + g.dias[2][4]],
      ['sáb 19', 'Servicios y premios del día', g.dias[1][3] + g.dias[1][4]],
      ['sáb 19', 'Reembolso ticket de compra', g.reembolsos],
      ['vie 18', 'Servicios y premios del día', g.dias[0][3] + g.dias[0][4]],
      ['vie 18', 'Pago recibido · semana 11 – 17 dic', -(w[2][2] + w[2][3])]
    ];
    mov = mov.filter(function (m) { return m[2] !== 0; });
    var pagos = g.pagos || pagadas.slice().reverse().map(function (x) { return [x[0], x[4], x[1], x[2] + x[3]]; });
    var saldo = aCobrar, filas = mov.map(function (m) { var h = '<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px"><span style="font-size:14px">' + m[1] + '</span><span style="font-size:14px;font-variant-numeric:tabular-nums;' + (m[2] < 0 ? '' : 'color:var(--cenote-osc)') + '">' + (m[2] < 0 ? '−' + $(-m[2]) : '+' + $(m[2])) + '</span><span class="muted" style="font-size:12px">' + m[0] + '</span><span class="muted" style="font-size:12px;text-align:right;font-variant-numeric:tabular-nums">Saldo ' + $(saldo) + '</span></div>'; saldo -= m[2]; return h; }).join('');
    var billetera = '<section class="sec"><span class="lbl">Estado de cuenta</span>' +
      '<div class="card" style="border-top:2px solid var(--cenote);gap:4px"><span class="muted" style="font-size:13px">Saldo a cobrar</span><span style="font-size:34px;line-height:40px;font-weight:300;font-variant-numeric:tabular-nums">' + $(aCobrar) + '</span>' +
      '<span style="font-size:13px">Se paga el <b style="font-weight:500">' + g.cobro + '</b> por transferencia al equipo</span></div>' +
      '<div class="list">' + filas + '</div>' +
      '<span class="lbl" style="margin-top:8px">Pagos anteriores</span><div class="list">' + pagos.map(function (x) { return '<div class="row"><div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:14px">Semana ' + esc(x[0]) + '</span><span class="muted" style="font-size:12px">' + esc(x[1]) + ' · ' + x[2] + ' servicios · ' + (x[4] ? '<a href="' + esc(x[4]) + '" target="_blank" rel="noopener">PDF</a>' : 'PDF') + '</span></div><span style="font-size:14px;font-variant-numeric:tabular-nums">' + $(x[3]) + '</span></div>'; }).join('') + '</div></section>';
    var selector = '<div class="chips" style="justify-content:center">' + Object.keys(GANANCIAS_EJEMPLO).map(function (e) { return '<button class="chip ' + (e === eq ? '' : 'off') + '" data-act="ganEquipo" data-v="' + esc(e) + '">' + esc(e === 'Kaoba Team' ? 'K Team' : e) + '</button>'; }).join('') + '</div>';
    var cabeza = esCoord()
      ? top({ back: '#/indicadores', sup: real ? 'Datos reales' : 'Vista previa', titulo: 'Ganancias' }) +
        '<div class="banner demo" style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap"><span>Coordinación · ' + (real ? 'datos reales' : 'datos de ejemplo · ' + esc(cache.motivo || 'n8n no respondió')) + '</span>' + selector + '</div>'
      : top({ back: '#/pago', sup: nombreEquipo(eq), titulo: 'Ganancias' }) + avisos();
    var avisoT = g.aviso ? '<div class="card" style="background:var(--miel-t);border:0"><span style="font-size:14px">' + esc(g.aviso) + '</span><span class="muted" style="font-size:12px">Los montos aparecen cuando coordinación apruebe las tarifas del equipo.</span></div>' : '';
    pinta(cabeza + hero +
      '<main style="padding-bottom:110px">' + avisoT + det + recibo + retosH + billetera +
      '<p class="muted" style="font-size:12px;line-height:17px;margin:0;text-align:center">Se paga al equipo completo cada viernes. Los premios se pagan cuando el trabajo ya se cobró al propietario o al huésped.</p>' +
      '</main>' + tabs(esCoord() ? 'ind' : 'pago'));
    var el = document.getElementById('ganTotal'); if (!el) return;
    var fin = Number(el.getAttribute('data-v')) || 0, t0 = null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = $(fin); return; }
    function paso(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 800), e = 1 - Math.pow(1 - k, 3); el.textContent = $(fin * e); if (k < 1) requestAnimationFrame(paso); }
    requestAnimationFrame(paso);
  }
  ACT.ganPeriodo = function (d) { GAN_PERIODO = d.v; GAN_SEL = null; render(); };
  ACT.ganSel = function (d) { GAN_SEL = d.v; render(); };
  ACT.ganEquipo = function (d) { PREMIOS_EQUIPO = d.v; GAN_SEL = null; render(); };

  // ---------- Inventario de propiedad ----------
  // Un servicio de tipo "Inventario" (lo crea coordinación cuando el propietario lo contrata) se hace con este formulario:
  // cantidades por sección + al menos una foto por sección. Se manda a n8n (POST inventario) y queda en la carpeta del servicio.
  var INV_SECCIONES = [
    { id: 'blancos', nombre: 'Blancos', items: ['Juegos de sábanas', 'Fundas de almohada', 'Almohadas', 'Edredones y cobijas', 'Toallas de baño', 'Toallas de mano', 'Toallas de alberca', 'Tapetes de baño'] },
    { id: 'cocina', nombre: 'Cocina', items: ['Platos grandes', 'Platos chicos', 'Platos hondos', 'Vasos', 'Copas', 'Tazas', 'Cubiertos (juegos)', 'Sartenes', 'Ollas', 'Utensilios de cocina'] },
    { id: 'equipo', nombre: 'Equipamiento', items: ['Televisiones', 'Controles remotos', 'Cafetera', 'Licuadora', 'Microondas', 'Tostador', 'Plancha', 'Secadora de pelo', 'Ventiladores'] },
    { id: 'exterior', nombre: 'Exterior y otros', items: ['Camastros', 'Sombrillas', 'Cojines de exterior', 'Asador', 'Botiquín', 'Extintor'] }
  ];
  var INV_ABIERTA = 'blancos';
  function invBorrador(c) { return Store.get('inv:' + c).then(function (b) { return b || { items: {}, fotos: {}, notas: '' }; }); }
  function invGuardar(c, b) { return Store.set('inv:' + c, b); }
  function invPremio(tam) { var R = PREMIOS_REGLAS_EQ['Limpi-Ar']; return R.inventario[tam] || null; }
  function vistaInventario(codigo) {
    cargando();
    Promise.all([API.servicio(codigo), invBorrador(codigo)]).then(function (r) {
      var sv = r[0], b = r[1], $ = function (n) { return '$' + Number(n).toLocaleString('es-MX'); };
      var conFoto = INV_SECCIONES.filter(function (x) { return (b.fotos[x.id] || []).length; }).length, listo = conFoto === INV_SECCIONES.length;
      var premio = invPremio(sv.tamano);
      var secs = INV_SECCIONES.map(function (sec) {
        var abierta = INV_ABIERTA === sec.id, fotos = b.fotos[sec.id] || [], cant = b.items[sec.id] || {};
        var total = Object.keys(cant).reduce(function (t, k) { return t + (cant[k] || 0); }, 0);
        var head = '<button data-act="invSec" data-s="' + sec.id + '" class="row" style="width:100%;background:none;border:0;padding:12px 14px;color:var(--tinta);text-align:left"><span style="font-size:16px;font-weight:500">' + sec.nombre + '</span><span style="display:flex;align-items:center;gap:8px"><span class="tag ' + (fotos.length ? 'nuevo' : '') + '">' + (fotos.length ? fotos.length + ' foto' + (fotos.length > 1 ? 's' : '') : 'Falta foto') + '</span><span class="muted" style="font-size:13px">' + total + ' u.</span><span class="muted">' + (abierta ? '▴' : '▾') + '</span></span></button>';
        if (!abierta) return '<div class="card" style="padding:0">' + head + '</div>';
        var filas = sec.items.map(function (it, i) {
          var n = cant[it] || 0;
          return '<div class="row" style="padding:6px 0;border-top:1px solid var(--piedra)"><span style="font-size:14px">' + esc(it) + '</span><span style="display:flex;align-items:center;gap:10px">' +
            '<button data-act="invMenos" data-c="' + esc(codigo) + '" data-s="' + sec.id + '" data-i="' + i + '" aria-label="Menos" style="width:36px;height:36px;border:1px solid var(--piedra);background:var(--sobre);font-size:18px">−</button>' +
            '<b style="min-width:26px;text-align:center;font-weight:500;font-variant-numeric:tabular-nums">' + n + '</b>' +
            '<button data-act="invMas" data-c="' + esc(codigo) + '" data-s="' + sec.id + '" data-i="' + i + '" aria-label="Más" style="width:36px;height:36px;border:1px solid var(--cenote);background:var(--cenote-t);color:var(--cenote-osc);font-size:18px">+</button></span></div>';
        }).join('');
        var fts = '<div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px">' + fotos.map(function (f, i) { return '<button data-act="invQuitar" data-c="' + esc(codigo) + '" data-s="' + sec.id + '" data-i="' + i + '" aria-label="Quitar foto" style="position:relative;border:0;padding:0;background:none"><img class="thumb" src="' + objURL(f) + '" alt=""><span style="position:absolute;top:-6px;right:-6px;background:var(--tinta);color:var(--sobre);border-radius:999px;width:20px;height:20px;font-size:12px;line-height:20px">×</span></button>'; }).join('') +
          (fotos.length < 6 ? '<button class="btn sec2 sm" data-act="invFoto" data-c="' + esc(codigo) + '" data-s="' + sec.id + '" style="width:auto;padding:0 14px">' + ICON.cam + ' Foto de ' + sec.nombre.toLowerCase() + '</button>' : '') + '</div>';
        return '<div class="card" style="padding:0;border-top:2px solid var(--cenote)">' + head + '<div style="padding:0 14px 14px">' + filas + fts + '</div></div>';
      }).join('');
      pinta(top({ back: '#/s/' + codigo, sup: sv.codigo, titulo: 'Inventario' }) +
        '<main style="padding-bottom:150px"><div class="head"><span class="lbl">Inventario · Tamaño ' + esc(sv.tamano || '—') + '</span><h1 class="disp" style="font-size:30px;line-height:36px">' + esc(sv.propiedad) + '</h1></div>' +
        '<div class="card" style="gap:8px"><div class="row"><span style="font-size:14px">Secciones con foto</span><b style="font-weight:500">' + conFoto + ' de ' + INV_SECCIONES.length + '</b></div>' +
        '<div style="height:8px;background:var(--caliza);border-radius:4px;overflow:hidden"><div style="height:100%;width:' + Math.round(conFoto / INV_SECCIONES.length * 100) + '%;background:var(--cenote)"></div></div>' +
        '<span class="muted" style="font-size:13px">Cuenta lo que hay y saca al menos una foto de cada sección. Lo que falte o esté dañado, anótalo abajo.</span>' +
        '</div>' +
        secs +
        '<label class="f"><span class="lbl">Faltantes, daños o comentarios</span><textarea class="fld" data-in="invNotas" data-c="' + esc(codigo) + '" placeholder="Ej.: faltan 2 copas; control de la TV de la recámara sin pilas">' + esc(b.notas || '') + '</textarea></label>' +
        '</main><div class="foot"><button class="btn" id="btnInv" data-act="invEnviar" data-c="' + esc(codigo) + '"' + (listo ? '' : ' disabled') + '>' + (listo ? 'Enviar inventario' : 'Falta foto en ' + (INV_SECCIONES.length - conFoto) + (INV_SECCIONES.length - conFoto > 1 ? ' secciones' : ' sección')) + '</button></div>');
    }).catch(error);
  }
  function invCambio(c, fn) { return invBorrador(c).then(function (b) { fn(b); return invGuardar(c, b); }).then(render); }
  ACT.invSec = function (d) { INV_ABIERTA = INV_ABIERTA === d.s ? null : d.s; render(); };
  ACT.invMas = function (d) { invCambio(d.c, function (b) { var it = INV_SECCIONES.filter(function (x) { return x.id === d.s; })[0].items[+d.i]; b.items[d.s] = b.items[d.s] || {}; b.items[d.s][it] = (b.items[d.s][it] || 0) + 1; }); };
  ACT.invMenos = function (d) { invCambio(d.c, function (b) { var it = INV_SECCIONES.filter(function (x) { return x.id === d.s; })[0].items[+d.i]; b.items[d.s] = b.items[d.s] || {}; b.items[d.s][it] = Math.max(0, (b.items[d.s][it] || 0) - 1); }); };
  ACT.invFoto = function (d) {
    var sv = S.cache[d.c] || {};
    tomarFoto((sv.propiedad || '') + ' · Inventario', function (blob) { invCambio(d.c, function (b) { (b.fotos[d.s] = b.fotos[d.s] || []).push(blob); }); }, true);
  };
  ACT.invQuitar = function (d) { invCambio(d.c, function (b) { (b.fotos[d.s] || []).splice(+d.i, 1); }); };
  IN.invNotas = function (d, el) { invBorrador(d.c).then(function (b) { b.notas = el.value; return invGuardar(d.c, b); }); };
  ACT.invEnviar = function (d) {
    var listo = ocupado('btnInv', 'Enviando…');
    Promise.all([API.servicio(d.c), invBorrador(d.c)]).then(function (r) {
      var sv = r[0], b = r[1], archivos = [];
      INV_SECCIONES.forEach(function (sec) { (b.fotos[sec.id] || []).forEach(function (f, i) { archivos.push({ campo: 'foto', blob: f, nombre: sec.id + '_' + String(i + 1).padStart(2, '0') + '.jpg' }); }); });
      return API.inventario({ codigo: d.c, propiedad: sv.propiedad, tamano: sv.tamano || '', fecha: hoy(), hora_fin: new Date().toISOString(), items: b.items, notas: b.notas || '', supervisor: S.usuario.nombre || '', reportado_por: S.usuario.email || '' }, archivos);
    }).then(function () {
      return Store.del('inv:' + d.c).then(function () { return Store.get('terminados'); }).then(function (t) { t = t || {}; t[d.c] = Date.now(); return Store.set('terminados', t); });
    }).then(function () { toast('Inventario enviado. Gracias.'); ir('#/hoy'); }).catch(function () { listo(); toast('No se pudo guardar. Intenta de nuevo.'); });
  };

  function vistaAprobar() {
    if (!esCoord()) return ir('#/hoy');
    cargando();
    API.porConfirmar().then(function (r) {
      var l = r.servicios || [];
      var h = l.map(function (sv) {
        return '<div class="card" style="gap:8px"><div class="row"><span class="prop">' + esc(sv.propiedad) + '</span><span class="pill revisar">Por aprobar</span></div>' +
          '<div class="wrap"><span class="tag tipo">' + esc(sv.tipo) + '</span><span class="tag">' + esc(sv.tamano || '—') + '</span><span class="tag">' + esc(nombreEquipo(sv.equipo)) + '</span></div>' +
          '<span style="font-size:14px">' + esc(fechaCorta(sv.fechaISO)) + ' · ' + esc(sv.inicio) + ' – ' + esc(sv.fin) + '</span>' +
          '<span class="muted">' + esc(sv.motivo || sv.origen || '') + '</span>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sec2" data-act="aprDescartar" data-c="' + esc(sv.codigo) + '">Descartar</button><button class="btn" data-act="aprAprobar" data-c="' + esc(sv.codigo) + '" data-p="' + esc(sv.propiedad) + '">Aprobar</button></div></div>';
      }).join('');
      pinta(top() + avisos() + '<main><div class="head"><span class="lbl">Coordinación</span><h1 class="disp">Refresh por aprobar</h1></div>' +
        '<span class="muted">El sistema propone un Refresh cuando una propiedad lleva 10 días sin servicio, sin huésped hospedado y sin llegadas en los próximos 3 días. Si nadie lo aprueba antes de la fecha propuesta, se descarta solo y vuelve a proponerse al día siguiente si la propiedad sigue igual.</span>' +
        (h || '<div class="card"><span style="font-size:15px">No hay Refresh por aprobar.</span></div>') + '</main>' + tabs('hoy'));
    }).catch(error);
  }
  ACT.aprAprobar = function (d) {
    API.confirmarServicio(d.c).then(function () { AVISOS_HOY.t = 0; toast('Aprobado: ya aparece en el plan del equipo.'); render(); }).catch(function () { toast('No se pudo aprobar. Intenta de nuevo.'); });
  };
  ACT.aprDescartar = function (d) {
    dialogo({ titulo: 'Descartar Refresh', texto: 'No se programa. Si la propiedad sigue sin servicio, el sistema lo vuelve a proponer mañana.', campo: true, opcional: true, placeholder: 'Motivo (opcional), ej. el owner está en la propiedad', aceptar: 'Descartar' }).then(function (c) {
      if (c === null) return;
      API.descartarServicio(d.c, c).then(function () { AVISOS_HOY.t = 0; toast('Refresh descartado.'); render(); }).catch(function () { toast('No se pudo guardar. Intenta de nuevo.'); });
    });
  };

  // ---------- Nuevo servicio (solo coordinación) ----------
  // Lo crea un coordinador: queda PROGRAMADO directo (no pasa por aprobación).
  var TIPOS_SV = ['Refresh', 'Check-in', 'Check-out', 'Check-out + Check-in', 'Profunda', 'Limpieza general con huésped', 'Inventario', 'Áreas comunes', 'Especial'];
  var TAM_IDX = { S: 0, M: 1, L: 2, XL: 3 };
  var N = null;
  function equipoPorRegla(prop, tipo) {
    if (tipo === 'Especial') return 'Sanit Solutions';
    return /kaoba|tankah/i.test(prop || '') ? 'Kaoba Team' : 'Limpi-Ar';
  }
  // Lista completa de propiedades activas del Maestro de Owners, en orden alfabético; la búsqueda ignora acentos y mayúsculas.
  function sinAcentos(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function ordenProps(l) { return (l || []).slice().sort(function (a, b) { return sinAcentos(a.id).localeCompare(sinAcentos(b.id), 'es', { numeric: true }); }); }
  function filtraProps(l, q) { q = sinAcentos(q).trim(); return ordenProps(l).filter(function (p) { return !q || q.split(/\s+/).every(function (w) { return sinAcentos(p.id).indexOf(w) >= 0; }); }); }
  // estado: 'Activa' (o vacío), 'Onboarding', 'Propuesta', 'Stand By'. Las de baja no llegan.
  function esActiva(p) { return !p.estado || /activa/i.test(p.estado); }
  function cuentaProps(n, total, l) {
    var act = (l || []).filter(esActiva).length, otras = (l || []).length - act;
    return n !== total ? n + ' de ' + total + ' propiedades' : total + ' propiedades';
  }
  function filasProps(l) {
    return l.map(function (p) { return '<button class="row" style="background:none;border:0;padding:9px 2px;text-align:left;width:100%" data-act="nProp" data-p="' + esc(p.id) + '"><span style="font-size:15px">' + esc(p.id) + (p.provisional ? ' <span class="muted" style="font-size:12px">· provisional</span>' : '') + '</span><span class="muted" style="font-size:12px">' + esc(p.tamano || '—') + '</span></button>'; }).join('') || '<span class="muted">No hay coincidencias.</span>';
  }
  function sumarHoras(h, horas) { var m = aMin(h); if (m == null || !horas) return ''; m = Math.min(m + Math.round(horas * 60), 23 * 60 + 45); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function durNueva() { var d = (API.duraciones() || {})[N.tipo], i = TAM_IDX[N.tamano]; return d && i != null ? d[i] : null; }
  function vistaNuevo(q) {
    if (!esCoord()) return ir('#/hoy');
    cargando();
    var fecha = q && /^\d{4}-\d{2}-\d{2}$/.test(q.d || '') && q.d >= hoy() ? q.d : sumar(hoy(), 1);
    API.propiedades().then(function (props) {
      N = N || { tipo: 'Refresh', fechaISO: fecha, inicio: '09:00', cobro: 'POM (sin cobro)', busca: '' };
      N.props = props; pintaNuevo();
    }).catch(error);
  }
  function pintaNuevo() {
    var props = N.props || [], q = (N.busca || '').toLowerCase();
    var lista = filtraProps(props, q);
    var dur = durNueva(), autoFin = sumarHoras(N.inicio, dur || 3);
    if (!N.finTocado) N.fin = autoFin;
    if (!N.eqTocado) N.equipo = equipoPorRegla(N.propiedad, N.tipo);
    var propSel = N.propiedad
      ? '<div class="card" style="gap:4px;border-top:2px solid var(--cenote)"><div class="row"><span class="prop">' + esc(N.propiedad) + '</span><button class="btn sec2" style="min-height:34px;padding:4px 12px;font-size:13px" data-act="nCambiarProp">Cambiar</button></div><span class="muted">Tamaño ' + esc(N.tamano || '—') + ' · ' + esc(N.tipoProp || '—') +  '</span>' + (N.tamano ? '' : '<span class="muted" style="font-size:12px;color:#9a4b33">Sin tamaño en el Maestro de Owners: el fin no se calcula solo, pon el horario a mano.</span>') + '</div>'
      : '<input class="fld" id="nBusca" placeholder="Buscar entre ' + props.length + ' propiedades" data-in="nBusca" value="' + esc(N.busca || '') + '" autocomplete="off">' +
        '<span class="muted" id="nCuenta" style="font-size:12px">' + cuentaProps(lista.length, props.length, props) + '</span>' +
        '<div class="list" id="nLista" style="max-height:340px;overflow-y:auto">' + filasProps(lista) + '</div>';
    pinta(top({ back: '#/hoy', sup: 'Coordinación', titulo: 'Nuevo servicio' }) + avisos() +
      '<main style="padding-bottom:150px"><div class="head"><span class="lbl">Coordinación</span><h1 class="disp">Nuevo servicio</h1></div>' +
      '<section class="sec"><span class="lbl">1 · Propiedad</span>' + propSel + '</section>' +
      '<section class="sec"><span class="lbl">2 · Tipo de servicio</span><div class="chips">' + TIPOS_SV.map(function (t) { return '<button class="chip ' + (N.tipo === t ? '' : 'off') + '" data-act="nTipo" data-v="' + esc(t) + '" aria-pressed="' + (N.tipo === t) + '">' + esc(t) + '</button>'; }).join('') + '</div></section>' +
      '<section class="sec"><span class="lbl">3 · Cuándo</span>' +
        '<label class="f"><span class="lbl">Fecha</span><input class="fld" id="nFecha" type="date" min="' + hoy() + '" value="' + esc(N.fechaISO) + '" data-in="nCampo" data-k="fechaISO"></label>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="f"><span class="lbl">Inicio</span><input class="fld" id="nIni" type="time" step="900" value="' + esc(N.inicio) + '" data-in="nCampo" data-k="inicio"></label>' +
        '<label class="f"><span class="lbl">Fin</span><input class="fld" id="nFin" type="time" step="900" value="' + esc(N.fin || '') + '" data-in="nCampo" data-k="fin"></label></div>' +
        '<span class="muted" style="font-size:13px">' + (dur ? 'Duración estándar de ' + esc(N.tipo) + ' en tamaño ' + esc(N.tamano) + ': ' + String(dur).replace('.', ',') + ' h. El fin se calcula solo; puedes cambiarlo.' : (N.tipo === 'Especial' ? 'Especial: pon el horario que acordaste con el tercerizado.' : 'Elige la propiedad para calcular la duración.')) + '</span>' +
        (/Check-out/.test(N.tipo) ? '<label class="f"><span class="lbl">Salida de arrendatarios (opcional)</span><input class="fld" id="nSal" type="time" step="900" value="' + esc(N.salida || '') + '" data-in="nCampo" data-k="salida"></label>' : '') +
        (/Check-in/.test(N.tipo) ? '<label class="f"><span class="lbl">Fecha de llegada del huésped (opcional, si es otro día)</span><input class="fld" id="nLlegF" type="date" min="' + hoy() + '" value="' + esc(N.llegadaFecha || '') + '" data-in="nCampo" data-k="llegadaFecha"></label>' : '') +
        (/Check-in/.test(N.tipo) ? '<label class="f"><span class="lbl">Llegada del huésped (opcional)</span><input class="fld" id="nLleg" type="time" step="900" value="' + esc(N.llegada || '') + '" data-in="nCampo" data-k="llegada"></label>' : '') +
      '</section>' +
      '<section class="sec"><span class="lbl">4 · Equipo y cobro</span>' +
        '<label class="f"><span class="lbl">Equipo' + (N.eqTocado ? '' : ' · asignado por regla') + '</span><select class="fld" id="nEq" data-in="nEq">' + opcionesEquipo(N.equipo) + '</select></label>' +
        (N.equipo === OTRO ? bloqueProveedor(provEstado('n'), 'n') : '') +
        '<label class="f"><span class="lbl">Se cobra a</span><select class="fld" id="nCobro" data-in="nCampo" data-k="cobro">' + ['Huésped', 'Propietario', 'POM (sin cobro)'].map(function (c) { return '<option' + (c === N.cobro ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
        '<label class="f"><span class="lbl">Nota para ' + (N.equipo === OTRO ? 'el proveedor' : 'el equipo') + ' (opcional)</span><textarea class="fld" id="nNota" data-in="nCampo" data-k="nota" placeholder="Ej. el owner llega a las 18:00, dejar toallas extra">' + esc(N.nota || '') + '</textarea></label>' +
      '</section>' +
      '<span class="muted" id="nErr" style="color:#9a4b33" role="alert"></span>' +
      '</main><div class="foot"><button class="btn" id="btnCrear" data-act="nCrear"' + (N.propiedad ? '' : ' disabled') + '>Crear servicio</button><span class="muted" style="font-size:12px;text-align:center">Queda programado al instante y el equipo lo ve en su plan.</span></div>');
    if (!N.propiedad) { var b = document.getElementById('nBusca'); if (b && N.enfocar) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }
  }
  // Cada vez que se toca "+ Nuevo servicio" el formulario empieza vacío.
  ACT.nuevoServicio = function (d) { N = null; ir('#/nuevo' + (d && d.d ? '?d=' + d.d : '')); };
  IN.nBusca = function (d, el) {
    N.busca = el.value; N.enfocar = true;
    var l = filtraProps(N.props || [], el.value);
    var box = document.getElementById('nLista'), c = document.getElementById('nCuenta'); if (!box) return;
    box.innerHTML = filasProps(l); box.scrollTop = 0;
    if (c) c.textContent = cuentaProps(l.length, (N.props || []).length, N.props);
  };
  IN.nCampo = function (d, el) {
    N[d.k] = el.value;
    if (d.k === 'fin') N.finTocado = true;
    if (d.k === 'inicio' && !N.finTocado) { N.fin = sumarHoras(N.inicio, durNueva() || 3); var f = document.getElementById('nFin'); if (f) f.value = N.fin; }
  };
  IN.nEq = function (d, el) { var antes = N.equipo; N.equipo = el.value; N.eqTocado = true; if (antes === OTRO || el.value === OTRO) pintaNuevo(); };
  ACT.nProp = function (d) { var p = (N.props || []).find(function (x) { return x.id === d.p; }) || {}; N.propiedad = p.id; N.tamano = p.tamano; N.tipoProp = p.tipo; N.estadoProp = p.estado || ''; N.finTocado = false; pintaNuevo(); };
  ACT.nCambiarProp = function () { N.propiedad = null; N.enfocar = true; pintaNuevo(); };
  ACT.nTipo = function (d) {
    N.tipo = d.v; N.finTocado = false;
    if (/Check-out/.test(N.tipo) && N.inicio === '09:00') N.inicio = '11:00';
    if (!/Check-out/.test(N.tipo) && N.inicio === '11:00') N.inicio = '09:00';
    pintaNuevo();
  };
  ACT.nCrear = function () {
    var err = document.getElementById('nErr'); err.textContent = '';
    if (!N.propiedad) { err.textContent = 'Elige la propiedad.'; return; }
    if (!N.fechaISO || N.fechaISO < hoy()) { err.textContent = 'Elige una fecha de hoy en adelante.'; return; }
    if (aMin(N.inicio) == null || aMin(N.fin) == null || aMin(N.fin) <= aMin(N.inicio)) { err.textContent = 'La hora de fin tiene que ser después de la de inicio.'; return; }
    var datos = { propiedad: N.propiedad, tipo: N.tipo, fechaISO: N.fechaISO, inicio: N.inicio, fin: N.fin, equipo: N.equipo, llegada: N.llegada || '', llegadaFecha: N.llegadaFecha || '', salida: /Check-out/.test(N.tipo) ? (N.salida || '') : '', cobro: N.cobro, nota: (N.nota || '').trim(), tamano: N.tamano || '', tipoProp: N.tipoProp || '' };
    if (N.equipo === OTRO) {
      var pv = provDatos(provEstado('n'));
      if (typeof pv === 'string') { err.textContent = pv; return; }
      Object.assign(datos, pv); guardarProveedor({ nombre: pv.proveedor_nombre, modo: pv.proveedor_modo, telefono: pv.proveedor_telefono, costo: pv.costo_externo });
    }
    var listo = ocupado('btnCrear', 'Creando…');
    API.buscarDuplicado(datos.propiedad, datos.fechaISO, datos.tipo).then(function (dup) {
      if (!dup) return true;
      listo();
      return dialogo({ titulo: 'Ya hay un ' + dup.tipo + ' ese día', texto: dup.propiedad + ' · ' + fechaCorta(dup.fechaISO) + ' · ' + dup.inicio + ' – ' + dup.fin + ' (' + dup.codigo + ').\n¿Crear otro igual de todos modos?', aceptar: 'Crear otro', cancelar: 'Volver' }).then(function (ok) { if (ok) listo = ocupado('btnCrear', 'Creando…'); return !!ok; });
    }).then(function (seguir) {
      if (!seguir) return;
      return API.crearServicio(datos).then(function (r) {
        N = null; toast('Servicio creado' + (r && r.codigo ? ': ' + r.codigo : '') + '.');
        ir(r && r.codigo ? '#/s/' + r.codigo : '#/hoy');
      });
    }).catch(function (e) { listo(); if (e && e.sesion) return salir(); err.textContent = motivoError(e); });
  };

  // ---------- Proveedores externos (otro equipo / proveedor) ----------
  // "Solo esta vez": no usa la app. Coordinación le pasa el servicio por WhatsApp y lo cierra subiendo las fotos que mande.
  // Se paga aparte por Tesorería (no entra en la liquidación del viernes de los equipos).
  // "Lo vamos a usar seguido": n8n le crea un usuario tercerizado (entra con código por correo, ve solo sus servicios y su pago).
  var OTRO = '__otro__';
  function proveedoresGuardados() { try { return JSON.parse(localStorage.getItem('pom.proveedores') || '[]'); } catch (x) { return []; } }
  function guardarProveedor(p) {
    try {
      var l = proveedoresGuardados().filter(function (x) { return x.nombre.toLowerCase() !== p.nombre.toLowerCase(); });
      l.unshift(p); localStorage.setItem('pom.proveedores', JSON.stringify(l.slice(0, 20)));
    } catch (x) {}
  }
  function esExterno(eq) { return /^Externo · /.test(eq || ''); }
  function opcionesEquipo(actual) {
    var base = EQUIPOS.slice();
    proveedoresGuardados().forEach(function (p) { var v = p.modo === 'recurrente' ? p.nombre : 'Externo · ' + p.nombre; if (base.indexOf(v) < 0) base.push(v); });
    if (actual && actual !== OTRO && base.indexOf(actual) < 0) base.push(actual);
    return base.map(function (e) { return '<option value="' + esc(e) + '"' + (e === actual ? ' selected' : '') + '>' + esc(nombreEquipo(e)) + '</option>'; }).join('') +
      '<option value="' + OTRO + '"' + (actual === OTRO ? ' selected' : '') + '>+ Otro proveedor…</option>';
  }
  // Bloque que aparece al elegir "+ Otro proveedor…". P = estado del bloque (en N o en S.edit).
  function bloqueProveedor(P, pre) {
    var unica = P.modo !== 'recurrente';
    return '<div class="card" style="gap:12px;border-top:2px solid var(--laton)">' +
      '<span class="lbl" style="color:var(--tinta)">Otro proveedor</span>' +
      '<label class="f"><span class="lbl">Nombre del proveedor o persona</span><input class="fld" id="' + pre + 'PNom" data-in="provCampo" data-pre="' + pre + '" data-k="nombre" value="' + esc(P.nombre || '') + '" placeholder="Ej. Limpiezas Maya / Rosa Pérez" autocomplete="off"></label>' +
      '<label class="f"><span class="lbl">WhatsApp (opcional)</span><input class="fld" id="' + pre + 'PTel" type="tel" inputmode="tel" data-in="provCampo" data-pre="' + pre + '" data-k="telefono" value="' + esc(P.telefono || '') + '" placeholder="Ej. 984 123 4567"></label>' +
      '<div class="f"><span class="lbl">¿Cuánto lo vamos a usar?</span><div class="chips" style="display:grid;grid-template-columns:1fr 1fr">' +
        '<button class="chip ' + (unica ? '' : 'off') + '" data-act="provModo" data-pre="' + pre + '" data-v="unica" aria-pressed="' + unica + '">Solo esta vez</button>' +
        '<button class="chip ' + (unica ? 'off' : '') + '" data-act="provModo" data-pre="' + pre + '" data-v="recurrente" aria-pressed="' + !unica + '">Seguido</button></div></div>' +
      (unica
        ? '<span class="muted" style="font-size:13px;line-height:19px">No usa la app ni hace falta capacitarlo. Le mandas el servicio por WhatsApp desde la tarjeta y, al terminar, tú lo cierras subiendo las fotos que te mande. Se le paga aparte por Tesorería.</span>'
        : '<label class="f"><span class="lbl">Correo para entrar a la app</span><input class="fld" id="' + pre + 'PMail" type="email" data-in="provCampo" data-pre="' + pre + '" data-k="correo" value="' + esc(P.correo || '') + '" placeholder="correo@ejemplo.com" autocomplete="off"></label>' +
          '<span class="muted" style="font-size:13px;line-height:19px">Queda como tercerizado: entra con un código por correo y ve solo sus servicios y su pago, nunca códigos de acceso ni precios al cliente. Hace falta una capacitación corta (15 min) y aprobar sus tarifas en "Tarifas de equipos".</span>') +
      '<label class="f"><span class="lbl">Costo acordado por este servicio (MXN)</span><input class="fld" id="' + pre + 'PCosto" type="text" inputmode="numeric" data-in="provCampo" data-pre="' + pre + '" data-k="costo" value="' + esc(P.costo || '') + '" placeholder="$ 0"></label>' +
      '<span class="muted" style="font-size:12px">El costo tiene que quedar por debajo de lo que se cobra al cliente: la unidad tiene que ser rentable.</span>' +
      '</div>';
  }
  function provEstado(pre) { if (pre === 'n') return N.prov = N.prov || { modo: 'unica' }; S.edit.prov = S.edit.prov || { modo: 'unica' }; return S.edit.prov; }
  IN.provCampo = function (d, el) { provEstado(d.pre)[d.k] = el.value; };
  ACT.provModo = function (d) { if (d.pre === 'e') edLee(); provEstado(d.pre).modo = d.v; if (d.pre === 'n') pintaNuevo(); else pintaEditar(); };
  // Valida el bloque y devuelve los campos para n8n, o un texto de error.
  function provDatos(P) {
    var nom = (P.nombre || '').trim();
    if (nom.length < 3) return 'Escribe el nombre del proveedor.';
    if (P.modo === 'recurrente' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((P.correo || '').trim())) return 'Escribe un correo válido para que pueda entrar a la app.';
    var costo = P.costo ? Number(String(P.costo).replace(/[^\d.]/g, '')) : null;
    if (costo != null && (isNaN(costo) || costo < 0)) return 'El costo tiene que ser un número.';
    return {
      equipo: P.modo === 'recurrente' ? nom : 'Externo · ' + nom,
      proveedor_nombre: nom, proveedor_modo: P.modo === 'recurrente' ? 'recurrente' : 'unica',
      proveedor_telefono: (P.telefono || '').replace(/[^\d+]/g, ''), proveedor_correo: (P.correo || '').trim(), costo_externo: costo == null ? '' : costo
    };
  }
  // WhatsApp para el proveedor externo: datos del servicio, nunca códigos de acceso.
  function textoWhatsApp(sv) {
    return 'Hola, te escribe Coordinación de POM Living.\nServicio: ' + sv.tipo + '\nPropiedad: ' + sv.propiedad + '\nFecha: ' + fechaLarga(sv.fechaISO) + ', de ' + sv.inicio + ' a ' + sv.fin +
      (sv.nota ? '\nNota: ' + sv.nota : '') + '\nEl acceso te lo pasamos por el canal seguro. Al terminar, mándanos por aquí fotos de cada espacio (sala, cocina, recámaras, baños y exterior). Gracias.';
  }
  function telWa(t) { var d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d; return d; }

  // Cierre de un servicio externo "solo esta vez": coordinación sube las fotos que mandó el proveedor.
  var CX = null;
  function vistaCierreExterno(codigo) {
    if (!esCoord()) return ir('#/s/' + codigo);
    cargando();
    API.servicio(codigo).then(function (sv) {
      if (!CX || CX.codigo !== codigo) CX = { codigo: codigo, fotos: [], costo: sv.costoExterno || (proveedoresGuardados().filter(function (p) { return 'Externo · ' + p.nombre === sv.equipo; })[0] || {}).costo || '', comentario: '' };
      pinta(top({ back: '#/s/' + codigo, sup: sv.codigo, titulo: 'Cerrar servicio externo' }) +
        '<main style="padding-bottom:150px"><div class="head"><span class="lbl">' + esc(sv.tipo) + ' · ' + esc(nombreEquipo(sv.equipo)) + '</span><h1 class="disp" style="font-size:30px;line-height:36px">' + esc(sv.propiedad) + '</h1></div>' +
        '<span class="muted">Sube las fotos que te mandó el proveedor (al menos una por espacio). Quedan en la carpeta del servicio, como evidencia.</span>' +
        (CX.fotos.length ? '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' : '<div>') + CX.fotos.map(function (f, i) { return '<button data-act="cxQuitar" data-i="' + i + '" aria-label="Quitar foto" style="position:relative;border:0;padding:0;background:none"><img src="' + objURL(f) + '" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;display:block"><span style="position:absolute;top:4px;right:4px;background:var(--tinta);color:var(--sobre);border-radius:999px;width:22px;height:22px;font-size:13px;line-height:22px;text-align:center">×</span></button>'; }).join('') +
        '</div>' + (CX.fotos.length < 12 ? '<button class="ph empty" data-act="cxFoto" style="aspect-ratio:auto;min-height:' + (CX.fotos.length ? '64px' : '150px') + ';width:100%">' + ICON.cam + (CX.fotos.length ? 'Agregar más fotos' : 'Elegir las fotos que mandó el proveedor') + '</button>' : '') +
        '<span class="muted" style="font-size:12px">' + CX.fotos.length + ' de 12 fotos</span>' +
        '<label class="f"><span class="lbl">Costo final a pagar (MXN)</span><input class="fld" id="cxCosto" type="text" inputmode="numeric" placeholder="$ 0" value="' + esc(CX.costo) + '"></label>' +
        '<label class="f"><span class="lbl">Comentario (opcional)</span><textarea class="fld" id="cxCom" placeholder="Ej. quedó bien; faltó repasar la terraza">' + esc(CX.comentario) + '</textarea></label>' +
        '<span class="muted" id="cxErr" style="color:#9a4b33" role="alert"></span>' +
        '</main><div class="foot"><button class="btn" id="btnCx" data-act="cxEnviar"' + (CX.fotos.length ? '' : ' disabled') + '>' + (CX.fotos.length ? 'Marcar como realizado' : 'Falta al menos una foto') + '</button></div>');
    }).catch(error);
  }
  function cxGuardaCampos() { var c = document.getElementById('cxCosto'), m = document.getElementById('cxCom'); if (CX && c) CX.costo = c.value; if (CX && m) CX.comentario = m.value; }
  ACT.cxFoto = function () {
    cxGuardaCampos();
    // Las fotos llegan por WhatsApp: se eligen de la galería (sin forzar la cámara).
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = function () {
      var fs = Array.prototype.slice.call(inp.files || [], 0, 12 - CX.fotos.length);
      Promise.all(fs.map(function (f) { return procesarFoto(f, 'Proveedor externo'); })).then(function (bs) { CX.fotos = CX.fotos.concat(bs); render(); }).catch(function () { toast('No se pudo leer una foto.'); });
    };
    inp.click();
  };
  ACT.cxQuitar = function (d) { cxGuardaCampos(); CX.fotos.splice(+d.i, 1); render(); };
  ACT.cxEnviar = function () {
    cxGuardaCampos(); CX.costo = String(CX.costo).replace(/[^\d.]/g, '');
    var err = document.getElementById('cxErr'); err.textContent = '';
    if (!CX.fotos.length) { err.textContent = 'Sube al menos una foto.'; return; }
    if (CX.costo === '' || isNaN(Number(CX.costo))) { err.textContent = 'Escribe el costo final (0 si no se le paga).'; return; }
    var listo = ocupado('btnCx', 'Guardando…');
    var archivos = CX.fotos.map(function (f, i) { return { campo: 'foto', blob: f, nombre: 'externo_' + String(i + 1).padStart(2, '0') + '.jpg' }; });
    API.cierreExterno({ codigo: CX.codigo, costo_externo: Number(CX.costo), comentario: CX.comentario.trim(), cerrado_por: S.usuario.nombre || '', hora_fin: new Date().toISOString() }, archivos)
      .then(function () { var c = CX.codigo; CX = null; delete S.cache[c]; toast('Servicio externo cerrado.'); ir('#/s/' + c); })
      .catch(function (e) { listo(); err.textContent = motivoError(e); });
  };

  // ---------- Editar servicio (solo coordinación) ----------
  var EQUIPOS = ['Limpi-Ar', 'Kaoba Team', 'Sanit Solutions'];
  // Se editan los programados y por confirmar; un servicio EN CURSO solo puede cambiar de tipo, equipo o nota
  // (por ejemplo, un Check-in que resultó ser una Limpieza profunda).
  function editable(sv) { return sv.estado === 'PROGRAMADO' || sv.estado === 'POR CONFIRMAR' || sv.estado === 'EN CURSO'; }
  function aMin(h) { var m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function vistaEditar(codigo) {
    if (!esCoord()) return ir('#/s/' + codigo);
    cargando();
    API.servicio(codigo).then(function (sv) {
      if (!editable(sv)) { toast('Solo se editan servicios programados, por confirmar o en curso.'); return ir('#/s/' + codigo); }
      S.edit = { codigo: codigo, orig: sv, equipo: sv.equipo, tipo: sv.tipo, fechaISO: sv.fechaISO, inicio: sv.inicio, fin: sv.fin, nota: sv.nota || '', enCurso: sv.estado === 'EN CURSO' };
      pintaEditar();
    }).catch(error);
  }
  function edLee() {
    var E = S.edit; if (!E) return;
    [['eTipo', 'tipo'], ['eFecha', 'fechaISO'], ['eIni', 'inicio'], ['eFin', 'fin'], ['eNota', 'nota']].forEach(function (x) { var el = document.getElementById(x[0]); if (el) E[x[1]] = el.value; });
  }
  function pintaEditar() {
    var E = S.edit, sv = E.orig, codigo = E.codigo;
    pinta(top({ back: '#/s/' + codigo, sup: sv.codigo, titulo: 'Editar servicio' }) + avisos() +
        '<main style="padding-bottom:150px"><div class="head"><span class="lbl">' + esc(sv.tipo) + ' · Tamaño ' + esc(sv.tamano || '—') + '</span><h1 class="disp" style="font-size:30px;line-height:36px">' + esc(sv.propiedad) + '</h1></div>' +
        '<span class="muted">Hoy está ' + esc(fechaCorta(sv.fechaISO)) + ' · ' + esc(sv.inicio) + ' – ' + esc(sv.fin) + ' · ' + esc(nombreEquipo(sv.equipo)) + '. Al guardar, el equipo lo ve marcado como cambio en su plan' + (sv.fechaISO === hoy() ? ' y, como es para hoy, le llega aviso si no lo ve en 30 minutos' : '') + '.</span>' +
        '<label class="f"><span class="lbl">Tipo de servicio</span><select class="fld" id="eTipo">' + TIPOS_SV.concat(TIPOS_SV.indexOf(E.tipo) < 0 && E.tipo ? [E.tipo] : []).map(function (t) { return '<option' + (t === E.tipo ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>' +
        (E.enCurso ? '<span class="muted" style="font-size:13px">El servicio ya está en curso: se puede cambiar el tipo, el equipo o la nota. Lo que el equipo ya hizo (fotos y puntos marcados) se mantiene.</span>' +
          '<input type="hidden" id="eFecha" value="' + esc(E.fechaISO) + '"><input type="hidden" id="eIni" value="' + esc(E.inicio) + '"><input type="hidden" id="eFin" value="' + esc(E.fin) + '">'
        : '<label class="f"><span class="lbl">Fecha</span><input class="fld" id="eFecha" type="date" min="' + hoy() + '" value="' + esc(E.fechaISO) + '"></label>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="f"><span class="lbl">Inicio</span><input class="fld" id="eIni" type="time" step="900" value="' + esc(E.inicio) + '"></label>' +
        '<label class="f"><span class="lbl">Fin</span><input class="fld" id="eFin" type="time" step="900" value="' + esc(E.fin) + '"></label></div>') +
        '<label class="f"><span class="lbl">Equipo</span><select class="fld" id="eEq" data-in="eEq">' + opcionesEquipo(E.equipo) + '</select></label>' +
        (E.equipo === OTRO ? bloqueProveedor(provEstado('e'), 'e') : '') +
        '<label class="f"><span class="lbl">Nota para ' + (E.equipo === OTRO || esExterno(E.equipo) ? 'el proveedor' : 'el equipo') + ' (opcional)</span><textarea class="fld" id="eNota" placeholder="Ej. entrar por la puerta de servicio">' + esc(E.nota) + '</textarea></label>' +
        '<span class="muted" id="eErr" style="color:#9a4b33" role="alert"></span>' +
        '<div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--piedra);display:flex;flex-direction:column;gap:6px"><span class="lbl">¿El servicio ya no se hace?</span><button class="btn sec2" data-act="editCancelar" style="color:#9a4b33;border-color:#9a4b33">Cancelar este servicio</button></div>' +
        '</main><div class="foot"><button class="btn" id="btnGuardarEd" data-act="editGuardar">Guardar cambios</button><a class="btn sec2" href="#/s/' + esc(codigo) + '">Volver sin cambiar</a></div>');
  }
  IN.eEq = function (d, el) { edLee(); var antes = S.edit.equipo; S.edit.equipo = el.value; if (antes === OTRO || el.value === OTRO) pintaEditar(); };
  ACT.editGuardar = function () {
    var E = S.edit; if (!E) return;
    var o = E.orig, f = document.getElementById('eFecha').value, i = document.getElementById('eIni').value, fi = document.getElementById('eFin').value,
      eq = E.equipo, nota = document.getElementById('eNota').value.trim(), err = document.getElementById('eErr'), tipo = document.getElementById('eTipo').value;
    err.textContent = '';
    if (!E.enCurso && (!f || f < hoy())) { err.textContent = 'Elige una fecha de hoy en adelante.'; return; }
    if (aMin(i) == null || aMin(fi) == null || aMin(fi) <= aMin(i)) { err.textContent = 'La hora de fin tiene que ser después de la de inicio.'; return; }
    if (aMin(fi) > 21 * 60 && !E.tardeOk) { E.tardeOk = true; err.textContent = 'El fin queda a las ' + fi + ' (de noche). Si es correcto, toca Guardar otra vez; si querías de mañana, corrígelo.'; return; }
    var c = {};
    if (eq === OTRO) {
      var pv = provDatos(provEstado('e'));
      if (typeof pv === 'string') { err.textContent = pv; return; }
      Object.assign(c, pv); eq = pv.equipo; guardarProveedor({ nombre: pv.proveedor_nombre, modo: pv.proveedor_modo, telefono: pv.proveedor_telefono, costo: pv.costo_externo });
    }
    if (f !== o.fechaISO) c.fechaISO = f;
    if (i !== o.inicio) c.inicio = i;
    if (fi !== o.fin) c.fin = fi;
    if (eq !== o.equipo) c.equipo = eq;
    if (tipo !== o.tipo) c.tipo = tipo;
    if (nota !== (o.nota || '')) c.nota = nota;
    if (!Object.keys(c).length) { err.textContent = 'No cambiaste nada.'; return; }
    c.cambio = c.tipo ? 'Cambió tipo' : c.fechaISO ? 'Cambió fecha' : (c.inicio || c.fin) ? 'Cambió horario' : c.equipo ? 'Cambió equipo' : 'Cambió nota';
    var listo = ocupado('btnGuardarEd', 'Guardando…');
    API.editarServicio(E.codigo, c).then(function () { delete S.cache[E.codigo]; toast('Cambio guardado. El equipo lo ve en su plan.'); ir('#/s/' + E.codigo); })
      .catch(function (e) { listo(); if (e && e.sesion) return salir(); err.textContent = motivoError(e); });
  };
  ACT.editCancelar = function () {
    var E = S.edit; if (!E) return;
    dialogo({ titulo: 'Cancelar servicio', texto: E.orig.propiedad + ' · ' + fechaCorta(E.orig.fechaISO) + '\nEl equipo lo verá como cancelado. No se borra: queda en el Maestro.', campo: true, placeholder: 'Motivo (obligatorio), ej. el huésped canceló', aceptar: 'Cancelar servicio', cancelar: 'Volver' }).then(function (m) {
      if (!m) return;
      API.editarServicio(E.codigo, { accion: 'cancelar', motivo: m }).then(function () { delete S.cache[E.codigo]; toast('Servicio cancelado.'); ir('#/hoy'); })
        .catch(function (e) { toast(motivoError(e)); });
    });
  };

  // ---------- Cambiar fecha u hora (equipos, decisión 28-dic) ----------
  // Lucero, Gisella, Guada y Jesica pueden mover sus servicios ±1,5 días (36 h) si:
  // · un servicio antes de una llegada termina al menos 1 h antes del check-in;
  // · un servicio de salida empieza después del check-out;
  // · no se molesta a un huésped: solo «Limpieza general con huésped» (contratada por el arrendatario) va con gente adentro.
  // Se aplica directo, con confirmación de ellas, y coordinación recibe aviso. n8n vuelve a validar contra las reservas
  // y habilita el botón con sv.puedeMover = true.
  var MOVER_H = 36, MARGEN_MIN = 60;
  function aTs(f, h) { var m = aMin(h); if (!f || m == null) return null; var d = deISO(f); d.setMinutes(m); return d.getTime(); }
  function puedeMover(sv) { return !esCoord() && !!sv && sv.puedeMover === true && sv.estado === 'PROGRAMADO' && !esExterno(sv.equipo); }
  function reglasMover(sv) {
    var r = { min: aTs(sv.fechaISO, sv.inicio) - MOVER_H * 36e5, max: aTs(sv.fechaISO, sv.inicio) + MOVER_H * 36e5, finMax: null, iniMin: null };
    if (tieneLlegada(sv)) { var ll = aTs(fechaLlegada(sv), horaLlegada(sv.llegada) || HORA_LLEGADA_EST); if (ll) r.finMax = ll - MARGEN_MIN * 6e4; }
    if (tieneSalida(sv)) { var sa = aTs(fechaSalida(sv), horaLlegada(sv.salida) || HORA_SALIDA_EST); if (sa) r.iniMin = sa; }
    return r;
  }
  function hhmm(ts) { var d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function cuando(ts) { return fechaCorta(iso(new Date(ts))) + ' ' + hhmm(ts); }
  function vistaMover(codigo) {
    cargando();
    API.servicio(codigo).then(function (sv) {
      if (!puedeMover(sv)) { toast('Este servicio no se puede mover desde la app.'); return ir('#/s/' + codigo); }
      var r = reglasMover(sv), dur = aMin(sv.fin) - aMin(sv.inicio);
      S.mover = { codigo: codigo, sv: sv, r: r, dur: dur > 0 ? dur : 120 };
      var lim = [];
      if (r.iniMin) lim.push('Empezar después de la salida: ' + cuando(r.iniMin) + '.');
      if (r.finMax) lim.push('Terminar 1 h antes de la llegada: ' + cuando(r.finMax) + '.');
      if (sv.tipo !== 'Limpieza general con huésped') lim.push('Nunca con huéspedes adentro.');
      pinta(top({ back: '#/s/' + codigo, sup: sv.codigo, titulo: 'Cambiar fecha u hora' }) +
        '<main style="padding-bottom:150px"><div class="head"><span class="lbl">' + esc(sv.tipo) + '</span><h1 class="disp" style="font-size:30px;line-height:36px">' + esc(sv.propiedad) + '</h1></div>' +
        '<span class="muted">Hoy está ' + esc(fechaCorta(sv.fechaISO)) + ' · ' + esc(sv.inicio) + ' – ' + esc(sv.fin) + '. Puedes moverlo hasta día y medio antes o después.</span>' +
        '<section class="sec"><span class="lbl">Reglas</span><span class="muted" style="white-space:pre-line">' + esc(lim.join('\n')) + '</span></section>' +
        '<label class="f"><span class="lbl">Fecha</span><input class="fld" id="mFecha" type="date" min="' + esc([hoy(), iso(new Date(r.min))].sort()[1]) + '" max="' + esc(iso(new Date(r.max))) + '" value="' + esc(sv.fechaISO) + '"></label>' +
        '<label class="f"><span class="lbl">Hora de inicio</span><input class="fld" id="mIni" type="time" step="900" value="' + esc(sv.inicio) + '"></label>' +
        '<span class="muted" id="mFin" style="font-size:13px">Termina a las ' + esc(sv.fin) + ' (misma duración).</span>' +
        '<span class="muted" id="mErr" style="color:#9a4b33" role="alert"></span>' +
        '</main><div class="foot"><button class="btn" id="btnMover" data-act="moverGuardar">Cambiar</button><a class="btn sec2" href="#/s/' + esc(codigo) + '">Volver sin cambiar</a></div>');
      var ini = document.getElementById('mIni');
      if (ini) ini.addEventListener('input', function () { var f = sumarHoras(ini.value, S.mover.dur / 60); document.getElementById('mFin').textContent = f ? 'Termina a las ' + f + ' (misma duración).' : ''; });
    }).catch(error);
  }
  ACT.moverGuardar = function () {
    var M = S.mover; if (!M) return;
    var sv = M.sv, r = M.r, f = document.getElementById('mFecha').value, i = document.getElementById('mIni').value, err = document.getElementById('mErr');
    err.textContent = '';
    var t0 = aTs(f, i); if (t0 == null) { err.textContent = 'Elige fecha y hora.'; return; }
    var t1 = t0 + M.dur * 6e4, fi = hhmm(t1);
    if (iso(new Date(t1)) !== f) { err.textContent = 'El servicio tiene que terminar el mismo día. Elige una hora más temprana.'; return; }
    if (t0 < Date.now()) { err.textContent = 'Elige una hora que todavía no pasó.'; return; }
    if (t0 < r.min || t0 > r.max) { err.textContent = 'Solo se puede mover hasta día y medio: entre ' + cuando(r.min) + ' y ' + cuando(r.max) + '.'; return; }
    if (r.iniMin && t0 < r.iniMin) { err.textContent = 'Tiene que empezar después de la salida de los huéspedes (' + cuando(r.iniMin) + ').'; return; }
    if (r.finMax && t1 > r.finMax) { err.textContent = 'Tiene que terminar 1 h antes de la llegada (' + cuando(r.finMax) + ').'; return; }
    if (f === sv.fechaISO && i === sv.inicio) { err.textContent = 'No cambiaste nada.'; return; }
    dialogo({ titulo: 'Confirmar cambio', texto: sv.propiedad + '\n' + fechaCorta(f) + ' · ' + i + ' – ' + fi + '\n\nConfirmo que la unidad queda lista a tiempo y que no vamos a molestar a ningún huésped.', aceptar: 'Sí, confirmar', cancelar: 'Volver' }).then(function (ok) {
      if (!ok) return;
      var listo = ocupado('btnMover', 'Guardando…');
      var c = { fechaISO: f, inicio: i, fin: fi, por_equipo: true, cambio: f !== sv.fechaISO ? 'Cambió fecha (equipo)' : 'Cambió horario (equipo)' };
      API.editarServicio(M.codigo, c).then(function () { delete S.cache[M.codigo]; toast('Listo. Coordinación recibe el aviso.'); ir('#/s/' + M.codigo); })
        .catch(function (e) { listo(); if (e && e.sesion) return salir(); err.textContent = motivoError(e); });
    });
  };

  // ---------- Tarifas del equipo ----------
  // Proponen las personas del equipo que ven pagos; coordinación aprueba un acuerdo por un año.
  var TAMANOS = ['S', 'M', 'L', 'XL'];
  var T = null; // propuesta en edición
  function puedeTarifas() { return !!S.usuario && S.usuario.rol === 'operativo' && verPagos(); }
  function nombreEquipo(e) { return e === 'Kaoba Team' ? 'K Team' : e; }
  function plata(n) { return typeof n === 'number' ? '$' + n.toLocaleString('es-MX') : '—'; }
  function horas(h) { return typeof h === 'number' ? String(h).replace('.', ',') + ' h' : ''; }
  function fechaLargaAnio(s) { var d = deISO(s); return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); }
  function faltanTarifas(tipos, t) { var n = 0; tipos.forEach(function (x) { TAMANOS.forEach(function (z) { if (!(t[x] && t[x][z] > 0)) n++; }); }); return n; }
  function estadoTarifa(p) {
    if (p.acuerdo && p.estado === 'borrador') return ['Revisión pedida', 'revisar'];
    return { borrador: ['Sin enviar', ''], enviada: ['En revisión', 'revisar'], cambios: ['Cambios pedidos', 'revisar'], vigente: ['Acuerdo vigente', 'hecho'] }[p.estado] || [p.estado, ''];
  }
  function tablaTarifas(d, t, editable, porHora) {
    return d.tipos.map(function (x) {
      var dur = (d.duraciones || {})[x] || [];
      return '<div class="card" style="gap:8px"><span style="font-size:15px;font-weight:500">' + esc(x) + '</span><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">' +
        TAMANOS.map(function (z, i) {
          var v = t[x] && t[x][z];
          var cab = '<span class="muted" style="font-size:12px">' + z + (dur[i] ? ' · ' + horas(dur[i]) : '') + '</span>';
          if (editable) return '<label style="display:flex;flex-direction:column;gap:2px">' + cab + '<input class="fld" style="padding:8px;min-height:42px;font-variant-numeric:tabular-nums" inputmode="numeric" placeholder="$" aria-label="' + esc(x + ' tamaño ' + z) + '" data-in="tarifa" data-t="' + esc(x) + '" data-z="' + z + '" value="' + (v > 0 ? v : '') + '"></label>';
          return '<div style="display:flex;flex-direction:column;gap:2px">' + cab + '<span style="font-size:15px;font-variant-numeric:tabular-nums">' + plata(v) + '</span>' + (porHora && v > 0 && dur[i] ? '<span class="muted" style="font-size:12px">' + plata(Math.round(v / dur[i])) + '/h</span>' : '') + '</div>';
        }).join('') + '</div></div>';
    }).join('');
  }
  var LEYENDA = '<span class="muted">Tamaños: S estudio o 1 recámara · M 2 · L 3 · XL 4 o más. Las horas son la duración estándar de cada servicio. Montos en MXN por servicio terminado, sin importar cuántas personas trabajen.</span>';

  function vistaTarifas() {
    if (esCoord()) return vistaTarifasCoord();
    if (!puedeTarifas()) return ir('#/hoy');
    cargando();
    API.tarifas().then(function (d) {
      var p = d.propuesta, editable = p.estado === 'borrador' || p.estado === 'cambios';
      T = { d: d, t: JSON.parse(JSON.stringify(p.tarifas || {})) };
      var e = estadoTarifa(p), aviso = '';
      if (p.estado === 'borrador' && !p.acuerdo) aviso = '<div class="card" style="border-top:2px solid var(--cenote)"><span class="lbl">Configuración inicial · se hace una vez</span><span style="font-size:15px">Escribe cuánto cobra el equipo por cada servicio terminado, según el tamaño.</span><span class="muted">Cualquiera del equipo puede completarla y se guarda sola. Cuando la envíen, coordinación la revisa y, si la aprueba, queda como acuerdo por un año. Después solo se vuelve a abrir en la renovación anual o si se pide revisarla.</span></div>';
      var enRevision = p.acuerdo && (p.estado === 'borrador' || p.estado === 'cambios' || p.estado === 'enviada');
      if (enRevision && p.estado === 'borrador') aviso = '<div class="card" style="border-top:2px solid var(--laton)"><span class="lbl">Revisión de tarifas</span><span style="font-size:15px">' + esc(p.motivo || 'Renovación anual del acuerdo.') + '</span><span class="muted">Los montos de abajo son los del acuerdo actual: cambien solo lo que haga falta y envíen. Mientras tanto se sigue pagando el acuerdo vigente hasta el ' + esc(fechaLargaAnio(p.acuerdo.vigenteHasta)) + '.</span></div>';
      if (p.estado === 'cambios') aviso = '<div class="ai crit"><span class="lbl" style="color:var(--tinta)">Coordinación pidió cambios</span><p style="margin:0">' + esc(p.comentario || 'Revisen los montos y vuelvan a enviarla.') + '</p></div>';
      if (p.estado === 'enviada') aviso = '<div class="card" style="background:var(--miel-t);border:0"><span style="font-size:15px">Enviada por ' + esc(p.enviadaPor || 'el equipo') + (p.fechaEnvio ? ' el ' + esc(fechaCorta(p.fechaEnvio)) : '') + '.</span><span class="muted" style="color:var(--tinta)">Coordinación la está revisando. Mientras tanto no se puede editar.</span></div>';
      if (p.estado === 'vigente') aviso = '<div class="card" style="border-top:2px solid var(--cenote)"><span style="font-size:15px">Acuerdo vigente del ' + esc(fechaLargaAnio(p.vigenteDesde)) + ' al ' + esc(fechaLargaAnio(p.vigenteHasta)) + '.</span><span class="muted">Estos montos se usan en Mi pago y en la liquidación de cada viernes.</span></div>';
      if (enRevision && p.estado !== 'borrador') aviso += '<span class="muted">Mientras tanto se sigue pagando el acuerdo vigente hasta el ' + esc(fechaLargaAnio(p.acuerdo.vigenteHasta)) + '.</span>';
      var falta = faltanTarifas(d.tipos, T.t);
      pinta(top({ back: '#/pago', sup: nombreEquipo(p.equipo), titulo: 'Tarifas del equipo' }) + avisos() +
        '<main' + (editable ? ' style="padding-bottom:130px"' : '') + '><div class="head"><span class="lbl">' + esc(nombreEquipo(p.equipo)) + ' · <span class="pill ' + e[1] + '">' + e[0] + '</span></span><h1 class="disp">Tarifas</h1></div>' +
        aviso + LEYENDA + tablaTarifas(d, T.t, editable, false) + '</main>' +
        (editable ? '<div class="foot"><button class="btn" data-act="tarEnviar" id="tarBtn"' + (falta ? ' disabled' : '') + '>Enviar propuesta de tarifas</button><span class="muted" id="tarFalta">' + (falta ? 'Faltan ' + falta + ' montos.' : 'Lista para enviar.') + '</span></div>' : tabs('pago')));
    }).catch(error);
  }
  var tarTimer = null;
  IN.tarifa = function (d, el) {
    if (!T) return;
    var n = parseInt(String(el.value).replace(/[^0-9]/g, ''), 10);
    T.t[d.t] = T.t[d.t] || {}; T.t[d.t][d.z] = n > 0 ? n : null;
    var falta = faltanTarifas(T.d.tipos, T.t), b = document.getElementById('tarBtn'), f = document.getElementById('tarFalta');
    if (b) b.disabled = !!falta; if (f) f.textContent = falta ? 'Faltan ' + falta + ' montos.' : 'Lista para enviar.';
    clearTimeout(tarTimer); tarTimer = setTimeout(function () { API.tarifasGuardar(T.t).catch(function () {}); }, 800);
  };
  ACT.tarEnviar = function () {
    if (!T || faltanTarifas(T.d.tipos, T.t)) return toast('Completa todos los montos.');
    dialogo({ titulo: 'Enviar propuesta de tarifas', texto: 'Coordinación la revisa. Hasta que responda, no se puede editar.', aceptar: 'Enviar' }).then(function (ok) {
      if (!ok) return;
      clearTimeout(tarTimer);
      API.tarifasEnviar(T.t).then(function () { toast('Propuesta enviada.'); render(); }).catch(function () { toast('No se pudo enviar. Revisa la señal e intenta de nuevo.'); });
    });
  };

  function vistaTarifasCoord() {
    cargando();
    API.tarifas().then(function (d) {
      var h = d.equipos.map(function (p) {
        var e = estadoTarifa(p), cuerpo = '';
        if (p.estado === 'borrador') cuerpo = '<span class="muted">' + (p.acuerdo ? 'Revisión pedida: ' + esc(p.motivo || 'renovación anual') + '. El equipo todavía no envía la propuesta; se sigue pagando el acuerdo vigente hasta el ' + esc(fechaLargaAnio(p.acuerdo.vigenteHasta)) + '.' : 'Configuración inicial: el equipo todavía no envía su propuesta.') + '</span>';
        if (p.estado === 'cambios') cuerpo = '<span class="muted">Pediste cambios: ' + esc(p.comentario || '') + '</span>';
        if (p.estado === 'enviada' || p.estado === 'vigente') cuerpo = '<span class="muted">' + (p.estado === 'enviada' ? 'Enviada por ' + esc(p.enviadaPor || 'el equipo') + (p.fechaEnvio ? ' el ' + esc(fechaCorta(p.fechaEnvio)) : '') + '. Debajo de cada monto, lo que equivale por hora estándar.' : 'Acuerdo vigente del ' + esc(fechaLargaAnio(p.vigenteDesde)) + ' al ' + esc(fechaLargaAnio(p.vigenteHasta)) + '.') + '</span>' + tablaTarifas(d, p.tarifas || {}, false, true);
        if (p.estado === 'vigente') cuerpo += '<button class="btn sec2" data-act="tarRevision" data-e="' + esc(p.equipo) + '">Pedir revisión de tarifas</button><span class="muted" style="font-size:12px">La renovación se abre sola 30 días antes del vencimiento.</span>';
        if (p.estado === 'enviada') cuerpo += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sec2" data-act="tarCambios" data-e="' + esc(p.equipo) + '">Pedir cambios</button><button class="btn" data-act="tarAprobar" data-e="' + esc(p.equipo) + '">Aprobar</button></div>';
        return '<section class="sec" style="gap:10px"><div class="row"><span class="lbl">' + esc(nombreEquipo(p.equipo)) + '</span><span class="pill ' + e[1] + '">' + e[0] + '</span></div>' + cuerpo + '</section>';
      }).join('');
      pinta(top() + avisos() + '<main><div class="head"><span class="lbl">Coordinación</span><h1 class="disp">Tarifas de equipos</h1></div>' + LEYENDA + h + '</main>' + tabs('ind'));
    }).catch(error);
  }
  ACT.tarAprobar = function (d) {
    var h = new Date(); h.setFullYear(h.getFullYear() + 1); h.setDate(h.getDate() - 1);
    dialogo({ titulo: 'Aprobar acuerdo por un año', texto: nombreEquipo(d.e) + ': los montos quedan vigentes desde hoy hasta el ' + h.getDate() + ' ' + MESES[h.getMonth()] + ' ' + h.getFullYear() + ' y se usan en la liquidación de cada viernes.', aceptar: 'Aprobar' }).then(function (ok) {
      if (!ok) return;
      API.tarifasResolver(d.e, 'aprobar').then(function () { AVISOS_HOY.t = 0; toast('Acuerdo aprobado.'); render(); }).catch(function () { toast('No se pudo guardar. Intenta de nuevo.'); });
    });
  };
  ACT.tarRevision = function (d) {
    dialogo({ titulo: 'Pedir revisión a ' + nombreEquipo(d.e), texto: 'Se reabre la tabla con los montos actuales. El acuerdo vigente se sigue pagando hasta que apruebes el nuevo.', campo: true, placeholder: 'Ej. Revisemos Profunda por el cambio de insumos', aceptar: 'Pedir revisión' }).then(function (c) {
      if (!c) return;
      API.tarifasResolver(d.e, 'revision', c).then(function () { AVISOS_HOY.t = 0; toast('Revisión pedida al equipo.'); render(); }).catch(function () { toast('No se pudo guardar. Intenta de nuevo.'); });
    });
  };
  ACT.tarCambios = function (d) {
    dialogo({ titulo: 'Pedir cambios a ' + nombreEquipo(d.e), texto: 'El equipo verá este comentario y podrá corregir y volver a enviar.', campo: true, placeholder: 'Ej. Profunda XL nos parece alta; revisen Refresh S', aceptar: 'Enviar' }).then(function (c) {
      if (!c) return;
      API.tarifasResolver(d.e, 'cambios', c).then(function () { AVISOS_HOY.t = 0; toast('Comentario enviado al equipo.'); render(); }).catch(function () { toast('No se pudo guardar. Intenta de nuevo.'); });
    });
  };
  // Aviso en Hoy: al equipo si falta enviar, a coordinación si hay propuestas por revisar.
  function avisoTarifas() {
    if (!puedeTarifas() && !esCoord()) return Promise.resolve('');
    return API.tarifas().then(function (d) {
      if (esCoord()) {
        var n = d.equipos.filter(function (p) { return p.estado === 'enviada'; }).length;
        return n ? '<a class="card" href="#/tarifas" style="border-top:2px solid var(--laton)"><span style="font-size:15px">' + n + ' propuesta' + (n > 1 ? 's' : '') + ' de tarifas por revisar</span><span class="muted">Aprobar o pedir cambios →</span></a>' : '';
      }
      var p = d.propuesta;
      if (p.estado === 'borrador' && p.acuerdo) return '<a class="card" href="#/tarifas" style="border-top:2px solid var(--laton)"><span style="font-size:15px">Revisión de tarifas pedida</span><span class="muted">Revisar los montos y enviar →</span></a>';
      if (p.estado === 'borrador') return '<a class="card" href="#/tarifas" style="border-top:2px solid var(--laton)"><span style="font-size:15px">Configuración inicial: falta enviar las tarifas del equipo</span><span class="muted">Se hace una vez · completar y enviar →</span></a>';
      if (p.estado === 'cambios') return '<a class="card" href="#/tarifas" style="border-top:2px solid var(--palo)"><span style="font-size:15px">Coordinación pidió cambios en las tarifas</span><span class="muted">Ver comentario y corregir →</span></a>';
      return '';
    }).catch(function () { return ''; });
  }

  // ---------- navegación ----------
  ACT.atras = function (d) { ir(d.h); };
  ACT.tema = function () {
    var n = document.documentElement.getAttribute('data-tema') === 'noche' ? 'caliza' : 'noche';
    document.documentElement.setAttribute('data-tema', n);
    try { localStorage.setItem('pom-tema', n); } catch (x) {}
    Array.prototype.forEach.call(document.querySelectorAll('.tbtn'), function (b) { b.textContent = etqTema(); });
  };
  ACT.recargar = function () { render(); };
  function parseQ() {
    var h = location.hash, i = h.indexOf('?'), q = {};
    if (i >= 0) h.slice(i + 1).split('&').forEach(function (kv) { var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return q;
  }
  // ---------- actualización silenciosa ----------
  // Al abrir la app o volver a ella, revisa si hay una versión nueva (un archivo mínimo en GitHub, sin costo).
  // Si la hay, la aplica sola en un momento seguro: nunca en medio de un checklist, un formulario o un diálogo.
  // Los borradores, fotos y pendientes viven en el teléfono, así que recargar no pierde nada.
  var VERSION = 'v57';
  var versionNueva = null, ultimaCarga = 0;
  var SEGURAS = /^#\/(hoy|semana|indicadores|pago|tarifas|aprobar|premios|ganancias|login)?(\?.*)?$/;
  function pantallaSegura() {
    var h = location.hash || '#/hoy', ae = document.activeElement;
    return SEGURAS.test(h) && !document.querySelector('[role=dialog]') && !(ae && ae.matches && ae.matches('input,textarea,select'));
  }
  function aplicarSiSeguro() {
    if (!versionNueva || !pantallaSegura()) return false;
    try { if (sessionStorage.getItem('pomRecarga') === versionNueva) return false; sessionStorage.setItem('pomRecarga', versionNueva); } catch (e) {}
    location.reload(); return true;
  }
  // La app abre desde la copia del teléfono. Si hay versión nueva, se descarga en segundo plano
  // y recién cuando está lista (controllerchange) recarga, en una pantalla segura.
  var swListo = !('serviceWorker' in navigator) || !navigator.serviceWorker.controller;
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', function () { swListo = true; aplicarSiSeguro(); });
  function revisarVersion() {
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.v || j.v === VERSION) return;
      versionNueva = j.v;
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update(); }).catch(function () {});
      if (swListo) aplicarSiSeguro();
    }).catch(function () {});
  }
  // Datos frescos al volver a la app: como mucho una vez cada 3 minutos y solo en pantallas de consulta (cuida las ejecuciones de n8n).
  var REFRESCO_MS = 3 * 60 * 1000;
  function alVolver() {
    if (document.visibilityState !== 'visible') return;
    revisarVersion();
    if (S.usuario && pantallaSegura() && Date.now() - ultimaCarga > REFRESCO_MS && navigator.onLine !== false) render();
  }
  document.addEventListener('visibilitychange', alVolver);
  window.addEventListener('pageshow', function (e) { if (e.persisted) alVolver(); });
  setInterval(function () { if (document.visibilityState === 'visible') revisarVersion(); }, 30 * 60 * 1000);

  function render() {
    ultimaCarga = Date.now();
    var h = (location.hash || '#/hoy').split('?')[0], q = parseQ(), p = h.split('/');
    if (!S.usuario) { vistaLogin(1); return Promise.resolve(); }
    if (h === '#/login') { ir('#/hoy'); return Promise.resolve(); }
    var r = Promise.resolve();
    if (p[1] === 's' && p[2]) vistaServicio(p[2]);
    else if (p[1] === 'editar' && p[2]) vistaEditar(p[2]);
    else if (p[1] === 'mover' && p[2]) vistaMover(p[2]);
    else if (p[1] === 'nuevo') vistaNuevo(q);
    else if (p[1] === 'c' && p[2]) vistaChecklist(p[2], +p[3] || 0);
    else if (p[1] === 'fin' && p[2]) vistaCierre(p[2]);
    else if (p[1] === 'semana') { if (q.v === 'pasados') vistaPasados(q); else vistaSemana(q); }
    else if (p[1] === 'reportar') vistaReportar(q);
    else if (p[1] === 'pago' && verPagos()) vistaPago();
    else if (p[1] === 'indicadores') vistaIndicadores(q);
    else if (p[1] === 'tarifas') vistaTarifas();
    else if (p[1] === 'aprobar') vistaAprobar();
    else if (p[1] === 'premios') vistaPremios();
    else if (p[1] === 'ganancias') vistaGanancias();
    else if (p[1] === 'cuenta') vistaCuenta();
    else if (p[1] === 'inventario' && p[2]) vistaInventario(p[2]);
    else if (p[1] === 'cierre-externo' && p[2]) vistaCierreExterno(p[2]);
    else vistaHoy();
    return new Promise(function (res) { setTimeout(res, 350); });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]'); if (!t || !ACT[t.dataset.act]) return;
    ev.preventDefault(); ACT[t.dataset.act](t.dataset, t);
  });
  document.addEventListener('input', function (ev) { var t = ev.target.closest('[data-in]'); if (t && IN[t.dataset.in] && t.type !== 'checkbox') IN[t.dataset.in](t.dataset, t); });
  document.addEventListener('change', function (ev) {
    var t = ev.target.closest('[data-in]'); if (!t || !IN[t.dataset.in]) return;
    if (t.type === 'checkbox' || t.tagName === 'SELECT') IN[t.dataset.in](t.dataset, t);
    else if (t.tagName === 'TEXTAREA') { var y = window.scrollY; setTimeout(function () { render().then(function () { window.scrollTo(0, y); }); }, 150); }
  });
  window.addEventListener('hashchange', function () { if (aplicarSiSeguro()) return; render(); });
  // Deslizar hacia abajo desde arriba de todo: trae lo último (solo en pantallas de consulta, no en formularios).
  (function () {
    var y0 = null, dy = 0, ind = null, RUTAS = /^#\/(hoy|semana|indicadores|pago|ganancias|s\/|premios|aprobar|cuenta)|^#?$/;
    function marca(t) { if (!ind) { ind = document.createElement('div'); ind.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:50;text-align:center;font-size:13px;padding:8px;background:var(--laton);color:#fff;transition:opacity .2s'; document.body.appendChild(ind); } ind.textContent = t; ind.style.opacity = '1'; }
    function quita() { if (ind) { ind.style.opacity = '0'; } }
    window.addEventListener('touchstart', function (e) { y0 = window.scrollY <= 0 && RUTAS.test(location.hash || '#/hoy') && !document.querySelector('dialog[open]') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    window.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 25) marca(dy > 90 ? 'Suelta para actualizar' : '↓ Desliza para actualizar'); else quita(); }, { passive: true });
    window.addEventListener('touchend', function () {
      if (y0 !== null && dy > 90) { marca('Actualizando…'); API.limpiarCache && API.limpiarCache(); GAN_CACHE = {}; AVISOS_HOY.t = 0; Promise.resolve(render()).then(function () { setTimeout(function () { marca('Actualizado ' + new Date().toTimeString().slice(0, 5)); setTimeout(quita, 1200); }, 600); }); }
      else quita();
      y0 = null; dy = 0;
    }, { passive: true });
  })();
  window.addEventListener('online', function () { render(); });
  window.addEventListener('offline', function () { render(); });
  // Avance de la cola: se actualiza solo el banner, sin repintar la pantalla.
  API.alAvanceCola = function () { var b = document.getElementById('bannerCola'); if (b) b.outerHTML = bannerCola(); };
  API.alCambiarCola = function () {
    API.pendientesEnCola().then(function (n) {
      var antes = S.pend; S.pend = n;
      if (antes && !n) toast('Listo: todo quedó enviado.');
      var b = document.getElementById('bannerCola');
      if (n && b) { b.outerHTML = bannerCola(); return; }
      if (!!antes !== !!n && !document.activeElement.matches('textarea,input')) render();
    });
  };

  // ---------- arranque ----------
  Store.get('sesion').then(function (s) {
    if (s && s.token) { API.sesion(s); S.usuario = s.usuario; }
    return API.pendientesEnCola();
  }).then(function (n) { S.pend = n; API.procesarCola(); render(); revisarVersion(); }).catch(function () { render(); });
})();
