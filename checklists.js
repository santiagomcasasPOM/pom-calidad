// Plantillas base de checklist por espacio, tomadas del Checklist General GALO (abril 2026).
// En producción la app recibe el checklist ya armado desde la pestaña "Checklist Plantillas"
// (por tipo de servicio y propiedad). Este archivo es el respaldo y la fuente del modo demostración.
// Cada punto: [nombre, nota, tipos] donde tipos indica en qué servicios aplica:
//   'T' = todos · 'C' = Check-in, Check-out, Check-out + Check-in, Profunda · 'P' = solo Profunda
(function () {
  var P = {
    ENT: [
      ['Identificación de la unidad visible', '', 'C'],
      ['Caja de llaves instalada y funcionando', '', 'C'],
      ['Juego de llaves completo con llavero', '', 'C'],
      ['QR WiFi y QR Welcome Book detrás de la puerta', '', 'C'],
      ['Puerta y marco limpios', '', 'T']
    ],
    LIV: [
      ['Sofá limpio y sin olor', '', 'T'],
      ['Cojines completos y acomodados', '', 'T'],
      ['Alfombra limpia y sin olor', '', 'T'],
      ['TV funcionando y control con pilas', '', 'C'],
      ['WiFi funcionando', '', 'C'],
      ['Aire acondicionado enfriando', '', 'C'],
      ['Iluminación funcionando', '', 'C'],
      ['Mesa y sillas del comedor limpias y completas', '', 'T'],
      ['Ventiladores, rejillas y zócalos sin polvo', '', 'P']
    ],
    KIT: [
      ['Refrigerador limpio, sin olor y con hielo', '', 'T'],
      ['Estufa y horno funcionando y limpios', '', 'C'],
      ['Microondas limpio y funcionando', '', 'T'],
      ['Cafetera limpia, funcionando y completa', '', 'C'],
      ['Café y filtros', '', 'C'],
      ['Rollo de papel de cocina', '', 'C'],
      ['Vajilla y cubiertos completos', 'Revisar contra inventario', 'C'],
      ['Sartenes y ollas con tapa, sin teflón saltado', '', 'C'],
      ['Esponja nueva y jabón de trastes', '', 'T'],
      ['Agua purificada nueva', '5 L o garrafón con bomba', 'C'],
      ['Insumos básicos: aceite, sal, pimienta, té', '', 'C'],
      ['Interior de alacenas y debajo de la tarja', '', 'P']
    ],
    LAV: [
      ['Lavadora y secadora funcionando', '', 'C'],
      ['Detergente y suavizante etiquetados', '', 'T'],
      ['Boiler funcionando', '', 'C'],
      ['Escoba, recogedor, trapeador, cubeta y cloro', '', 'C']
    ],
    BED: [
      ['Cama tendida con blancos iguales y limpios', '', 'T'],
      ['Almohadas completas', '', 'T'],
      ['Toallas', '', 'C'],
      ['Iluminación funcionando', '', 'C'],
      ['Ventilador funcionando y limpio', '', 'T'],
      ['A/C funcionando', '', 'C'],
      ['Cortinas, cristales y cancelería limpios', '', 'T'],
      ['Clóset limpio con antihumedad', '', 'C'],
      ['Debajo de la cama y muebles', '', 'P']
    ],
    BAT: [
      ['Papel de baño', '3 rollos por baño', 'T'],
      ['Shampoo y body wash llenos', '', 'C'],
      ['Jabón de manos', '1 dispenser', 'T'],
      ['Toallas', '2 de cuerpo · 1 de mano · 1 facial', 'C'],
      ['WC, lavabo y regadera limpios', '', 'T'],
      ['Coladeras sin cabello ni residuos', '', 'T'],
      ['Espejo limpio', '', 'T'],
      ['Basurero vacío y limpio', '', 'T'],
      ['Presión y temperatura del agua', '', 'C'],
      ['Aromatizante con aceite', '', 'C'],
      ['Antihumedad', '', 'C'],
      ['Juntas y canceles sin sarro', '', 'P']
    ],
    TERR: [
      ['Mobiliario exterior limpio y acomodado', '', 'T'],
      ['Piso sin hojas ni arena', '', 'T'],
      ['Iluminación exterior', '', 'C'],
      ['Asador limpio con accesorios', 'Carbón o gas', 'C']
    ],
    BALCON: [
      ['Piso sin hojas ni basura', '', 'T'],
      ['Cristales y barandal limpios', '', 'T'],
      ['Mobiliario limpio y acomodado', '', 'T']
    ],
    POOL: [
      ['Alberca limpia y agua cristalina', '', 'T'],
      ['Camastros limpios y acomodados', '', 'T'],
      ['Área alrededor sin hojas ni verdín', '', 'T']
    ],
    EXT: [
      ['Área exterior sin hojas ni basura', '', 'T'],
      ['Jardinería en orden', '', 'C'],
      ['Canaletas y desagües despejados', '', 'P']
    ]
  };

  var MAXIMAS = [
    'No dejamos cosas que no funcionan o rotas: se toma foto y se retira.',
    'Todos los dispensers quedan llenos.',
    'No dejamos macetas sin plantas.',
    'Ningún producto queda en botellas sin etiqueta.',
    'Ningún producto químico queda al alcance de niños.'
  ];

  // Revisión corta para Refresh y Check-in (decisión de coordinación, 25-dic): pocos puntos por espacio.
  // La lista completa queda para Check-out, Check-out + Check-in y Profunda.
  var CORTO = {
    ENT: [['Caja de llaves y juego de llaves completos', ''], ['Puerta y entrada limpias', '']],
    LIV: [['Sala limpia y ordenada', 'Sofá, cojines, mesa y piso'], ['TV, WiFi y A/C funcionando', '']],
    KIT: [['Cocina limpia', 'Refri, micro, estufa y superficies'], ['Insumos completos', 'Café, papel de cocina, esponja, jabón y agua']],
    LAV: [['Lavandería ordenada, con detergente y suavizante', '']],
    BED: [['Cama tendida con blancos limpios', ''], ['Toallas completas', ''], ['Luces y A/C funcionando', '']],
    BAT: [['Baño limpio', 'WC, lavabo, regadera y espejo'], ['Papel, jabón, shampoo y body wash', ''], ['Toallas completas', '']],
    TERR: [['Terraza limpia y ordenada', 'Sin hojas ni arena']],
    BALCON: [['Balcón limpio y ordenado', '']],
    POOL: [['Alberca limpia y área ordenada', '']],
    EXT: [['Exterior limpio y ordenado', '']]
  };
  function esCorto(tipo) { return tipo === 'Refresh' || tipo === 'Check-in'; }

  // Áreas comunes de Tulum 777 (contrato del condominio, 28-dic): espacios fijos, no dependen de la propiedad.
  var AREAS = [
    ['LOBBY', 'Lobby', [['Piso barrido y trapeado', ''], ['Vidrios, puertas y espejos limpios', ''], ['Muebles y macetas limpios y en orden', '']]],
    ['PAS', 'Pasillos y escaleras', [['Pisos y escalones barridos y trapeados', 'Todos los niveles'], ['Barandales y pasamanos limpios', ''], ['Sin telarañas ni basura en rincones', '']]],
    ['ELEV', 'Elevador', [['Piso y paredes limpios', ''], ['Puertas y botonera sin marcas', '']]],
    ['TERRC', 'Terrazas', [['Piso sin hojas, arena ni basura', ''], ['Muebles limpios y acomodados', '']]],
    ['DEP', 'Depósitos', [['Depósitos ordenados y barridos', ''], ['Productos con etiqueta y fuera del paso', '']]],
    ['MOTO', 'Estacionamiento de motos', [['Barrido y sin basura', '']]],
    ['AUTO', 'Estacionamiento de autos', [['Barrido y sin basura', ''], ['Manchas de aceite reportadas', 'Si hay, foto y comentario']]],
    ['WCC', 'Baño compartido', [['WC, lavabo y espejo limpios', ''], ['Papel y jabón repuestos', ''], ['Piso limpio y bote vacío', '']]],
    ['BASURA', 'Botes de basura exteriores', [['Botes vaciados y con bolsa nueva', ''], ['Área alrededor limpia y sin olor', '']]]
  ];
  // Insumos básicos que se entregan en cada propiedad para cerrar un servicio con llegada (decisión 29-dic).
  var INSUMOS = [
    ['Agua', ''], ['Café', ''], ['Filtros de café', ''], ['Azúcar', ''], ['Aceite', ''], ['Sal', ''], ['Servitoallas', ''],
    ['Papel higiénico', '2 rollos en cada baño'], ['Bolsas de basura', 'Puesta en cada cesto + una de repuesto'],
    ['Jabón para lavar ropa', ''], ['Detergente', ''], ['Esponja para trastes', ''],
    ['Dispensadores de shampoo, acondicionador y jabón corporal', 'Llenos']
  ];
  function conInsumos(tipo) { return tipo === 'Check-in' || tipo === 'Check-out + Check-in'; }
  function bloqueInsumos() {
    return { id: 'INS', nombre: 'Insumos básicos', puntos: INSUMOS.map(function (p, i) { return { id: 'INS-' + i, nombre: p[0], nota: p[1] }; }) };
  }
  function esAreas(tipo) { return /^[ÁA]reas comunes/i.test(String(tipo || '')); }

  function baseDe(codigo) {
    var c = String(codigo || '').toUpperCase();
    if (/^BED/.test(c)) return 'BED';
    if (/^BAT/.test(c)) return 'BAT';
    if (/^BALCON/.test(c)) return 'BALCON';
    return c;
  }

  function aplica(marca, tipo) {
    if (marca === 'T') return true;
    if (marca === 'P') return tipo === 'Profunda';
    return ['Check-in', 'Check-out', 'Check-out + Check-in', 'Profunda'].indexOf(tipo) >= 0;
  }

  // Devuelve [{id, nombre, puntos:[{id,nombre,nota}]}] para los espacios de la propiedad y el tipo de servicio.
  window.Checklists = {
    MAXIMAS: MAXIMAS,
    esCorto: esCorto,
    esAreas: esAreas,
    // Agrega el bloque de insumos al final si el tipo lo pide y todavía no está.
    sumarInsumos: function (cks, tipo) {
      if (!conInsumos(tipo) || cks.some(function (c) { return c.id === 'INS'; })) return cks;
      return cks.concat([bloqueInsumos()]);
    },
    armar: function (espacios, tipo) {
      if (esAreas(tipo)) return AREAS.map(function (a) {
        return { id: a[0], nombre: a[1], puntos: a[2].map(function (p, i) { return { id: a[0] + '-a' + i, nombre: p[0], nota: p[1] }; }) };
      });
      if (esCorto(tipo)) return espacios.map(function (e) {
        var lista = CORTO[baseDe(e.id)] || [['Espacio limpio y en orden', '']];
        return { id: e.id, nombre: e.nombre, puntos: lista.map(function (p, i) { return { id: e.id + '-c' + i, nombre: p[0], nota: p[1] }; }) };
      });
      return espacios.map(function (e) {
        var lista = (P[baseDe(e.id)] || [['Espacio limpio y en orden', '', 'T']]).filter(function (p) { return aplica(p[2], tipo); });
        return {
          id: e.id, nombre: e.nombre,
          puntos: lista.map(function (p, i) { return { id: e.id + '-' + i, nombre: p[0], nota: p[1] }; })
        };
      });
    },
    conHuespedSaliente: function (tipo) { return tipo === 'Check-out' || tipo === 'Check-out + Check-in'; }
  };
})();
