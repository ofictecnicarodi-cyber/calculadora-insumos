/* Lector de planos: DXF por capas (longitudes, áreas y bloques) y medición sobre PDF o imagen con escala calibrada.
   Las medidas se envían a los módulos de la calculadora. Sin dependencias externas salvo pdf.js (lib/), cargado solo al abrir un PDF. */
(function (root) {
  'use strict';
  var P = {};

  // ---------- DXF ----------
  var UNITS = { 1: ['in', 0.0254], 2: ['ft', 0.3048], 4: ['mm', 0.001], 5: ['cm', 0.01], 6: ['m', 1] };
  function bulgeLen(x1, y1, x2, y2, b) { var c = Math.hypot(x2 - x1, y2 - y1); if (!b) return c; var t = 4 * Math.atan(Math.abs(b)); return c * t / (2 * Math.sin(t / 2)); }
  function bulgeSeg(x1, y1, x2, y2, b) { if (!b) return 0; var c = Math.hypot(x2 - x1, y2 - y1), t = 4 * Math.atan(b), r = c / (2 * Math.sin(t / 2)); return r * r * (t - Math.sin(t)) / 2; }
  function polyMetrics(v, closed) {
    var L = 0, A = 0, n = v.length;
    for (var i = 0; i < n - (closed ? 0 : 1); i++) { var a = v[i], b = v[(i + 1) % n]; L += bulgeLen(a[0], a[1], b[0], b[1], a[2]); if (closed) A += a[0] * b[1] - b[0] * a[1] + 2 * bulgeSeg(a[0], a[1], b[0], b[1], a[2]); }
    return { L: L, A: closed ? Math.abs(A / 2) : 0 };
  }
  // devuelve puntos para dibujar (aproxima arcos de bulge)
  function polyDraw(v, closed) {
    var out = [], n = v.length;
    for (var i = 0; i < n; i++) {
      var a = v[i]; out.push([a[0], a[1]]);
      if (!closed && i === n - 1) break;
      var b = v[(i + 1) % n];
      if (a[2]) { var t = 4 * Math.atan(a[2]), c = Math.hypot(b[0] - a[0], b[1] - a[1]), r = c / (2 * Math.sin(t / 2)), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = r * Math.cos(t / 2), ux = -(b[1] - a[1]) / c, uy = (b[0] - a[0]) / c, cx = mx + ux * d, cy = my + uy * d, a0 = Math.atan2(a[1] - cy, a[0] - cx);
        for (var k = 1; k < 12; k++) { var ang = a0 + t * k / 12; out.push([cx + Math.abs(r) * Math.cos(ang) * (r < 0 ? 1 : 1), cy + Math.abs(r) * Math.sin(ang)]); } }
    }
    if (closed) out.push([v[0][0], v[0][1]]);
    return out;
  }
  P.parseDXF = function (txt) {
    var ln = txt.split(/\r?\n/), pr = [];
    for (var i = 0; i + 1 < ln.length; i += 2) pr.push([parseInt(ln[i], 10), ln[i + 1].trim()]);
    var units = 0, sec = '', ents = [], cur = null, poly = null, j;
    function push() { if (cur) { if (cur.t === 'POLYLINE') { poly = cur; } else if (cur.t === 'VERTEX') { if (poly) poly.v.push([cur.x, cur.y, cur.b || 0]); } else if (cur.t === 'SEQEND') { if (poly) { ents.push(poly); poly = null; } } else ents.push(cur); } cur = null; }
    for (j = 0; j < pr.length; j++) {
      var c = pr[j][0], v = pr[j][1];
      if (c === 0) {
        push();
        if (v === 'SECTION') { sec = (pr[j + 1] && pr[j + 1][1]) || ''; continue; }
        if (v === 'ENDSEC') { sec = ''; continue; }
        if (sec === 'ENTITIES') cur = { t: v, layer: '0', v: [] };
        continue;
      }
      if (sec === 'HEADER' && v === '$INSUNITS' && pr[j + 1]) { units = parseInt(pr[j + 1][1], 10); continue; }
      if (!cur) continue;
      var f = parseFloat(v);
      if (c === 8) cur.layer = v;
      else if (c === 67) cur.ps = v === '1';
      else if (c === 2) cur.name = v;
      else if (c === 1 || c === 3) cur.txt = (cur.txt || '') + v;
      else if (c === 70) cur.flags = parseInt(v, 10);
      else if (c === 40) cur.r = f;
      else if (c === 50) cur.a0 = f;
      else if (c === 51) cur.a1 = f;
      else if (c === 42) { if (cur.t === 'LWPOLYLINE' && cur.v.length) cur.v[cur.v.length - 1][2] = f; else cur.b = f; }
      else if (c === 10) { if (cur.t === 'LWPOLYLINE') cur.v.push([f, 0, 0]); else cur.x = f; }
      else if (c === 20) { if (cur.t === 'LWPOLYLINE') { if (cur.v.length) cur.v[cur.v.length - 1][1] = f; } else cur.y = f; }
      else if (c === 11) cur.x2 = f;
      else if (c === 21) cur.y2 = f;
    }
    push();
    var out = { units: units, layers: {}, geo: [], snaps: [], bbox: [Infinity, Infinity, -Infinity, -Infinity] };
    function L(name) { return out.layers[name] || (out.layers[name] = { name: name, len: 0, area: 0, closed: 0, open: 0, blocks: {}, nBlocks: 0, on: true }); }
    function bb(x, y) { if (x < out.bbox[0]) out.bbox[0] = x; if (y < out.bbox[1]) out.bbox[1] = y; if (x > out.bbox[2]) out.bbox[2] = x; if (y > out.bbox[3]) out.bbox[3] = y; }
    function snap(x, y) { if (out.snaps.length < 300000) out.snaps.push(x, y); }
    ents.forEach(function (e) {
      if (e.ps) return;
      var ly = L(e.layer), Y = function (y) { return -y; };
      if (e.t === 'LINE' && e.x2 !== undefined) { var d = Math.hypot(e.x2 - e.x, e.y2 - e.y); ly.len += d; ly.open++; out.geo.push({ ly: e.layer, p: [[e.x, Y(e.y)], [e.x2, Y(e.y2)]] }); bb(e.x, Y(e.y)); bb(e.x2, Y(e.y2)); snap(e.x, Y(e.y)); snap(e.x2, Y(e.y2)); }
      else if ((e.t === 'LWPOLYLINE' || e.t === 'POLYLINE') && e.v.length > 1) {
        var cl = !!(e.flags & 1), vv = e.v.map(function (q) { return [q[0], -q[1], -q[2]]; }), m = polyMetrics(vv, cl);
        ly.len += m.L; if (cl) { ly.area += m.A; ly.closed++; } else ly.open++;
        out.geo.push({ ly: e.layer, p: polyDraw(vv, cl) }); vv.forEach(function (q) { bb(q[0], q[1]); snap(q[0], q[1]); });
      }
      else if (e.t === 'CIRCLE' && e.r > 0) { ly.len += 2 * Math.PI * e.r; ly.area += Math.PI * e.r * e.r; ly.closed++; var pc = []; for (var k = 0; k <= 36; k++) pc.push([e.x + e.r * Math.cos(k * Math.PI / 18), Y(e.y) + e.r * Math.sin(k * Math.PI / 18)]); out.geo.push({ ly: e.layer, p: pc }); bb(e.x - e.r, Y(e.y) - e.r); bb(e.x + e.r, Y(e.y) + e.r); snap(e.x, Y(e.y)); }
      else if (e.t === 'ARC' && e.r > 0) { var a0 = (e.a0 || 0) * Math.PI / 180, a1 = (e.a1 || 0) * Math.PI / 180; if (a1 <= a0) a1 += 2 * Math.PI; ly.len += e.r * (a1 - a0); ly.open++; var pa = []; for (var s = 0; s <= 24; s++) { var an = a0 + (a1 - a0) * s / 24; pa.push([e.x + e.r * Math.cos(an), Y(e.y + e.r * Math.sin(an))]); } out.geo.push({ ly: e.layer, p: pa }); pa.forEach(function (q) { bb(q[0], q[1]); }); snap(pa[0][0], pa[0][1]); snap(pa[24][0], pa[24][1]); }
      else if (e.t === 'INSERT' && e.x !== undefined) { var nm = e.name || '?'; ly.blocks[nm] = (ly.blocks[nm] || 0) + 1; ly.nBlocks++; out.geo.push({ ly: e.layer, ins: [e.x, Y(e.y)], name: nm }); bb(e.x, Y(e.y)); snap(e.x, Y(e.y)); }
      else if ((e.t === 'TEXT' || e.t === 'MTEXT') && e.x !== undefined && e.txt) { out.geo.push({ ly: e.layer, txt: e.txt.replace(/\\P/g, ' ').replace(/\{\\[^;]*;|\}|\\[A-Za-z][^;]*;/g, ''), at: [e.x, Y(e.y)], h: e.r || 0 }); bb(e.x, Y(e.y)); }
    });
    return out;
  };

  // ---------- estado y vista ----------
  var S = { kind: '', name: '', dxf: null, img: null, pdf: null, page: 1, pages: 0, rs: 1, mpu: 0, unitTxt: '', tool: 'pan', z: 1, ox: 0, oy: 0, pts: [], med: [], seq: 1, api: null };
  var COLORS = ['#e4572e', '#17a398', '#7b2cbf', '#f3a712', '#0b4da8', '#d63384', '#2a9d8f'];
  var $o, cv, cx, W = 0, H = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f2(n) { return Number(n).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast on'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  function dist(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function measure(m) {
    var k = S.mpu, p = m.pts, L = 0, A = 0;
    for (var i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]);
    if (m.tipo === 'area' && p.length > 2) { L += dist(p[p.length - 1], p[0]); for (var j = 0; j < p.length; j++) { var a = p[j], b = p[(j + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; } A = Math.abs(A / 2); }
    if (m.tipo === 'cnt') return { v: p.length, u: 'u', txt: p.length + ' u' };
    if (m.tipo === 'area') return { v: A * k * k, u: 'm²', per: L * k, txt: f2(A * k * k) + ' m² (perímetro ' + f2(L * k) + ' m)' };
    return { v: L * k, u: 'ml', txt: f2(L * k) + ' ml' };
  }

  function html() {
    return '<div class="pl-top"><button class="pl-x" data-p="close" aria-label="Volver">‹</button><b>Lector de planos</b><span class="pl-sp"></span>' +
      '<label class="btn mini">Abrir plano<input type="file" id="plFile" accept=".dxf,.pdf,.png,.jpg,.jpeg,.webp" hidden></label></div>' +
      '<div class="pl-tools">' +
      [['pan', '✋ Mover'], ['cal', '📏 Calibrar'], ['lin', '― Línea'], ['area', '▱ Área'], ['cnt', '● Conteo']].map(function (t) { return '<button class="pl-t" data-tool="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
      '<button class="pl-t" data-p="fin">✔ Terminar</button><button class="pl-t" data-p="undo">↶ Punto</button><button class="pl-t" data-p="zin">＋</button><button class="pl-t" data-p="zout">－</button><button class="pl-t" data-p="fit">⤢</button></div>' +
      '<div class="pl-stage"><canvas id="plCv"></canvas><div class="pl-hint" id="plHint"></div></div>' +
      '<div class="pl-panel" id="plPanel"></div>';
  }
  function hint() {
    var h = { pan: 'Arrastra para mover; rueda del ratón o ＋/－ para acercar.', cal: 'Toca los dos extremos de una cota conocida; luego escribe su medida real.', lin: 'Toca cada punto del recorrido; pulsa ✔ Terminar al final.', area: 'Toca cada esquina del área; pulsa ✔ Terminar para cerrarla.', cnt: 'Toca cada elemento a contar; pulsa ✔ Terminar al final.' }[S.tool];
    var el = document.getElementById('plHint'); if (el) el.textContent = S.kind ? h + (S.kind === 'dxf' ? ' Los puntos se ajustan a los vértices del dibujo.' : '') : 'Abre un plano DXF, PDF o imagen.';
    $o.querySelectorAll('[data-tool]').forEach(function (b) { b.classList.toggle('on', b.dataset.tool === S.tool); });
  }
  function resize() { var st = $o.querySelector('.pl-stage'); W = st.clientWidth; H = st.clientHeight; var r = root.devicePixelRatio || 1; cv.width = W * r; cv.height = H * r; cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(r, 0, 0, r, 0, 0); draw(); }
  function bounds() { if (S.kind === 'dxf') { var b = S.dxf.bbox; return [b[0], b[1], b[2], b[3]]; } if (S.img) return [0, 0, S.img.width, S.img.height]; return [0, 0, 1, 1]; }
  function fit() { var b = bounds(), w = b[2] - b[0] || 1, h = b[3] - b[1] || 1; S.z = Math.min(W / w, H / h) * 0.92; S.ox = b[0] - (W / S.z - w) / 2; S.oy = b[1] - (H / S.z - h) / 2; draw(); }
  function toS(p) { return [(p[0] - S.ox) * S.z, (p[1] - S.oy) * S.z]; }
  function toW(x, y) { return [x / S.z + S.ox, y / S.z + S.oy]; }
  function draw() {
    if (!cx) return; cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
    if (S.img) { cx.save(); cx.translate(-S.ox * S.z, -S.oy * S.z); cx.scale(S.z, S.z); cx.drawImage(S.img, 0, 0); cx.restore(); }
    if (S.kind === 'dxf') {
      cx.lineWidth = 1; cx.strokeStyle = '#33415c'; cx.fillStyle = '#33415c';
      S.dxf.geo.forEach(function (g) {
        if (!S.dxf.layers[g.ly].on) return;
        if (g.p) { cx.beginPath(); g.p.forEach(function (q, i) { var s = toS(q); if (i) cx.lineTo(s[0], s[1]); else cx.moveTo(s[0], s[1]); }); cx.stroke(); }
        else if (g.ins) { var s = toS(g.ins); cx.strokeRect(s[0] - 3, s[1] - 3, 6, 6); }
        else if (g.txt && g.h * S.z > 5) { var t = toS(g.at); cx.font = Math.min(40, g.h * S.z) + 'px sans-serif'; cx.fillText(g.txt.slice(0, 60), t[0], t[1]); }
      });
    }
    S.med.forEach(function (m) { path(m.pts, m.color, m.tipo, false); });
    if (S.pts.length) path(S.pts, '#e4572e', S.tool === 'cal' ? 'lin' : S.tool, true);
  }
  function path(p, col, tipo, live) {
    cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = live ? 2.5 : 2;
    if (tipo === 'cnt') { p.forEach(function (q, i) { var s = toS(q); cx.beginPath(); cx.arc(s[0], s[1], 6, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '9px sans-serif'; cx.fillText(i + 1, s[0] - 3, s[1] + 3); cx.fillStyle = col; }); return; }
    cx.beginPath(); p.forEach(function (q, i) { var s = toS(q); if (i) cx.lineTo(s[0], s[1]); else cx.moveTo(s[0], s[1]); });
    if (tipo === 'area' && !live) { cx.closePath(); cx.globalAlpha = 0.18; cx.fill(); cx.globalAlpha = 1; }
    cx.stroke(); p.forEach(function (q) { var s = toS(q); cx.fillRect(s[0] - 3, s[1] - 3, 6, 6); });
  }
  function snapPt(w) {
    if (S.kind !== 'dxf') return w; var sn = S.dxf.snaps, best = null, bd = 12 / S.z;
    for (var i = 0; i < sn.length; i += 2) { var d = Math.abs(sn[i] - w[0]) + Math.abs(sn[i + 1] - w[1]); if (d < bd) { bd = d; best = [sn[i], sn[i + 1]]; } }
    return best || w;
  }

  // ---------- panel ----------
  function panel() {
    var el = document.getElementById('plPanel'); if (!el) return;
    if (!S.kind) { el.innerHTML = '<div class="card"><h3>Cómo usarlo</h3><p class="nota">1. Pulsa <b>Abrir plano</b> y elige un DXF (guárdalo así desde AutoCAD), un PDF o una imagen.<br>2. Revisa la <b>escala</b>: el DXF la trae en sus unidades; en PDF o imagen, calibra con una cota conocida o indica la escala 1:N.<br>3. Mide con <b>Línea</b>, <b>Área</b> o <b>Conteo</b>, o usa los totales por capa del DXF.<br>4. Pulsa <b>Usar</b> para enviar la medida al módulo que quieras.</p></div>'; return; }
    var h = '<div class="card"><h3>' + esc(S.name) + '</h3>';
    if (S.kind === 'pdf') h += '<div class="two"><div class="field"><label>Página</label><select id="plPage">' + Array.from({ length: S.pages }, function (_, i) { return '<option' + (i + 1 === S.page ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select></div><div class="field"><label>Escala del plano impreso 1:N</label><input type="number" id="plEsc" placeholder="Ej. 100" step="any"></div></div>';
    if (S.kind === 'dxf') h += '<div class="field"><label>Unidades del dibujo</label><select id="plUni">' + [['0.001', 'Milímetros'], ['0.01', 'Centímetros'], ['1', 'Metros'], ['0.0254', 'Pulgadas'], ['0.3048', 'Pies']].map(function (o) { return '<option value="' + o[0] + '"' + (+o[0] === S.mpu ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><div class="hint">' + (S.unitTxt || 'El archivo no indica unidades: elige la correcta o calibra con una cota.') + '</div></div>';
    h += '<p class="nota">Escala: ' + (S.mpu ? (S.kind === 'dxf' ? '1 unidad = ' + S.mpu + ' m' : 'calibrada') : '<b style="color:#c0392b">sin escala, calibra antes de medir</b>') + '</p></div>';
    if (S.kind === 'dxf') {
      var ls = Object.keys(S.dxf.layers).map(function (k) { return S.dxf.layers[k]; }).filter(function (l) { return l.len > 0 || l.nBlocks > 0; }).sort(function (a, b) { return a.name.localeCompare(b.name); }), k = S.mpu;
      h += '<div class="card"><h3>Totales por capa</h3><table class="t"><tr><th>Capa</th><th class="r">Longitud</th><th class="r">Área cerrada</th><th class="r">Bloques</th></tr>' +
        ls.map(function (l) {
          var bl = Object.keys(l.blocks).map(function (b) { return esc(b) + ': ' + l.blocks[b]; }).join('<br>');
          return '<tr><td><label class="chk" style="margin:0"><input type="checkbox" data-ly="' + esc(l.name) + '"' + (l.on ? ' checked' : '') + '>' + esc(l.name) + '</label></td>' +
            '<td class="r">' + (l.len ? f2(l.len * k) + ' ml<br><button class="btn claro mini" data-send="ly|lin|' + esc(l.name) + '">Usar</button>' : '—') + '</td>' +
            '<td class="r">' + (l.area ? f2(l.area * k * k) + ' m²<br><button class="btn claro mini" data-send="ly|area|' + esc(l.name) + '">Usar</button>' : '—') + '</td>' +
            '<td class="r">' + (l.nBlocks ? '<small>' + bl + '</small><br><button class="btn claro mini" data-send="ly|cnt|' + esc(l.name) + '">Usar ' + l.nBlocks + '</button>' : '—') + '</td></tr>';
        }).join('') + '</table><p class="nota">La longitud suma líneas, polilíneas, arcos y círculos de la capa. El área solo cuenta polilíneas cerradas y círculos. Desmarca una capa para ocultarla del dibujo.</p></div>';
    }
    h += '<div class="card"><h3>Mediciones</h3>' + (S.med.length ? '<table class="t"><tr><th></th><th>Nombre</th><th class="r">Medida</th><th></th></tr>' + S.med.map(function (m, i) { var r = measure(m); return '<tr><td><input type="checkbox" data-sel="' + i + '"' + (m.sel ? ' checked' : '') + '></td><td><span style="color:' + m.color + '">■</span> <input class="pl-nm" data-nm="' + i + '" value="' + esc(m.nombre) + '"></td><td class="r">' + r.txt + '</td><td class="r"><button class="btn claro mini" data-send="m|' + i + '">Usar</button> <button class="btn claro mini" data-del="' + i + '">✕</button></td></tr>'; }).join('') + '</table><div class="bar" style="padding:10px 0 0"><button class="btn claro" data-p="sendSel">Usar la suma de las marcadas</button></div>' : '<p class="nota">Aún no hay mediciones.</p>') + '</div>';
    el.innerHTML = h;
  }

  // ---------- enviar al módulo ----------
  function campos(mod) { return mod.f.filter(function (f) { return f[0] !== 'sec' && f[2] !== 'sel' && f[2] !== 'chk'; }); }
  function sendDlg(val, u, etiqueta) {
    if (!(val > 0)) { toast('La medida es cero'); return; }
    var mods = S.api.mods, def = u === 'u' ? 'columna' : u === 'm²' ? 'ceramica' : 'muro';
    var d = document.createElement('div'); d.className = 'pl-dlg';
    function camposHtml(id) {
      var m = mods.filter(function (x) { return x.id === id; })[0], cs = campos(m), pref = u === 'u' ? 'cantidad' : 'largo';
      if (u === 'm²' && id === 'pintura') pref = 'techo';
      return cs.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === pref ? ' selected' : '') + '>' + esc(f[1]) + (f[2] ? ' (' + esc(f[2]) + ')' : '') + '</option>'; }).join('');
    }
    d.innerHTML = '<div class="card"><h3>Usar la medida</h3><p class="nota"><b>' + esc(etiqueta) + ':</b> ' + f2(val) + ' ' + u + '</p>' +
      '<div class="field"><label>Módulo</label><select id="dlMod">' + mods.map(function (m) { return '<option value="' + m.id + '"' + (m.id === def ? ' selected' : '') + '>' + esc(m.t) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Campo que recibe la medida</label><select id="dlCam">' + camposHtml(def) + '</select></div>' +
      '<label class="chk"><input type="checkbox" id="dlSum">Sumar a lo que ya tiene el campo</label>' +
      '<p class="nota" id="dlNota"></p><div class="bar" style="padding:0"><button class="btn claro" data-dl="no">Cancelar</button><button class="btn rosa" data-dl="ok">Enviar</button></div></div>';
    $o.appendChild(d);
    function nota() { var id = d.querySelector('#dlMod').value, c = d.querySelector('#dlCam').value, m = mods.filter(function (x) { return x.id === id; })[0], tieneAncho = campos(m).some(function (f) { return f[0] === 'ancho'; }); d.querySelector('#dlNota').textContent = u === 'm²' && c === 'largo' && tieneAncho ? 'Como es un área, se coloca en Largo y 1 m en Ancho (largo × ancho = área).' : ''; }
    d.querySelector('#dlMod').onchange = function () { d.querySelector('#dlCam').innerHTML = camposHtml(this.value); nota(); };
    d.querySelector('#dlCam').onchange = nota; nota();
    d.onclick = function (e) {
      var b = e.target.closest('[data-dl]'); if (!b) return;
      if (b.dataset.dl === 'ok') {
        var id = d.querySelector('#dlMod').value, c = d.querySelector('#dlCam').value, m = mods.filter(function (x) { return x.id === id; })[0], vals = {};
        vals[c] = Math.round(val * 1000) / 1000;
        if (u === 'm²' && c === 'largo' && campos(m).some(function (f) { return f[0] === 'ancho'; })) vals.ancho = 1;
        var sum = !!d._sum; d.remove(); close(); S.api.prefill(id, vals, sum);
        return;
      }
      d.remove();
    };
    d.querySelector('#dlSum').onchange = function () { d._sum = this.checked; };
  }

  // ---------- archivos ----------
  function loadScript(src) { return new Promise(function (ok, ko) { if (root.pdfjsLib) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error('No se pudo cargar el lector de PDF')); }; document.head.appendChild(s); }); }
  function renderPdfPage() {
    return S.pdf.getPage(S.page).then(function (pg) {
      var v1 = pg.getViewport({ scale: 1 }); S.rs = Math.min(4, 3000 / Math.max(v1.width, v1.height));
      var vp = pg.getViewport({ scale: S.rs }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { S.img = c; fit(); panel(); });
    });
  }
  function openFile(file) {
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    S.name = file.name; S.med = []; S.pts = []; S.img = null; S.dxf = null; S.pdf = null; S.mpu = 0; S.unitTxt = '';
    if (ext === 'dxf') {
      var fr = new FileReader(); fr.onload = function () {
        try { S.dxf = P.parseDXF(String(fr.result)); } catch (e) { toast('No se pudo leer el DXF'); return; }
        if (!isFinite(S.dxf.bbox[0])) { toast('El DXF no tiene geometría en el espacio modelo'); return; }
        S.kind = 'dxf'; var u = UNITS[S.dxf.units]; if (u) { S.mpu = u[1]; S.unitTxt = 'El archivo indica unidades en ' + u[0] + '.'; } else S.mpu = 0.001;
        S.tool = 'pan'; fit(); panel(); hint();
      }; fr.readAsText(file); return;
    }
    if (ext === 'pdf') {
      S.kind = 'pdf'; toast('Abriendo PDF…');
      loadScript('lib/pdf.min.js').then(function () { root.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return file.arrayBuffer(); })
        .then(function (buf) { return root.pdfjsLib.getDocument({ data: buf }).promise; })
        .then(function (pdf) { S.pdf = pdf; S.pages = pdf.numPages; S.page = 1; S.tool = 'cal'; hint(); return renderPdfPage(); })
        .catch(function (e) { toast(e.message || 'No se pudo abrir el PDF'); });
      return;
    }
    var im = new Image(); im.onload = function () { S.kind = 'img'; S.img = im; S.tool = 'cal'; fit(); panel(); hint(); }; im.onerror = function () { toast('Formato no compatible'); }; im.src = URL.createObjectURL(file);
  }

  // ---------- interacción ----------
  function finish() {
    if (S.tool === 'lin' && S.pts.length > 1 || S.tool === 'area' && S.pts.length > 2 || S.tool === 'cnt' && S.pts.length) {
      var nom = { lin: 'Longitud', area: 'Área', cnt: 'Conteo' }[S.tool] + ' ' + S.seq;
      S.med.push({ tipo: S.tool, pts: S.pts.slice(), nombre: nom, color: COLORS[(S.seq - 1) % COLORS.length] }); S.seq++;
    }
    S.pts = []; draw(); panel();
  }
  function tap(x, y) {
    if (!S.kind || S.tool === 'pan') return;
    var w = snapPt(toW(x, y));
    if ((S.tool === 'lin' || S.tool === 'area') && !S.mpu) { toast('Primero calibra la escala'); return; }
    S.pts.push(w); draw();
    if (S.tool === 'cal' && S.pts.length === 2) {
      var dw = dist(S.pts[0], S.pts[1]), r = root.prompt ? root.prompt('Medida real de esa cota, en metros:', '') : null, v = parseFloat(String(r || '').replace(',', '.'));
      if (v > 0 && dw > 0) { S.mpu = v / dw; toast('Escala calibrada'); S.tool = 'lin'; hint(); }
      S.pts = []; draw(); panel();
    }
  }
  function bind() {
    var ptrs = {}, start = null, pinch = 0;
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = [e.offsetX, e.offsetY]; var ks = Object.keys(ptrs); if (ks.length === 2) { pinch = dist(ptrs[ks[0]], ptrs[ks[1]]); start = null; } else start = { x: e.offsetX, y: e.offsetY, ox: S.ox, oy: S.oy, moved: false }; });
    cv.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = [e.offsetX, e.offsetY]; var ks = Object.keys(ptrs);
      if (ks.length === 2 && pinch) { var d = dist(ptrs[ks[0]], ptrs[ks[1]]), cxm = (ptrs[ks[0]][0] + ptrs[ks[1]][0]) / 2, cym = (ptrs[ks[0]][1] + ptrs[ks[1]][1]) / 2; zoomAt(cxm, cym, d / pinch); pinch = d; return; }
      if (!start) return; var dx = e.offsetX - start.x, dy = e.offsetY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) start.moved = true;
      if (start.moved) { S.ox = start.ox - dx / S.z; S.oy = start.oy - dy / S.z; draw(); }
    });
    function up(e) { var was = start; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = 0; if (was && !was.moved && Object.keys(ptrs).length === 0) tap(e.offsetX, e.offsetY); start = null; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; start = null; pinch = 0; });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });
    cv.addEventListener('dblclick', function () { if (S.tool !== 'cal') finish(); });
    $o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tool],[data-p],[data-send],[data-del]'); if (!b) return;
      if (b.dataset.tool) { S.tool = b.dataset.tool; S.pts = []; draw(); hint(); return; }
      if (b.dataset.del !== undefined) { S.med.splice(+b.dataset.del, 1); draw(); panel(); return; }
      if (b.dataset.send) {
        var a = b.dataset.send.split('|');
        if (a[0] === 'm') { var m = S.med[+a[1]], r = measure(m); sendDlg(r.v, r.u === 'ml' ? 'm' : r.u, m.nombre); }
        else { var ly = S.dxf.layers[a.slice(2).join('|')], k = S.mpu; if (a[1] === 'lin') sendDlg(ly.len * k, 'm', 'Capa ' + ly.name + ' (longitud)'); else if (a[1] === 'area') sendDlg(ly.area * k * k, 'm²', 'Capa ' + ly.name + ' (área)'); else sendDlg(ly.nBlocks, 'u', 'Capa ' + ly.name + ' (bloques)'); }
        return;
      }
      var p = b.dataset.p;
      if (p === 'close') close();
      else if (p === 'fin') finish();
      else if (p === 'undo') { S.pts.pop(); draw(); }
      else if (p === 'zin') zoomAt(W / 2, H / 2, 1.3);
      else if (p === 'zout') zoomAt(W / 2, H / 2, 1 / 1.3);
      else if (p === 'fit') fit();
      else if (p === 'sendSel') {
        var sel = S.med.filter(function (m) { return m.sel; }); if (!sel.length) { toast('Marca las mediciones a sumar'); return; }
        var t0 = sel[0].tipo; if (sel.some(function (m) { return m.tipo !== t0; })) { toast('Marca mediciones del mismo tipo'); return; }
        var tot = sel.reduce(function (s, m) { return s + measure(m).v; }, 0), uu = measure(sel[0]).u; sendDlg(tot, uu === 'ml' ? 'm' : uu, 'Suma de ' + sel.length + ' mediciones');
      }
    });
    $o.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'plFile' && t.files[0]) openFile(t.files[0]);
      else if (t.id === 'plUni') { S.mpu = +t.value; draw(); panel(); }
      else if (t.id === 'plPage') { S.page = +t.value; S.med = []; renderPdfPage(); }
      else if (t.id === 'plEsc') { var n = parseFloat(t.value); if (n > 0) { S.mpu = (0.0254 / 72) * n / S.rs; toast('Escala 1:' + n + ' aplicada'); panel(); } }
      else if (t.dataset.ly !== undefined) { S.dxf.layers[t.dataset.ly].on = t.checked; draw(); }
      else if (t.dataset.sel !== undefined) S.med[+t.dataset.sel].sel = t.checked;
      else if (t.dataset.nm !== undefined) S.med[+t.dataset.nm].nombre = t.value;
    });
  }
  function zoomAt(x, y, f) { var w = toW(x, y); S.z = Math.max(1e-6, Math.min(1e6, S.z * f)); S.ox = w[0] - x / S.z; S.oy = w[1] - y / S.z; draw(); }
  function onKey(e) { if (!$o) return; if (e.key === 'Enter') finish(); else if (e.key === 'Escape') { S.pts = []; draw(); } else if (e.key === 'Backspace' && S.pts.length && e.target.tagName !== 'INPUT') { S.pts.pop(); draw(); } }

  function close() { if (!$o) return; $o.remove(); $o = null; document.body.style.overflow = ''; root.removeEventListener('resize', resize); root.removeEventListener('keydown', onKey); }
  P.open = function (api) {
    S.api = api; if ($o) return;
    $o = document.createElement('div'); $o.className = 'pl-wrap'; $o.innerHTML = html(); document.body.appendChild($o); document.body.style.overflow = 'hidden';
    cv = document.getElementById('plCv'); cx = cv.getContext('2d'); bind(); resize(); panel(); hint();
    root.addEventListener('resize', resize); root.addEventListener('keydown', onKey);
    if (S.kind) fit();
  };
  P._state = S;
  root.Planos = P;
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
