// Conexión con n8n. Con POM_CONFIG.DEMO = true responde con datos de ejemplo.
// Contrato de cada webhook: ver "Prompt para Alfonso v4".
(function () {
  var C = window.POM_CONFIG;
  var sesion = null;

  // ---------- utilidades ----------
  function hoyISO(offset) {
    var d = new Date(); d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function url(path, q) {
    var u = C.API_BASE.replace(/\/$/, '') + '/' + path;
    if (q) u += '?' + Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
    return u;
  }
  function headers() { return sesion && sesion.token ? { Authorization: 'Bearer ' + sesion.token } : {}; }

  // Si n8n no responde a tiempo, se corta y la pantalla ofrece "Reintentar" en vez de quedarse cargando.
  // Lecturas: 20 s. Envíos (cierre con fotos, reportes): 45 s, porque el cierre tarda ~16 s y con mala señal pasaba los 20.
  function conTiempo(opts, ms) {
    if (typeof AbortController === 'undefined') return opts;
    var ac = new AbortController(); setTimeout(function () { ac.abort(); }, ms || 20000);
    opts.signal = ac.signal; return opts;
  }
  // Registro de las últimas llamadas a n8n (para la pantalla Mi cuenta → Diagnóstico).
  var REG = [];
  function anotar(path, t0, estado) { REG.unshift({ path: path, ms: Date.now() - t0, estado: estado, hora: new Date().toTimeString().slice(0, 8) }); if (REG.length > 25) REG.length = 25; }
  var ultimaEscritura = 0; // cualquier envío (editar, cancelar, cerrar…) obliga a pedir el plan de nuevo
  function clavePlan(desde, hasta) { return 'cplan:' + ((sesion && sesion.usuario && sesion.usuario.email) || '') + ':' + desde + ':' + hasta; }
  // Memoria de lecturas (90 s): al ir y volver entre pantallas no se vuelve a pedir lo mismo a n8n.
  // Cualquier envío (editar, cancelar, cerrar, fotos…) la borra, y "deslizar para actualizar" también.
  var MEM = {}, MEM_MS = 90000;
  function getJSON(path, q, ms) {
    var clave = url(path, q), m = MEM[clave];
    if (!/^auth/.test(path) && m && m.t > ultimaEscritura && Date.now() - m.t < MEM_MS) return Promise.resolve(JSON.parse(m.j));
    var t0 = Date.now();
    var p = fetch(clave, conTiempo({ headers: headers() }, ms)).then(function (r) {
      anotar(path, t0, r.status);
      if (r.status === 401) { var e = new Error('sesion'); e.sesion = true; throw e; }
      if (!r.ok) { var e2 = new Error('HTTP ' + r.status); e2.status = r.status; throw e2; }
      return r.json();
    }, function (e) { anotar(path, t0, e && e.name === 'AbortError' ? 'tardó demasiado' : 'sin conexión'); throw e; });
    return p.then(function (j) { if (!/^auth/.test(path)) MEM[clave] = { t: Date.now(), j: JSON.stringify(j) }; return j; });
  }
  function post(path, campos, archivos) {
    var fd = new FormData();
    Object.keys(campos || {}).forEach(function (k) {
      var v = campos[k];
      fd.append(k, typeof v === 'object' && v !== null ? JSON.stringify(v) : (v == null ? '' : String(v)));
    });
    (archivos || []).forEach(function (a) { fd.append(a.campo, a.blob, a.nombre || (a.campo + '.jpg')); });
    ultimaEscritura = Date.now();
    var t0 = Date.now();
    return fetch(url(path), conTiempo({ method: 'POST', headers: headers(), body: fd }, 45000)).then(function (r) {
      anotar(path, t0, r.status);
      if (r.status === 401) { var e = new Error('sesion'); e.sesion = true; throw e; }
      if (!r.ok) {
        var e = new Error('HTTP ' + r.status); e.status = r.status;
        return r.json().then(function (j) { e.detalle = j && (j.error || j.mensaje || j.message); throw e; }, function () { throw e; });
      }
      return r.json().catch(function () { return { ok: true }; });
    }, function (e) { anotar(path, t0, e && e.name === 'AbortError' ? 'tardó demasiado' : 'sin conexión'); throw e; });
  }

  // ---------- cola sin señal ----------
  // Acciones que pueden esperar a tener señal: se guardan con sus fotos y se mandan después.
  var enviando = false;
  function encolar(path, campos, archivos) {
    ultimaEscritura = Date.now();
    return Store.colaAgregar({ path: path, campos: campos, archivos: archivos || [] }).then(function () {
      procesarCola(true);
      return { ok: true, encolado: true };
    });
  }
  // Si n8n no responde, se espera cada vez más entre intentos (1, 2, 5, 15 y 30 min) para no gastar ejecuciones.
  // Un envío nuevo o volver a tener señal fuerza un intento enseguida.
  var fallos = 0, proximo = 0, ESPERAS = [1, 2, 5, 15, 30];
  // Estado de la cola para mostrar el avance: "Subiendo 2 de 8 · fotos".
  var ETIQUETAS = { 'validar-espacio': 'foto para revisar', 'foto-espacio': 'foto', 'cierre-servicio': 'cierre del servicio', 'cierre-externo': 'cierre del servicio', 'reporte': 'reporte', 'subir-ticket': 'ticket', 'inventario': 'inventario', 'servicio-evento': 'inicio del servicio', 'quien-trabajo': 'quién trabajó' };
  var colaEstado = { total: 0, hecho: 0, que: '' };
  function procesarCola(forzar) {
    if (enviando || !navigator.onLine) return Promise.resolve();
    if (forzar !== true && Date.now() < proximo) return Promise.resolve();
    enviando = true;
    return Store.colaTodo().then(function (items) {
      var p = Promise.resolve();
      colaEstado = { total: items.length, hecho: 0, que: items.length ? (ETIQUETAS[items[0].path] || 'datos') : '' };
      items.forEach(function (it, i) {
        p = p.then(function () {
          colaEstado.hecho = i; colaEstado.que = ETIQUETAS[it.path] || 'datos';
          API.alAvanceCola && API.alAvanceCola(colaEstado);
          var envio = C.DEMO ? espera(400).then(function () { return demoPost(it.path, it.campos); }) : post(it.path, it.campos, it.archivos);
          return envio.then(function () { return Store.colaQuitar(it.id); });
        });
      });
      return p;
    }).then(function () { fallos = 0; proximo = 0; }, function () {
      fallos++; proximo = Date.now() + ESPERAS[Math.min(fallos, ESPERAS.length) - 1] * 60000;
    }).then(function () { enviando = false; colaEstado = { total: 0, hecho: 0, que: '' }; API.alCambiarCola && API.alCambiarCola(); });
  }
  window.addEventListener('online', function () { procesarCola(true); });
  setInterval(procesarCola, 60000);

  // ---------- datos de demostración ----------
  var D = null;
  function demoDatos() {
    if (D) return D;
    var esp = function (lista) { return lista.map(function (x) { var p = x.split(':'); return { id: p[0], nombre: p[1] }; }); };
    var depto2 = esp(['ENT:Entrada', 'LIV:Sala y comedor', 'KIT:Cocina', 'LAV:Lavandería', 'BED1:Recámara 1', 'BAT1:Baño 1', 'BED2:Recámara 2', 'BAT2:Baño 2', 'TERR:Terraza', 'POOL:Alberca']);
    var depto3 = esp(['ENT:Entrada', 'LIV:Sala y comedor', 'KIT:Cocina', 'LAV:Lavandería', 'BED1:Recámara 1', 'BAT1:Baño 1', 'BED2:Recámara 2', 'BAT2:Baño 2', 'BED3:Recámara 3', 'BAT3:Baño 3', 'TERR:Terraza']);
    var estudio = esp(['ENT:Entrada', 'LIV:Sala', 'KIT:Cocina', 'BED1:Recámara', 'BAT1:Baño', 'BALCON:Balcón']);
    var s = function (o) {
      return Object.assign({ estado: 'PROGRAMADO', equipo: 'Limpi-Ar', cambio: null, visto: true, nota: '', tarifa: null, llegada: null, llegadaDia: null,
        quienTrabajo: ['Lucero', 'Gisella'], hallazgos: [], carpeta: 'https://drive.google.com/' }, o);
    };
    D = {
      usuario: { nombre: 'Lucero Gonzales', iniciales: 'LG', email: 'lucero@ejemplo.com', equipo: 'Limpi-Ar', rol: 'operativo', miembros: ['Lucero', 'Sofía', 'Gisella'] },
      servicios: [
        s({ codigo: 'QUALI-0000879', fechaISO: hoyISO(0), inicio: '09:00', fin: '12:00', propiedad: 'Wayak - Villa Sa’am (2)', tipo: 'Check-in', tamano: 'M', tipoProp: 'Departamento',
          llegada: '15:00', llegadaDia: 'hoy', espacios: depto2, nota: 'Llega familia con bebé: dejar la cuna armada en la recámara 2 y revisar el A/C de la sala.',
          hallazgos: [{ texto: 'Alberca con hojas en el fondo', detalle: 'IA · 9 dic · Corregido en sitio' }, { texto: 'Faltaba 1 toalla de mano en baño 1', detalle: 'Post check-out · 2 dic · Repuesto' }] }),
        s({ codigo: 'QUALI-0000880', salida: '11:00', fechaISO: hoyISO(0), inicio: '12:00', fin: '17:00', propiedad: 'Luum Zama - 777 - PH 12', tipo: 'Check-out + Check-in', tamano: 'L', tipoProp: 'Departamento',
          llegada: '18:00', llegadaDia: 'hoy', espacios: depto3, folioReserva: 'HMKWM5TNDT' }),
        s({ codigo: 'QUALI-0000881', fechaISO: hoyISO(0), inicio: '15:00', fin: '17:30', propiedad: 'Xalet PH B-401', tipo: 'Refresh', tamano: 'M', tipoProp: 'Departamento',
          cambio: 'Cambió horario', visto: false, espacios: depto2.slice(0, 8) }),
        s({ codigo: 'QUALI-0000882', fechaISO: hoyISO(0), inicio: '17:30', fin: '19:30', propiedad: 'Central Park Lagunas A115', tipo: 'Limpieza general con huésped', tamano: 'M', tipoProp: 'Departamento',
          espacios: depto2.slice(0, 6), nota: 'Huésped dentro: no fotografiar sus pertenencias.' }),
        s({ codigo: 'QUALI-0000883', salida: '11:00', fechaISO: hoyISO(1), inicio: '09:00', fin: '12:30', propiedad: 'Kune 211 - Aldea Zama', tipo: 'Check-out', tamano: 'S', tipoProp: 'Departamento', cambio: 'Nuevo', visto: false, espacios: estudio }),
        s({ codigo: 'QUALI-0000884', fechaISO: hoyISO(1), inicio: '13:00', fin: '18:30', propiedad: 'Paramar Black 12', tipo: 'Profunda', tamano: 'M', tipoProp: 'Departamento', espacios: depto2 }),
        s({ codigo: 'QUALI-0000885', salida: '11:00', fechaISO: hoyISO(2), inicio: '09:00', fin: '13:00', propiedad: 'Rosa Blanca - 03', tipo: 'Check-out + Check-in', tamano: 'M', tipoProp: 'Departamento', cambio: 'Cambió fecha', visto: false, llegada: '16:00', llegadaDia: 'hoy', espacios: depto2 }),
        s({ codigo: 'QUALI-0000886', fechaISO: hoyISO(2), inicio: '14:00', fin: '16:30', propiedad: 'Edena 75', tipo: 'Check-in', tamano: 'L', tipoProp: 'Casa / Villa', llegada: '15:00', llegadaDia: 'mañana', espacios: depto3 }),
        s({ codigo: 'QUALI-0000887', fechaISO: hoyISO(3), inicio: '09:00', fin: '12:30', propiedad: 'Wayak - Master Garden', tipo: 'Check-out', tamano: 'S', tipoProp: 'Departamento', espacios: estudio }),
        s({ codigo: 'QUALI-0000888', fechaISO: hoyISO(4), inicio: '10:00', fin: '12:00', propiedad: 'Mistiq Gardens 23', tipo: 'Refresh', tamano: 'S', tipoProp: 'Departamento', espacios: estudio }),
        s({ codigo: 'QUALI-0000889', fechaISO: hoyISO(5), inicio: '09:00', fin: '11:00', propiedad: 'Viva Residence 103', tipo: 'Refresh', tamano: 'S', tipoProp: 'Departamento', estado: 'CANCELADO', cambio: 'Cancelado', visto: false, espacios: estudio })
      ],
      propiedades: ['Central Park Lagunas A115', 'Edena 75', 'Kune 211 - Aldea Zama', 'Luum Zama - 777 - PH 12', 'Mistiq Gardens 23', 'Paramar Black 12', 'Rosa Blanca - 03', 'Viva Residence 103', 'Wayak - Master Garden', 'Wayak - Villa Sa’am (2)', 'Xalet PH B-401'],
      intentosIA: {},
      // Solo demostración: lo que ve un tercerizado (sus servicios) y lo que suma la coordinación (otro equipo).
      serviciosTerc: [
        s({ codigo: 'QUALI-0000890', fechaISO: hoyISO(0), inicio: '10:00', fin: '16:00', propiedad: 'Edena 75', tipo: 'Especial', tamano: 'L', tipoProp: 'Casa / Villa', equipo: 'Sanit Solutions',
          quienTrabajo: ['Sanit Solutions'], espacios: depto3, nota: 'Lavado de salas y colchones en las 3 recámaras.' })],
      serviciosK: [
        s({ codigo: 'QUALI-0000891', salida: '11:00', fechaISO: hoyISO(0), inicio: '09:00', fin: '12:30', propiedad: 'Kaoba 202', tipo: 'Check-out', tamano: 'M', tipoProp: 'Departamento', equipo: 'Kaoba Team',
          quienTrabajo: ['Guadalupe', 'Jesica'], espacios: depto2 }),
        s({ codigo: 'QUALI-0000892', fechaISO: hoyISO(0), inicio: '13:00', fin: '16:00', propiedad: 'Tankah Bay 4', tipo: 'Check-in', tamano: 'M', tipoProp: 'Departamento', equipo: 'Kaoba Team',
          llegada: '17:00', llegadaDia: 'hoy', quienTrabajo: ['Guadalupe', 'Jesica'], espacios: depto2 })]
    };
    return D;
  }

  // Lo mismo que hará el servidor: cada nivel recibe solo sus servicios.
  function demoVisibles() {
    var d = demoDatos(), u = (sesion && sesion.usuario) || {};
    if (u.rol === 'tercerizado') return d.serviciosTerc;
    if (u.rol === 'coordinador') return d.servicios.concat(d.serviciosK, d.serviciosTerc);
    if (u.equipo === 'Kaoba Team') return d.serviciosK;
    return d.servicios;
  }
  var TIPOS_TARIFA = ['Refresh', 'Check-in', 'Check-out', 'Check-out + Check-in', 'Profunda', 'Limpieza general con huésped'];
  // Horas estándar (con 30 min de margen). El servidor manda las vigentes; estas son las de partida.
  var DURACIONES = { 'Inventario': [2, 3, 4, 5], 'Refresh': [2, 2.5, 3, 3.5], 'Check-in': [2.5, 3, 3.5, 4.5], 'Check-out': [2.5, 3.5, 4.5, 5.5], 'Check-out + Check-in': [3, 4, 5, 6], 'Profunda': [4.5, 5.5, 7, 8.5], 'Limpieza general con huésped': [1.5, 2, 2.5, 3] };
  // Ediciones de coordinación guardadas en el teléfono (solo demostración).
  function demoEditados() {
    return Promise.all([Store.get('demoEdits'), Store.get('demoNuevos')]).then(function (r) {
      var ed = r[0] || {}, u = (sesion && sesion.usuario) || {};
      var nuevos = (r[1] || []).filter(function (x) { return u.rol === 'coordinador' || x.equipo === u.equipo; });
      return demoVisibles().concat(nuevos).map(function (x) { return Object.assign({}, x, ed[x.codigo] || {}); });
    });
  }
  function demoQuitarPorConfirmar(codigo) {
    return Store.get('demoPorConfirmar').then(function (l) {
      return Store.set('demoPorConfirmar', (l || []).filter(function (x) { return x.codigo !== codigo; }));
    }).then(function () { return { ok: true }; });
  }
  // Como hará el servidor: el monto sale del acuerdo vigente del equipo; sin acuerdo, null.
  function demoConTarifas(lista) {
    var u = (sesion && sesion.usuario) || {};
    return Store.get('demoTarifas').then(function (d) {
      d = d || {};
      return lista.map(function (x) {
        var p = d[x.equipo], t = p && (p.estado === 'vigente' ? p.tarifas[x.tipo] : (p.acuerdo ? p.acuerdo.tarifas[x.tipo] : null));
        x.tarifa = u.verPagos === false ? null : (t && typeof t[x.tamano] === 'number' ? t[x.tamano] : null);
        return x;
      });
    });
  }
  // n8n puede mandar las tarifas como texto JSON, con otros nombres de campo o sin los equipos que todavía no propusieron.
  // Se ordena todo a la forma que usa la app, para que una diferencia de formato no rompa la pantalla.
  function normalizarTarifas(d) {
    d = d || {}; if (Array.isArray(d)) d = { equipos: d };
    var u = (sesion && sesion.usuario) || {};
    var leer = function (t) { if (typeof t === 'string') { try { t = JSON.parse(t); } catch (e) { t = {}; } } return t && typeof t === 'object' ? t : {}; };
    var una = function (p, e) {
      p = p || {};
      var x = {
        equipo: p.equipo || p.Equipo || e, estado: String(p.estado || p.Estado || 'borrador').toLowerCase().trim(),
        tarifas: leer(p.tarifas || p['Tarifas (JSON)'] || p.tarifasJSON),
        enviadaPor: p.enviadaPor || p['Enviada por'] || '', fechaEnvio: String(p.fechaEnvio || p['Fecha envío'] || '').slice(0, 10),
        comentario: p.comentario || p.Comentario || '', motivo: p.motivo || '', resueltaPor: p.resueltaPor || p['Resuelta por'] || '',
        vigenteDesde: String(p.vigenteDesde || p['Vigente desde'] || '').slice(0, 10), vigenteHasta: String(p.vigenteHasta || p['Vigente hasta'] || '').slice(0, 10),
        acuerdo: p.acuerdo ? Object.assign({}, p.acuerdo, { tarifas: leer(p.acuerdo.tarifas) }) : null
      };
      if (['borrador', 'enviada', 'cambios', 'vigente'].indexOf(x.estado) < 0) x.estado = 'borrador';
      return x;
    };
    var r = { tipos: d.tipos && d.tipos.length ? d.tipos : TIPOS_TARIFA, duraciones: d.duraciones && Object.keys(d.duraciones).length ? d.duraciones : DURACIONES };
    if (u.rol === 'coordinador') {
      var lista = (d.equipos || d.propuestas || (d.propuesta ? [d.propuesta] : [])).map(function (p) { return una(p); });
      ['Limpi-Ar', 'Kaoba Team'].forEach(function (e) { if (!lista.some(function (p) { return p.equipo === e; })) lista.push(una(null, e)); });
      r.equipos = lista;
    } else r.propuesta = una(d.propuesta || (d.equipos && d.equipos[0]), u.equipo);
    return r;
  }
  function demoTarifa(equipo, fn) {
    var u = (sesion && sesion.usuario) || {}, e = equipo || u.equipo;
    return Store.get('demoTarifas').then(function (d) {
      d = d || {}; var p = d[e] = d[e] || { equipo: e, estado: 'borrador', tarifas: {} };
      fn(p, u); return Store.set('demoTarifas', d);
    }).then(function () { return { ok: true }; });
  }
  function demoPost(path, campos) {
    var d = demoDatos();
    var sv = campos && campos.codigo_servicio && d.servicios.find(function (x) { return x.codigo === campos.codigo_servicio; });
    if (path === 'servicio-evento' && sv) {
      if (campos.evento === 'iniciar') { sv.estado = 'EN CURSO'; sv.horaInicio = campos.hora; }
      if (campos.evento === 'visto') { sv.visto = true; }
    }
    if (path === 'quien-trabajo' && sv) sv.quienTrabajo = campos.personas;
    if (path === 'cierre-servicio' && sv) { sv.estado = campos.bloqueante === 'true' || campos.bloqueante === true ? 'REVISAR' : 'REALIZADO'; sv.horaFin = campos.hora_fin; }
    return { ok: true };
  }

  function demoIA(campos) {
    var d = demoDatos(), k = campos.codigo_servicio + '|' + campos.space_id, n = (d.intentosIA[k] || 0);
    d.intentosIA[k] = n + 1;
    var base = { property_id: campos.property_id, space_id: campos.space_id, space_name: campos.space_name, photo_quality: { status: 'OK', reason: '' }, analysis_status: 'COMPLETED', findings: [] };
    if (/^BAT1$/.test(campos.space_id) && n === 0) {
      base.findings.push({ category: 'Cleanliness', severity: 'CRITICAL', confidence: 'HIGH', difference: 'El bote de basura junto al lavabo no está vacío y tiene la bolsa usada.' });
    } else if (/^TERR$/.test(campos.space_id) && n === 0) {
      base.findings.push({ category: 'Arrangement', severity: 'NON_CRITICAL', confidence: 'MEDIUM', difference: 'Los cojines de los camastros están desacomodados.' });
    } else if (/^BED2$/.test(campos.space_id) && n === 0) {
      base.findings.push({ category: 'Damage', severity: 'CRITICAL', confidence: 'MEDIUM', difference: 'Hay una mancha oscura en la pared junto al A/C que podría ser humedad.' });
    }
    return base;
  }

  // ---------- API pública ----------
  window.API = {
    demo: !!C.DEMO,
    sesion: function (s) { if (s !== undefined) sesion = s; return sesion; },
    procesarCola: procesarCola,
    alCambiarCola: null,

    enviarCodigo: function (email) {
      if (C.DEMO) return espera(500).then(function () { return { ok: true }; });
      return post('auth-enviar-codigo', { email: email });
    },
    verificarCodigo: function (email, codigo) {
      if (C.DEMO) return espera(500).then(function () {
        if (!/^\d{6}$/.test(codigo)) throw new Error('codigo');
        var u = Object.assign({}, demoDatos().usuario, { email: email, verPagos: true });
        // Demostración de una persona sin acceso a Mi pago: entrar con un correo que empiece con "sofia".
        if (/^sofia/i.test(email)) Object.assign(u, { nombre: 'Sofía Valverdi', iniciales: 'SV', verPagos: false });
        // Demostración de K Team: entrar con un correo que empiece con "guada".
        if (/^guada/i.test(email)) Object.assign(u, { nombre: 'Guadalupe Darritchon', iniciales: 'GD', equipo: 'Kaoba Team', miembros: ['Guadalupe', 'Jesica'] });
        if (/^jesica/i.test(email)) Object.assign(u, { nombre: 'Jesica Ferrari', iniciales: 'JF', equipo: 'Kaoba Team', miembros: ['Guadalupe', 'Jesica'] });
        if (/^gisella/i.test(email)) Object.assign(u, { nombre: 'Gisella Fredez', iniciales: 'GF' });
        // Demostración de un tercerizado: entrar con un correo que empiece con "sanit".
        if (/^sanit/i.test(email)) Object.assign(u, { nombre: 'Sanit Solutions', iniciales: 'SS', equipo: 'Sanit Solutions', rol: 'tercerizado', miembros: ['Sanit Solutions'] });
        // Demostración de coordinación: entrar con un correo @pom-rentals.com.
        if (/@pom-rentals\.com$/i.test(email)) Object.assign(u, { nombre: 'Coordinación POM', iniciales: 'CO', equipo: 'Coordinación', rol: 'coordinador' });
        return { token: 'demo', usuario: u };
      });
      return post('auth-verificar-codigo', { email: email, codigo: codigo }).then(function (r) {
        if (!r.token) throw new Error('codigo');
        return r;
      });
    },
    plan: function (desde, hasta) {
      if (C.DEMO) return espera(250).then(function () {
        return demoEditados().then(function (todos) { return demoConTarifas(todos.filter(function (x) { return x.fechaISO >= desde && x.fechaISO <= hasta; })); }).then(function (l) { return { servicios: l }; });
      });
      return getJSON('plan-equipo', { desde: desde, hasta: hasta }).then(function (r) {
        Store.set(clavePlan(desde, hasta), { t: Date.now(), r: r }).catch(function () {});
        return r;
      });
    },
    // Última copia del plan guardada en el teléfono (hasta 12 h): se muestra al instante mientras llega la nueva.
    planGuardado: function (desde, hasta) {
      if (C.DEMO) return Promise.resolve(null);
      return Store.get(clavePlan(desde, hasta)).then(function (x) { if (!x || Date.now() - x.t >= 12 * 3600000) return null; x.r._edad = x.t < ultimaEscritura ? 1e12 : Date.now() - x.t; return x.r; }).catch(function () { return null; });
    },
    colaEstado: function () { return colaEstado; },
    registro: function () { return REG.slice(); },
    limpiarCache: function () { MEM = {}; ultimaEscritura = Date.now(); },
    servicio: function (codigo) {
      if (C.DEMO) return espera(200).then(function () {
        return demoEditados().then(function (todos) {
          var x = todos.find(function (y) { return y.codigo === codigo; });
          if (!x) throw new Error('no existe');
          return demoConTarifas([x]).then(function (l) { return l[0]; });
        });
      });
      return getJSON('servicio', { codigo: codigo, app: 'calidad' });
    },
    propiedades: function () {
      if (C.DEMO) return Promise.resolve([
        ['Aman - Villa Ak’Xaman (8C)', 'L', 'Casa / Villa'], ['Central Park Lagunas A115', 'S', 'Departamento'], ['Edena 75', 'M', 'Casa / Villa'],
        ['Kaoba 202 - Bahía Tankah', 'L', 'Departamento'], ['Kaoba 503 - Bahía Tankah', 'S', 'Departamento'], ['Kune - Unidad 211', 'L', 'Departamento'],
        ['Luum Zama - 777 - PH 12', 'L', 'Departamento'], ['Mistiq Gardens - 023', 'S', 'Departamento'], ['Paramar Black - 12', 'M', 'Departamento'],
        ['Rosa Blanca - 03', 'S', 'Departamento'], ['Shambala', 'XL', 'Casa / Villa'], ['Viva Residence - Unidad 103', 'M', 'Departamento'],
        ['Wayak - Master Garden', 'S', 'Departamento'], ['Wayak - Villa Sa’am (2)', 'L', 'Casa / Villa'], ['Xalet PH B-401', 'S', 'Departamento'],
        ['Luum Zama - 777 - 03', 'M', 'Departamento', 'Onboarding'], ['Wayak - A1', null, 'Departamento', 'Propuesta'], ['Rosa Blanca - Condominio Areas Comunes', null, 'Áreas comunes', 'Stand By']
      ].map(function (p) { return { id: p[0], tamano: p[1], tipo: p[2], estado: p[3] || 'Activa' }; }));
      return getJSON('propiedades-activas').then(function (r) { return r.propiedades || r; });
    },
    // ---------- Crear servicio (solo coordinación) ----------
    // datos: {propiedad, tipo, fechaISO, inicio, fin, equipo, llegada, cobro, nota}
    crearServicio: function (datos) {
      if (C.DEMO) return Store.get('demoNuevos').then(function (l) {
        l = l || []; var n = 981 + l.length, codigo = 'QUALI-' + String(n).padStart(7, '0');
        l.push(Object.assign({ codigo: codigo, estado: 'PROGRAMADO', cambio: datos.fechaISO <= hoyISO(1) ? 'Nuevo' : '', quienTrabajo: [], espacios: demoDatos().servicios[0].espacios, tipoProp: datos.tipoProp, tamano: datos.tamano, origen: 'Coordinación (app)' }, datos));
        return Store.set('demoNuevos', l).then(function () { return { ok: true, codigo: codigo }; });
      });
      return post('crear-servicio', datos);
    },
    // Avisa si ya hay un servicio igual (misma propiedad, fecha y tipo) antes de crearlo.
    buscarDuplicado: function (propiedad, fechaISO, tipo) {
      return API.plan(fechaISO, fechaISO).then(function (r) {
        return (r.servicios || []).find(function (x) { return x.propiedad === propiedad && x.tipo === tipo && x.estado !== 'CANCELADO'; }) || null;
      }).catch(function () { return null; });
    },

    // ---------- Edición de servicios (solo coordinación) ----------
    // cambios: {fechaISO, inicio, fin, equipo, nota} o {accion:'cancelar', motivo}
    editarServicio: function (codigo, cambios) {
      if (C.DEMO) return Store.get('demoEdits').then(function (ed) {
        ed = ed || {}; var e = ed[codigo] = ed[codigo] || {};
        if (cambios.accion === 'cancelar') { e.estado = 'CANCELADO'; e.cambio = 'Cancelado'; }
        else { ['fechaISO', 'inicio', 'fin', 'equipo', 'nota', 'tipo'].forEach(function (k) { if (cambios[k] != null) e[k] = cambios[k]; }); e.cambio = cambios.cambio || 'Editado'; }
        return Store.set('demoEdits', ed);
      }).then(function () { return { ok: true }; });
      return post('editar-servicio', Object.assign({ codigo: codigo }, cambios));
    },

    // ---------- Refresh automáticos que esperan aprobación de coordinación ----------
    porConfirmar: function () {
      if (C.DEMO) return Store.get('demoPorConfirmar').then(function (l) {
        if (l) return { servicios: l };
        var m = hoyISO(1);
        l = [
          { codigo: 'QUALI-0000901', propiedad: 'Mistiq Gardens - 023', tipo: 'Refresh', tamano: 'S', equipo: 'Limpi-Ar', fechaISO: m, inicio: '09:00', fin: '11:00', origen: 'Plan automático · Refresh', motivo: '12 días sin servicio. Sin huésped hospedado y sin llegadas en los próximos 3 días.' },
          { codigo: 'QUALI-0000902', propiedad: 'Xibalba 218', tipo: 'Refresh', tamano: 'M', equipo: 'Limpi-Ar', fechaISO: m, inicio: '09:00', fin: '11:30', origen: 'Plan automático · Refresh', motivo: '15 días sin servicio. Sin huésped hospedado y sin llegadas en los próximos 3 días.' }];
        return Store.set('demoPorConfirmar', l).then(function () { return { servicios: l }; });
      });
      return getJSON('por-confirmar');
    },
    confirmarServicio: function (codigo) {
      if (C.DEMO) return demoQuitarPorConfirmar(codigo);
      return post('confirmar-servicio', { codigo: codigo });
    },
    descartarServicio: function (codigo, motivo) {
      if (C.DEMO) return demoQuitarPorConfirmar(codigo);
      return post('descartar-servicio', { codigo: codigo, motivo: motivo || '' });
    },

    // ---------- Tarifas: el equipo propone, coordinación aprueba un acuerdo por un año ----------
    // estado: borrador | enviada | cambios | vigente
    duraciones: function () { return DURACIONES; },
    tarifas: function () {
      if (C.DEMO) return Store.get('demoTarifas').then(function (d) {
        d = d || {}; var u = (sesion && sesion.usuario) || {};
        var de = function (e) { return Object.assign({ equipo: e, estado: 'borrador', tarifas: {} }, d[e] || {}); };
        var base = { tipos: TIPOS_TARIFA, duraciones: DURACIONES };
        if (u.rol === 'coordinador') return Object.assign(base, { equipos: ['Limpi-Ar', 'Kaoba Team'].map(de) });
        return Object.assign(base, { propuesta: de(u.equipo) });
      });
      return getJSON('tarifas').then(normalizarTarifas);
    },
    tarifasGuardar: function (tarifas) {
      if (C.DEMO) return demoTarifa(null, function (p) { p.tarifas = tarifas; });
      return post('tarifas-guardar', { tarifas: JSON.stringify(tarifas) });
    },
    tarifasEnviar: function (tarifas) {
      if (C.DEMO) return demoTarifa(null, function (p, u) { p.tarifas = tarifas; p.estado = 'enviada'; p.enviadaPor = u.nombre; p.fechaEnvio = hoyISO(0); });
      return post('tarifas-enviar', { tarifas: JSON.stringify(tarifas) });
    },
    tarifasResolver: function (equipo, accion, comentario) {
      if (C.DEMO) return demoTarifa(equipo, function (p, u) {
        p.resueltaPor = u.nombre; p.comentario = comentario || '';
        if (accion === 'aprobar') {
          var h = new Date(); h.setFullYear(h.getFullYear() + 1); h.setDate(h.getDate() - 1);
          p.estado = 'vigente'; p.vigenteDesde = hoyISO(0); p.vigenteHasta = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
          p.acuerdo = null; p.motivo = '';
        } else if (accion === 'revision') {
          // Se reabre con los montos actuales; el acuerdo vigente se sigue pagando hasta aprobar el nuevo.
          p.acuerdo = { tarifas: JSON.parse(JSON.stringify(p.tarifas)), vigenteDesde: p.vigenteDesde, vigenteHasta: p.vigenteHasta };
          p.estado = 'borrador'; p.motivo = comentario || ''; p.comentario = '';
        } else p.estado = 'cambios';
      });
      return post('tarifas-resolver', { equipo: equipo, accion: accion, comentario: comentario || '' });
    },

    miPago: function () {
      if (C.DEMO) return espera(250).then(function () {
        var ss = demoVisibles().filter(function (x) { return x.estado !== 'CANCELADO'; }).slice(0, 5).map(function (x) { return Object.assign({}, x); });
        return demoConTarifas(ss).then(function (ss) {
          var montos = ss.map(function (x) { return x.tarifa; }), completo = montos.every(function (m) { return typeof m === 'number'; });
          return { corte: 'Viernes a jueves', pago: 'Próximo viernes', total: completo ? montos.reduce(function (a, b) { return a + b; }, 0) : null,
            servicios: ss.map(function (x) { return { codigo: x.codigo, propiedad: x.propiedad, tipo: x.tipo, tamano: x.tamano, fechaISO: x.fechaISO, monto: x.tarifa }; }),
            compras: [], pendientes: [{ propiedad: 'Paramar Black 12', detalle: 'En revisión: la IA marcó un crítico antes de una llegada.' }] };
        });
      });
      return getJSON('mi-pago');
    },

    // Indicadores: el servidor filtra por nivel de acceso; la app solo pinta lo que recibe.
    indicadores: function (periodo) {
      if (C.DEMO) return espera(250).then(function () {
        var u = (sesion && sesion.usuario) || {}, mes = periodo === 'mes', coord = u.rol === 'coordinador';
        var r = { periodo: mes ? 'Diciembre 2026' : 'Semana 51 · vie 11 – jue 17 dic',
          publico: { servicios: mes ? 118 : 31, puntaje: 9.2, aTiempo: 94, criticosCorregidos: 88, listasHoy: 4, programadasHoy: 6 },
          equipo: null, coordinacion: null };
        if (!coord) r.equipo = { nombre: u.equipo || 'Limpi-Ar', servicios: mes ? 71 : 19, puntaje: 9.4, aTiempo: 96, criticosCorregidos: 91 };
        else r.coordinacion = {
          equipos: [{ nombre: 'Limpi-Ar', servicios: mes ? 71 : 19, puntaje: 9.4, aTiempo: 96 }, { nombre: 'K Team', servicios: mes ? 44 : 11, puntaje: 8.9, aTiempo: 91 }, { nombre: 'Tercerizados', servicios: mes ? 3 : 1, puntaje: 9.0, aTiempo: 100 }],
          propiedadesBajas: [{ propiedad: 'Paramar Black 12', puntaje: 7.8 }, { propiedad: 'Aldea Thai 305', puntaje: 8.3 }],
          excepcionesAbiertas: 2, tiempoVsEstandar: 6, costoExterno: null };
        return r;
      });
      return getJSON('indicadores', { periodo: periodo });
    },

    // Acciones que esperan a tener señal si hace falta
    evento: function (codigo, evento) {
      return encolar('servicio-evento', { codigo_servicio: codigo, evento: evento, hora: new Date().toISOString() });
    },
    quienTrabajo: function (codigo, personas) {
      return encolar('quien-trabajo', { codigo_servicio: codigo, personas: personas });
    },
    reporte: function (campos, foto) {
      return encolar('reporte-mantenimiento-rapido', campos, foto ? [{ campo: 'photo', blob: foto, nombre: 'reporte.jpg' }] : []);
    },
    cierre: function (campos, archivos) {
      return encolar('cierre-servicio', campos, archivos);
    },
    cierreExterno: function (campos, archivos) {
      return encolar('cierre-externo', campos, archivos);
    },
    inventario: function (campos, archivos) {
      return encolar('inventario', campos, archivos);
    },
    // Ganancias y premios con datos reales (n8n, punto 15). Si la función no está instalada, la app usa el ejemplo.
    ganancias: function (equipo) {
      if (C.DEMO) return Promise.reject(Object.assign(new Error('demo'), { demo: true }));
      return getJSON('ganancias', equipo ? { equipo: equipo } : {}, 40000);
    },
    subirTicket: function (campos, foto) {
      return encolar('subir-ticket', campos, [{ campo: 'ticket', blob: foto, nombre: 'ticket.jpg' }]);
    },

    // Revisión de IA en el momento. Si no hay señal, devuelve null y la foto se revisa al subir.
    validarEspacio: function (campos, foto) {
      if (C.DEMO) return espera(1600).then(function () { return demoIA(campos); });
      if (!navigator.onLine) {
        return encolar('validar-espacio', Object.assign({ diferido: true }, campos), [{ campo: 'main_photo', blob: foto, nombre: campos.space_id + '.jpg' }]).then(function () { return null; });
      }
      return post('validar-espacio', campos, [{ campo: 'main_photo', blob: foto, nombre: campos.space_id + '.jpg' }]).catch(function (e) {
        if (e.sesion) throw e;
        return encolar('validar-espacio', Object.assign({ diferido: true }, campos), [{ campo: 'main_photo', blob: foto, nombre: campos.space_id + '.jpg' }]).then(function () { return null; });
      });
    },
    // Foto adicional de un espacio (evidencia, sin IA). Siempre por la cola: funciona sin señal y no se pierde.
    fotoExtra: function (campos, foto, nombre) {
      campos = Object.assign({ nombre_archivo: nombre }, campos);
      if (C.DEMO) return espera(300).then(function () { return { ok: true }; });
      return encolar('foto-espacio', campos, foto ? [{ campo: 'photo', blob: foto, nombre: nombre }] : []);
    },
    pendientesEnCola: function () { return Store.colaTodo().then(function (x) { return x.length; }); }
  };
})();
