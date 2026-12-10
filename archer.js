/* archer.js - Minecraft archer skills section for DuskAngeI site
   Needs three.js loaded first and a <section id="archer"> + <ul id="skills-list"> in index.html.
   If anything fails (no WebGL etc.) the normal skills list stays visible. */
(function () {
  var st = document.getElementById('archer');
  var list = document.getElementById('skills-list');
  if (!st || !list || typeof THREE === 'undefined') return;

  var names = [].map.call(list.querySelectorAll('li'), function (li) { return li.textContent.trim(); })
    .filter(function (t) { return t; });
  if (!names.length) return;

  var NS = 'http://www.w3.org/2000/svg';
  var S = 7, K = 1.3;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  st.classList.remove('hidden');
  list.style.display = 'none';
  var W = st.clientWidth || 680, H = st.clientHeight || 540;

  var gl = document.createElement('canvas');
  gl.className = 'archer-canvas';
  gl.setAttribute('aria-hidden', 'true');
  st.appendChild(gl);

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: false });
  } catch (err) {
    gl.remove();
    st.classList.add('hidden');
    list.style.display = '';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);

  var cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000);
  cam.position.z = 500;
  var scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  var dl = new THREE.DirectionalLight(0xffffff, 0.2);
  dl.position.set(-100, 200, 300);
  scene.add(dl);

  var ov = document.createElementNS(NS, 'svg');
  ov.setAttribute('class', 'archer-overlay');
  ov.setAttribute('aria-hidden', 'true');
  ov.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  st.appendChild(ov);

  /* ---------- target block cards (built from your skills list) ---------- */
  var TG = '<svg viewBox="0 0 16 16" width="100%" height="100%" shape-rendering="crispEdges" style="display:block" aria-hidden="true"><rect width="16" height="16" fill="#b59b73"/><rect x="1" y="1" width="14" height="14" fill="#f2efe8"/><rect x="3" y="3" width="10" height="10" fill="#d33a2c"/><rect x="5" y="5" width="6" height="6" fill="#f2efe8"/><rect x="6" y="6" width="4" height="4" fill="#d33a2c"/></svg>';
  var ul = document.createElement('ul');
  ul.className = 'archer-list';
  st.appendChild(ul);
  var cards = [];
  names.forEach(function (name, n) {
    var li = document.createElement('li');
    li.className = 'sk';
    var ang = -Math.PI / 2 + n * 2 * Math.PI / names.length;
    li.style.left = (50 + 36 * Math.cos(ang)).toFixed(1) + '%';
    li.style.top = (50 + 36 * Math.sin(ang)).toFixed(1) + '%';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sk-card';
    b.innerHTML = '<span class="sk-inner"><span class="sk-front">' + TG + '</span><span class="sk-back"></span></span><span class="sk-label">Skill ' + (n + 1) + '</span>';
    b.querySelector('.sk-back').textContent = name;
    li.appendChild(b);
    ul.appendChild(li);
    cards.push({ li: li, btn: b });
  });

  /* ---------- your Minecraft skin, stored as plain pixel text ---------- */
  var ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',PAL=['#000000', '#0d0d0d', '#0a0a0a', '#050505', '#1a1a1a', '#030303', '#141414', '#080808', '#171717', '#121212', '#0f0f0f', '#190902', '#f4ddd3', '#f1d3c7', '#ecc3b3', '#f3dacf', '#f2d6cb', '#270e03', '#eecabb', '#edc6b7', '#f5e0d8', '#1e0b02', '#f4618a', '#f57499', '#f67a9d', '#290f04', '#240d03', '#f787a7', '#1f0b03', '#220c03', '#431805', '#351304', '#2c1004', '#f2d4c7', '#311104', '#efcebf', '#efeeee', '#23002e', '#ecc8b8', '#3e0052', '#ebc7c4', '#e7e7e7', '#f4ded4', '#e979b0', '#eac6b5', '#edc8b7', '#ebc0af', '#f0d0c3', '#efcdbf', '#e9c5b6', '#ecbca9', '#160802', '#2d1004', '#321205'],ROWS=[
  '........AAAAAAAAAAAAAAAA................AAAAAAAA................',
  '........AAAAAAAAAAAAAAAA................AAABCDAA................',
  '........AAAAAAAAAAAAAAAA................AEFGHFBA................',
  '........AAAAAAAAAAAAAAAA................AIEECCJA................',
  '........AAAAAAAAAAAAAAAA................AAEEKBAA................',
  '........AAAAAAAAAAAAAAAA................AAAAAAAA................',
  '........AAAAAAAALMNOPQOL........................LR..............',
  '........AAAAAAAALOSTOUNL........................LV..............',
  'AAAAAAAAAAALLAAAAAAAAAAAAAAAAAAAAAAAAA............AAAAAAAAAAAAAA',
  'AAAAAAAAAWXLLYWAAAAAAAAAAAAAAAAAAACKAA.....Za.....AAJIEAAACJDKAA',
  'AAAAAAAAAbLLLLYAAAAAAAAAAAAAAAAAADDKBA....cddL....AHEEFAADDCDDCA',
  'AAAAAAAALefghggLAAAAAAAAAAAAAAAAAKAFEA...ai.VgLa..ADKKBAAKEEGEBA',
  'AAAAAAAALAAAjLLLAAAAAAAAAAAAAAAAACGACA..Lfa....V..AGHFEAADHFGKDA',
  'AAAAAAAALVklmlkLAAAAAAAAAAAAAAAAAIFFKA..Rg.l.l....ABFDBAACDGBKBA',
  'AAAAAAAALmknonpLAAAAAAAAAAAAAAAAAAABAA...i.n.n.R..AAAJAAAACDIGAA',
  'AAAAAAAALqrsmtrLAAAAAAAJAAAAAAAAAAAAAA..Lg........AAAAAAAAAAAAAA',
  '....AAAAAAAA........AAAAAAAAAAAAAAAA........QuBvMw..............',
  '....AAAAAAAA........ALLLLLLAAAAAAAAA........OuAUUQ..............',
  '....AAAAAAAA........LLTSTOLLAAAAAAAA........vTATUU..............',
  '....AAAAAAAA........LSOQwuSLAAAAAAAA........MuANMS..............',
  'AAAAAAAAAAAAAAAAxxxxLLLAAAOyxxxxAAAAAAAAOuQSvvAyUUuAuO..........',
  'DFCJAAAAACAAAAKIxxxxALLxxAAAxxxxAAJICDAAPQTOSAAvwUTAAu..........',
  'HIKJKHHAAFFAAJDBxxxxALLAAAAAxxxxAIHHJDCAONOSwAAwSUuAAx..........',
  'GKAFHBAAAGEAAIEBAAAALLLIKJAAAAAAIEKACEGJAAAAAAAAAAAAAA..........',
  'HKJIFJKAAJAAAHBAAAAALLCCBKCIAAAAJDAIEIEKKGFHBHAAIJAAAK..........',
  'KIKBHAAAAAAAAGIEAAAALLLDDFBGAAAAJIEEAAFKHBKHCGAAEIAAJI..........',
  'GEJDADAAAHIAAKIKAAAAALLCJDCHAAAAJFGFGFGGEHEFGEAJFKAAKK..........',
  'CHDDKKBAAGHAAJGIAAAALLEHAJGAAAAAECEJAKHEEBKCAKABAAAAGE..........',
  'EDBGJIAAAIJAAAIEAAAALLGJGEDJAAAACHHIDIBBKGBCBAAAKHAAAE..........',
  'JBKFJAAAAKKAAAAIAAAALEBKJGHAAAAAAIBHEFAAAAAFAAAAAAAAAA..........',
  'AAAAAAAAAAAAAAHAAAAALLBJDKAAAAAAAADBBGAAPQNTMvOTwQPOON..........',
  'AAAAAAAAAAAAAAAAAAAAALAAAAAAAAAAAAAAAAAAwNvNTQwuPvwPUU..........',
  '................................................................',
  '....................J...........................................',
  '................................................................',
  '................................................................',
  '.....L..............LL..........................................',
  '.....AA......BH.....................J...........................',
  '....................LZz..AA........C..B.........................',
  '....................VRL..AA.......C..I...EA..F......G...........',
  '....................zL..IAr.....................................',
  '....................i0R.EWKG..........G.H..FFH.......J..........',
  '....................LVgAE..........CE...........................',
  '....................1dLAH..........BF...........................',
  '.....IA.............LRcG........................................',
  '....................L0....HJ....EC....BGKJFHJBC....KHH..........',
  '....................LL....HI............AAAAAAA....AAA..........',
  '.....AA......AA......R..........................................',
  '....................AAAAAAAA........AuQMNv......................',
  '....................AAAAAAAA........AuONOU......................',
  '....................AAAAAAAA........ATvvSU......................',
  '....................AAAAAAAA........AuMSuN......................',
  '................AAAAAAAAAAAAAAAAuUUyAvvSQuOOuA..................',
  '.....AA......HE.AACAAAAKKFIFEBAATUwvAASOTQPuAA..................',
  '................AFFAAHHBDAFKCKBAuUSwAAwSONOxAA..................',
  '................AEGAAAHBIKGIEAJAAAAAAAAAAAAAAA.......J......D...',
  '................AAJAAHBKEKIJHJIAAJIAAHBHFGKKAA........J.........',
  '................AAAAAAGAEEFJDIEAAIEAAGCHKBHIJA.......HEI..BC....',
  '................AIHAAAJIJFGDDBCAAKFJAEGFEHEKKA..................',
  '................AHGAACHKCHGHBBKAAAABAKACKBEEGA..................',
  '.....JC.........AJIAAAKCFJBCGEAAAHKAAABGGGKEAA..................',
  '................AKKAFAAJGBDFIAAAAAAAAADFAAAAAA......ABFHCGFJHB..',
  '................AAAAAAAAAAAAAAAAPQwTOUOwUvSMQw......AAAAAAAAAA..',
  '.....AA......AA.AAAAAAAAAAAAAAAFwvPuvSvUQvMQvP..................'
  ];
  var cv=document.createElement('canvas');cv.width=64;cv.height=64;var cx=cv.getContext('2d');
  for(var yy=0;yy<64;yy++){var rw=ROWS[yy]||'';for(var xx=0;xx<64;xx++){var ch=rw.charAt(xx),ix=ALPHA.indexOf(ch);if(ch==='.'||ch===''||ix<0||ix>=PAL.length)continue;cx.fillStyle=PAL[ix];cx.fillRect(xx,yy,1,1);}}
  var skinTex=new THREE.CanvasTexture(cv);skinTex.magFilter=THREE.NearestFilter;skinTex.minFilter=THREE.NearestFilter;skinTex.needsUpdate=true;

  var skinTex = new THREE.CanvasTexture(cv);
  skinTex.magFilter = THREE.NearestFilter;
  skinTex.minFilter = THREE.NearestFilter;
  skinTex.needsUpdate = true;

  var mat = new THREE.MeshLambertMaterial({ map: skinTex, alphaTest: 0.5 });
  function box(w, d, u, v, r0, rn, inf, pivot) {
    var g = new THREE.BoxGeometry((w + inf) * S, (rn + inf) * S, (d + inf) * S), uv = g.attributes.uv, sy = v + d + r0;
    function f(i, x, y, ww, hh) { var a = i * 4, u0 = x / 64, u1 = (x + ww) / 64, v0 = 1 - y / 64, v1 = 1 - (y + hh) / 64; uv.setXY(a, u0, v0); uv.setXY(a + 1, u1, v0); uv.setXY(a + 2, u0, v1); uv.setXY(a + 3, u1, v1); }
    f(0, u + d + w, sy, d, rn); f(1, u, sy, d, rn); f(2, u + d, v, w, d); f(3, u + d + w, v, w, d); f(4, u + d, sy, w, rn); f(5, u + d + w + d, sy, w, rn);
    g.translate(0, pivot === 'top' ? -rn * S / 2 : rn * S / 2, 0);
    return new THREE.Mesh(g, mat);
  }
  function part(w, d, u, v, ou, ov2, r0, rn, inf, pivot) {
    var g = new THREE.Group(); g.add(box(w, d, u, v, r0, rn, 0, pivot)); g.add(box(w, d, ou, ov2, r0, rn, inf, pivot)); return g;
  }
  var root = new THREE.Group(); root.scale.set(K, K, K); scene.add(root);
  var legs = new THREE.Group(); legs.position.y = -28; root.add(legs);
  var lr = part(4, 4, 0, 16, 0, 32, 0, 12, 0.5, 'top'); lr.position.x = -2 * S; legs.add(lr);
  var ll = part(4, 4, 16, 48, 0, 48, 0, 12, 0.5, 'top'); ll.position.x = 2 * S; legs.add(ll);
  var torso = new THREE.Group(); torso.position.y = -28; root.add(torso);
  torso.add(part(8, 4, 16, 16, 16, 32, 0, 12, 0.5, 'bottom'));
  var head = new THREE.Group(); head.position.y = 84; torso.add(head);
  head.add(part(8, 8, 0, 0, 32, 0, 0, 8, 1, 'bottom'));
  function arm(u, v, ou, ov2) {
    var sh = new THREE.Group(); sh.add(part(3, 4, u, v, ou, ov2, 0, 6, 0.5, 'top'));
    var el = new THREE.Group(); el.position.y = -6 * S; sh.add(el);
    el.add(part(3, 4, u, v, ou, ov2, 6, 6, 0.5, 'top'));
    sh.position.set(0, 56, 30); root.add(sh); return { sh: sh, el: el };
  }
  var armR = arm(40, 16, 40, 32), armL = arm(32, 48, 48, 48);

  /* ---------- bow and arrow (pixel art, drawn in SVG) ---------- */
  function mk(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); ov.appendChild(e); return e; }
  function px(g, x, y, w, h, c) { var e = document.createElementNS(NS, 'rect'); e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', w); e.setAttribute('height', h); e.setAttribute('fill', c); g.appendChild(e); }
  var bowG = mk('g', { 'shape-rendering': 'crispEdges' });
  var str = mk('polyline', { fill: 'none', stroke: '#dcdcdc', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  var BP = 5;
  for (var by = -9; by <= 9; by++) {
    var xo = Math.round(3 * (1 - (by * by) / 81));
    px(bowG, (xo - 4) * BP, (by - 0.5) * BP, BP, BP, '#a56f35');
    px(bowG, (xo - 3) * BP, (by - 0.5) * BP, BP, BP, '#5a3a1a');
    if (Math.abs(by) === 9) px(bowG, (xo - 5) * BP, (by - 0.5) * BP, BP, BP, '#3f2a14');
  }
  px(bowG, -7.5, -7.5, 15, 15, '#6b4423'); px(bowG, -7.5, -2.5, 15, 5, '#8a5a2e');
  var AP = 3, arw = mk('g', { 'shape-rendering': 'crispEdges' });
  function ap(x, y, w, h, c) { px(arw, x * AP, (y - 0.5) * AP, w * AP, h * AP, c); }
  ap(3, 0, 24, 1, '#8b6b3e');
  ap(0, -3, 2, 1, '#f0f0f0'); ap(0, -2, 3, 1, '#c9c9c9'); ap(1, -1, 3, 1, '#f0f0f0');
  ap(0, 3, 2, 1, '#f0f0f0'); ap(0, 2, 3, 1, '#c9c9c9'); ap(1, 1, 3, 1, '#f0f0f0');
  ap(26, -2, 2, 5, '#9a9a9a'); ap(26, -2, 2, 1, '#6a6a6a'); ap(26, 2, 2, 1, '#6a6a6a'); ap(28, -1, 2, 3, '#a8a8a8'); ap(30, 0, 2, 1, '#b8b8b8');
  var arw2 = arw.cloneNode(true); arw2.style.display = 'none'; ov.appendChild(arw2);
  arw.style.display = 'none';

  /* ---------- pose maths (two-bone arms) ---------- */
  var L1 = 42, L2 = 42;
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function ik(S0, T) {
    var dx = T[0] - S0[0], dy = T[1] - S0[1], d = Math.hypot(dx, dy); d = Math.max(12, Math.min(L1 + L2 - 0.5, d));
    var a = Math.atan2(dy, dx), al = Math.acos(Math.min(1, d / (2 * L1)));
    var e1 = [S0[0] + L1 * Math.cos(a + al), S0[1] + L1 * Math.sin(a + al)], e2 = [S0[0] + L1 * Math.cos(a - al), S0[1] + L1 * Math.sin(a - al)];
    return { E: (e1[1] <= e2[1] ? e1 : e2), H: [S0[0] + d * Math.cos(a), S0[1] + d * Math.sin(a)] };
  }
  function setArm(A, S0, res, z) {
    var d1 = [res.E[0] - S0[0], res.E[1] - S0[1]], d2 = [res.H[0] - res.E[0], res.H[1] - res.E[1]];
    var a1 = Math.atan2(d1[0], -d1[1]), a2 = Math.atan2(d2[0], -d2[1]);
    A.sh.position.set(S0[0], S0[1], z); A.sh.rotation.z = a1; A.el.rotation.z = a2 - a1;
  }
  var P = { r: 0, yaw: 0, hy: 0, pit: 0, p: 0 }, shot = null, fl = null, aim = { x: 1, y: 0 }, side = 1;
  function setPose() {
    var cy = Math.cos(P.yaw);
    torso.rotation.y = P.yaw; head.rotation.y = P.hy - P.yaw; head.rotation.x = P.pit; legs.rotation.y = P.yaw * 0.5;
    var s = side, Sb = [s * 38.5 * cy, 56], Sd = [-s * 38.5 * cy, 56], C = [0, 32];
    var hb = [Sb[0], Sb[1] - 83], hd = [Sd[0], Sd[1] - 83];
    var u = [aim.x, aim.y];
    var ui = [s, 0], uc = [ui[0] + (u[0] - ui[0]) * P.r, ui[1] + (u[1] - ui[1]) * P.r], ul = Math.hypot(uc[0], uc[1]) || 1; uc = [uc[0] / ul, uc[1] / ul];
    var Bh = lerp(hb, C, P.r), Qh = [Bh[0] - uc[0] * 15, Bh[1] - uc[1] * 15], Nh = lerp(hd, Qh, P.r);
    var Bf = lerp(Bh, [Sb[0] + u[0] * 70, Sb[1] + u[1] * 70], P.p), Nf = lerp(Nh, [Sb[0] - u[0] * 10, Sb[1] - u[1] * 10], P.p);
    var rb = ik(Sb, Bf), rd = ik(Sd, Nf);
    var armB = s > 0 ? armL : armR, armD = s > 0 ? armR : armL;
    setArm(armB, Sb, rb, 30); setArm(armD, Sd, rd, 30);
    var Bc = rb.H, Np = rd.H, Qc = [Bc[0] - uc[0] * 15, Bc[1] - uc[1] * 15], sp = lerp(Qc, Np, ease(P.r));
    var n = [-uc[1], uc[0]], sx = function (p) { return (p[0] * K + W / 2).toFixed(1) + ',' + (H / 2 - p[1] * K).toFixed(1); };
    var A1 = [Qc[0] - n[0] * 45, Qc[1] - n[1] * 45], B1 = [Qc[0] + n[0] * 45, Qc[1] + n[1] * 45];
    str.setAttribute('points', sx(A1) + ' ' + sx(sp) + ' ' + sx(B1));
    var ang = Math.atan2(-uc[1], uc[0]) * 180 / Math.PI;
    bowG.setAttribute('transform', 'translate(' + (Bc[0] * K + W / 2).toFixed(1) + ',' + (H / 2 - Bc[1] * K).toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + K + ')');
    if (shot && !shot.rel && P.r > 0.6) {
      arw.style.display = '';
      arw.setAttribute('transform', 'translate(' + (sp[0] * K + W / 2).toFixed(1) + ',' + (H / 2 - sp[1] * K).toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + K + ')');
      shot.tail = sp.slice(); shot.u = uc.slice(); shot.ang = ang;
    } else arw.style.display = 'none';
  }

  /* ---------- shooting ---------- */
  function fire(c) {
    if (c.li.classList.contains('rev') || (shot && shot.c === c)) return;
    if (reduce) { c.li.classList.add('rev'); return; }
    if (shot) cancelShot();
    var cr = c.btn.getBoundingClientRect(), sr = st.getBoundingClientRect();
    var T = [(cr.left + cr.width / 2 - sr.left - W / 2) / K, (H / 2 - (cr.top + cr.height / 2 - sr.top)) / K];
    side = T[0] < -30 ? -1 : 1;
    var C = [0, 32], dx = T[0] - C[0], dy = T[1] - C[1], d = Math.hypot(dx, dy); aim = { x: dx / d, y: dy / d };
    shot = { c: c, T: T, half: cr.width / 2 / K, t0: performance.now(), rel: false,
      yaw: Math.max(-1, Math.min(1, T[0] * K / 230)) * 0.55,
      pit: -Math.max(-1, Math.min(1, (T[1] - 60) / 110)) * 0.55 };
  }
  function unflip(c) {
    if (shot && shot.c === c) shot = null;
    if (fl && fl.c === c) { fl = null; arw2.style.display = 'none'; }
    c.li.classList.remove('rev');
  }

  var last = performance.now(), vis = true;
  function frame(now) {
    var dt = Math.min(50, now - last); last = now;
    if (!vis || document.hidden) { requestAnimationFrame(frame); return; }
    var yT = 0, pT = 0, rT = 0, hT = 0, pp = 0;
    if (shot) {
      var t = now - shot.t0;
      if (t < 700) { rT = 1; yT = shot.yaw; hT = shot.yaw * 1.35; pT = shot.pit; }
      if (t >= 560 && !shot.rel) { shot.rel = true; if (shot.tail) fl = { t0: now, tail: shot.tail.slice(), u: shot.u.slice(), ang: shot.ang, T: shot.T, half: shot.half, c: shot.c }; }
      if (t >= 200 && t < 480) pp = ease((t - 200) / 280); else if (t >= 480 && t < 560) pp = 1;
      if (t > 1500) shot = null;
    }
    var k = 1 - Math.exp(-dt / 90);
    P.r += (rT - P.r) * k; P.yaw += (yT - P.yaw) * k; P.hy += (hT - P.hy) * k; P.pit += (pT - P.pit) * k; P.p = pp;
    if (fl) {
      var q = (now - fl.t0) / 260, u = fl.u, L = 96;
      var endTail = [fl.T[0] - u[0] * (fl.half + L), fl.T[1] - u[1] * (fl.half + L)];
      var qq = Math.min(1, q), pos = lerp(fl.tail, endTail, qq * qq);
      arw2.style.display = '';
      arw2.setAttribute('transform', 'translate(' + (pos[0] * K + W / 2).toFixed(1) + ',' + (H / 2 - pos[1] * K).toFixed(1) + ') rotate(' + fl.ang.toFixed(1) + ') scale(' + K + ')');
      if (q >= 1 && !fl.hit) { fl.hit = true; fl.c.li.classList.add('rev'); }
      if (q >= 1.5) { arw2.style.display = 'none'; fl = null; }
      else if (q >= 1) arw2.style.opacity = String(Math.max(0, 1 - (q - 1) / 0.5));
      else arw2.style.opacity = '1';
    }
    setPose();
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }

  cards.forEach(function (c) {
    var lt = 'mouse';
    c.btn.addEventListener('pointerdown', function (e) { lt = e.pointerType; });
    c.btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') fire(c); });
    c.btn.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') unflip(c); });
    c.btn.addEventListener('click', function (e) {
      if (e.detail === 0 || lt !== 'mouse') {
        if (c.li.classList.contains('rev') || (shot && shot.c === c)) unflip(c); else fire(c);
      }
    });
  });

  function resize() {
    var w = st.clientWidth;
    if (!w || w === W) return;
    W = w; renderer.setSize(W, H, false);
    cam.left = -W / 2; cam.right = W / 2; cam.updateProjectionMatrix();
    ov.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  }
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(st);
  requestAnimationFrame(frame);
})();
