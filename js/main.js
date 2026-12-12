(function () {
  var d = document, WA = '5562994791021';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: a linha fina do Rafael ----------
     Os ornamentos do flash dele (lírio, cobra, rosa, onça) são "tatuados" em ouro nos cantos:
     cada traço avança pela própria linha do desenho (mapa de tempo geodésico gravado na textura),
     com a ponta da agulha brilhando. A peça troca a cada 5 s dentro do quadro, e a moldura de
     linha fina se redesenha do ✦ de cima até o ✦ de baixo. Peça completa em ~0,9 s. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "ornamental", "alt": "Floral ornamental com traços maori na coxa e no quadril", "ref": ["Floral com maori", "Fineline"], "pele": ["Coxa e quadril", "Ornamental e delicado"]}, {"n": "tigre", "alt": "Tigre em realismo preto e cinza com penas no antebraço", "ref": ["Tigre com penas", "Realismo"], "pele": ["Antebraço", "Arte autoral"]}, {"n": "iemanja", "alt": "Iemanjá em fine line na panturrilha", "ref": ["Iemanjá", "Fineline"], "pele": ["Panturrilha", "Odoyá"]}, {"n": "pescoco", "alt": "Olho ornamental em blackwork no pescoço e no peito", "ref": ["Olho ornamental", "Bold"], "pele": ["Pescoço e peito", "Decalque e freehand"]}, {"n": "rosa", "alt": "Rosa com folhas em traço forte no antebraço", "ref": ["Rosa", "Bold"], "pele": ["Antebraço", "Delicadeza e força"]}, {"n": "fenix", "alt": "Fênix com flores tatuada nas costas inteiras", "ref": ["Fênix com flores", "Fineline"], "pele": ["Costas inteiras", "Renascer"]}, {"n": "rosacobra", "alt": "Rosa e cobra em preto e cinza no ombro", "ref": ["Rosa e cobra", "Realismo"], "pele": ["Ombro e braço", "Entre espinhos e botes"]}, {"n": "borboleta", "alt": "Borboleta com flores em preto e cinza no braço", "ref": ["Borboleta e flores", "Preto e cinza"], "pele": ["Braço", "Ciclos e recomeços"]}];
  var CICLO = 5000;
  var topoEl = d.querySelector('.topo');
  function navh() { if (topoEl) d.documentElement.style.setProperty('--navh', topoEl.offsetHeight + 'px'); }
  navh(); addEventListener('resize', navh);
  var A = d.getElementById('qA'), B = d.getElementById('qB'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  var LN = [].slice.call(hero.querySelectorAll('.rk-moldura .ln')), ES = [].slice.call(hero.querySelectorAll('.rk-moldura .estrela'));
  OBRAS_H.forEach(function (o, i) { if (i) { var im = new Image(); im.src = 'img/h/' + o.n + '.webp'; o.im = im; } });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  var EZ = 'cubic-bezier(.16,.84,.32,1)';
  function moldura(atraso) {
    var q = function (sel) { return hero.querySelector('.rk-moldura .' + sel); };
    var X = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], Y = [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }];
    ES.forEach(function (e) { e.animate([{ transform: 'scale(.2) rotate(-45deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(0)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: atraso + (e.classList.contains('e-b') ? 760 : 0), easing: EZ, fill: 'both' }); });
    q('t-e').animate(X, { duration: 260, delay: atraso + 60, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
    q('t-d').animate(X, { duration: 260, delay: atraso + 60, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
    q('l-e').animate(Y, { duration: 340, delay: atraso + 300, easing: 'linear', fill: 'both' });
    q('l-d').animate(Y, { duration: 340, delay: atraso + 300, easing: 'linear', fill: 'both' });
    q('b-e').animate(X, { duration: 240, delay: atraso + 630, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' });
    q('b-d').animate(X, { duration: 240, delay: atraso + 630, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' });
  }
  function apaga() { LN.concat(ES).forEach(function (l) { l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'linear', fill: 'forwards' }); }); }
  var frente = A;
  function trocar(i) {
    var o = OBRAS_H[i], nova = frente === A ? B : A, velha = frente;
    nova.src = o.im.src; nova.alt = o.alt; nova.removeAttribute('aria-hidden'); velha.setAttribute('aria-hidden', 'true'); velha.alt = '';
    nova.style.zIndex = 2; velha.style.zIndex = 1;
    apaga();
    setTimeout(function () { LN.concat(ES).forEach(function (l) { l.getAnimations().forEach(function (a) { a.cancel(); }); }); moldura(0); }, 190);
    nova.animate([{ opacity: 0, transform: 'scale(1.04)', filter: 'brightness(.55)' }, { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 760, delay: 120, easing: EZ, fill: 'both' });
    ficha(fR, o.ref); ficha(fP, o.pele);
    frente = nova;
  }

  /* ornamentos fine line: WebGL, 1 quad por canvas. R = tempo do traço, G = tinta. */
  var VS = 'attribute vec2 p;varying vec2 v;uniform float m;void main(){v=vec2(mix(p.x*.5+.5,.5-p.x*.5,m),.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float u;uniform float o;void main(){vec3 s=texture2D(t,v).rgb;float d=u-s.r;float a=s.g*clamp(d/.03,0.,1.);float g=s.g*exp(-d*d/.00012)*step(0.,d);vec3 c=mix(vec3(.886,.725,.408),vec3(1.,.96,.84),clamp(g*1.4,0.,1.));float k=clamp(a+g*.8,0.,1.)*o;gl_FragColor=vec4(c*k,k);}';
  function orn(cv, dur, atraso, espelho) {
    if (!cv || !cv.offsetWidth) return;
    var gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
    var nome = cv.getAttribute('data-orn');
    if (!gl) { cv.style.background = 'url(img/orn/' + nome + '-o.webp) center/contain no-repeat'; return; }
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var uu = gl.getUniformLocation(pr, 'u'), uo = gl.getUniformLocation(pr, 'o');
    gl.uniform1f(gl.getUniformLocation(pr, 'm'), espelho ? 1 : 0);
    var u = 0, pronto = false;
    function tam() { var r = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cv.offsetWidth * r); cv.height = Math.round(cv.offsetHeight * r); gl.viewport(0, 0, cv.width, cv.height); }
    function pinta() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uu, u); gl.uniform1f(uo, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    var img = new Image();
    img.onload = function () {
      var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      tam(); pronto = true;
      if (reduz) { u = 1.1; pinta(); return; }
      var t0 = performance.now() + atraso;
      (function q(agora) {
        var k = Math.max(0, Math.min(1, (agora - t0) / dur));
        u = (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) * 1.08;
        pinta(); if (k < 1) requestAnimationFrame(q);
      })(performance.now());
    };
    img.src = 'img/orn/' + nome + '.webp';
    if (window.ResizeObserver) new ResizeObserver(function () { if (pronto && cv.offsetWidth) { tam(); pinta(); } }).observe(cv);
  }
  var OH = [['.oh-1', 2600, 150], ['.oh-2', 2400, 450], ['.oh-3', 2200, 800], ['.oh-4', 2000, 1050]];
  OH.forEach(function (x) { orn(hero.querySelector(x[0]), x[1], x[2], x[0] === '.oh-4' ? false : false); });
  /* adornos das seções: traçam quando entram na tela (só em telas largas) */
  var OV = [].slice.call(d.querySelectorAll('.orn-v'));
  if (OV.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); orn(e.target, 2400, 0, e.target.classList.contains('ov-d') && e.target.getAttribute('data-orn') !== 'cobra' && e.target.getAttribute('data-orn') !== 'folhas' && e.target.getAttribute('data-orn') !== 'onca'); } });
    }, { rootMargin: '0px 0px -15% 0px' });
    OV.forEach(function (c) { io.observe(c); });
  }

  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(A.parentNode);
    moldura(380);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % OBRAS_H.length; trocar(atual); }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Rafael Ink Tattoo" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Rafael Ink Tattoo'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"fine": "Fineline", "bold": "Bold", "real": "Realismo"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Rafael! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
