// Almacenamiento local: sesión, borradores de checklist y cola de envíos sin señal.
// Usa IndexedDB (guarda fotos como Blob). Si no está disponible, usa memoria.
(function () {
  var DB = 'pom-calidad', VER = 1, db = null, mem = { kv: {}, cola: {} };

  function open() {
    if (db) return Promise.resolve(db);
    return new Promise(function (res) {
      try {
        var r = indexedDB.open(DB, VER);
        r.onupgradeneeded = function () {
          var d = r.result;
          if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
          if (!d.objectStoreNames.contains('cola')) d.createObjectStore('cola', { keyPath: 'id' });
        };
        r.onsuccess = function () { db = r.result; res(db); };
        r.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }

  function tx(store, mode, fn) {
    return open().then(function (d) {
      if (!d) return fn(null);
      return new Promise(function (res, rej) {
        var t = d.transaction(store, mode), s = t.objectStore(store), out;
        out = fn(s);
        t.oncomplete = function () { res(out && 'result' in out ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }

  window.Store = {
    get: function (k) {
      return tx('kv', 'readonly', function (s) { return s ? s.get(k) : { result: mem.kv[k] }; })
        .catch(function () { return mem.kv[k]; });
    },
    set: function (k, v) {
      mem.kv[k] = v;
      return tx('kv', 'readwrite', function (s) { if (s) s.put(v, k); }).catch(function () {});
    },
    del: function (k) {
      delete mem.kv[k];
      return tx('kv', 'readwrite', function (s) { if (s) s.delete(k); }).catch(function () {});
    },
    colaAgregar: function (item) {
      item.id = item.id || ('c' + Date.now() + Math.random().toString(36).slice(2, 7));
      item.creado = Date.now();
      mem.cola[item.id] = item;
      return tx('cola', 'readwrite', function (s) { if (s) s.put(item); }).catch(function () {}).then(function () { return item.id; });
    },
    colaTodo: function () {
      return tx('cola', 'readonly', function (s) { return s ? s.getAll() : { result: Object.values(mem.cola) }; })
        .catch(function () { return Object.values(mem.cola); })
        .then(function (r) { return (r || []).sort(function (a, b) { return a.creado - b.creado; }); });
    },
    colaQuitar: function (id) {
      delete mem.cola[id];
      return tx('cola', 'readwrite', function (s) { if (s) s.delete(id); }).catch(function () {});
    }
  };
})();
