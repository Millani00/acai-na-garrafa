/* Açaí na Garrafa */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const entre = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const misto = (a, b, t) => a + (b - a) * t;
  const passa = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const chega = t => 1 - Math.pow(1 - t, 3);

  /* ---------- WhatsApp ---------- */
  const zap = texto => 'https://wa.me/5515998398558?text=' + encodeURIComponent(texto);

  /* ---------- frutas da abertura ---------- */
  // x e y em % do palco, w em % da altura, r = giro, n = camada (profundidade)
  const FRUTAS_MONITOR = [
    { x: 4, y: 72, w: 31, r: -20, longe: 1 }, { x: 95, y: 84, w: 28, r: 18, longe: 1 },
    { x: 38.5, y: 85, w: 20, r: -14 }, { x: 64.5, y: 87, w: 18, r: 24 },
    { x: 24, y: 75, w: 11, r: 30 }, { x: 78, y: 73, w: 14, r: -28 }
  ];
  const FRUTAS_CELULAR = [
    { x: 14, y: 78, w: 20, r: -18 }, { x: 87, y: 81, w: 21, r: 20 },
    { x: 20, y: 52, w: 11, r: 30 }, { x: 86, y: 50, w: 10, r: -25 }
  ];
  const palco = $('#palco');
  const cenas = $$('.cena', palco);
  const acaso = (a, b) => a + Math.random() * (b - a);
  const largo = matchMedia('(min-width:600px)');

  function plantaFrutas() {
    const lista = largo.matches ? FRUTAS_MONITOR : FRUTAS_CELULAR;
    cenas.forEach((cena, c) => {
      $('.frutas', cena)?.remove();
      const camada = document.createElement('div');
      camada.className = 'frutas';
      camada.setAttribute('aria-hidden', 'true');
      lista.forEach((f, n) => {
        const el = document.createElement('div');
        el.className = 'fruta' + (f.longe ? ' longe' : '');
        el.style.cssText = `--x:${f.x};--yy:${f.y};--w:${f.w};--r:${f.r + c * 17 * (n % 2 ? 1 : -1)}deg;--n:${n};--d:${acaso(3.2, 5).toFixed(2)}s;--a:-${acaso(0, 4).toFixed(2)}s`;
        el.dataset.fundo = f.longe ? 2.4 : 1 + n * .25;
        const img = new Image();
        img.alt = '';
        img.width = img.height = 160;
        if (c === 0 || carregou) img.src = `img/frutas/${cena.dataset.fruta}.webp`;
        else img.dataset.src = `img/frutas/${cena.dataset.fruta}.webp`;
        el.append(img);
        camada.append(el);
      });
      cena.append(camada);
    });
  }
  let carregou = false;
  function carregaCenas() {
    carregou = true;
    $$('img[data-img]', palco).forEach(img => {
      const n = img.dataset.img, w = n.startsWith('copo') ? [278, 463, 695] : [188, 313, 470];
      img.sizes = n.startsWith('copo') ? '(min-width:1024px) 26vw, 56vw' : '(min-width:1024px) 18vw, 37vw';
      img.srcset = [480, 800, 1200].map((h, i) => `img/produtos/${n}-${h}.webp ${w[i]}w`).join(', ');
      img.src = `img/produtos/${n}-800.webp`;
      img.removeAttribute('data-img');
    });
    $$('img[data-src]', palco).forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
  }
  plantaFrutas();
  largo.addEventListener('change', plantaFrutas);
  if (document.readyState === 'complete') carregaCenas();
  else addEventListener('load', carregaCenas, { once: true });

  /* ---------- troca de sabor ---------- */
  const faixa = $('.faixa', palco);
  const botoesAba = $$('.abas button');
  const abas = $('.abas');
  const botaoPedir = $('#pedir-sabor');
  const botaoPausa = $('.pausa');
  const espelho = $('#espelho');
  const corTema = $('meta[name=theme-color]');
  const PESO = { palavra: .3, produto: .18, frutas: .5 };
  const DURA = 900;
  let atual = 0, pedido = null, troca = null, pausado = false, visivelAbertura = true, relogio = 0;

  const camadasDe = cena => Object.keys(PESO).map(k => [$('.' + k, cena), PESO[k]]);
  function marcaAba(i, rolar = true) {
    botoesAba.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const b = botoesAba[i];
    abas.style.setProperty('--mx', b.offsetLeft + 'px');
    abas.style.setProperty('--mw', b.offsetWidth + 'px');
    if (rolar) abas.scrollTo({ left: b.offsetLeft - (abas.clientWidth - b.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' });
    botaoPedir.href = zap(`Oi! Vim pelo site e quero pedir: ${cenas[i].dataset.pedido}.`);
  }
  function pintaTopo(i) {
    raiz.classList.toggle('topo-claro', cenas[i].classList.contains('escura'));
    corTema.content = cenas[i].style.getPropertyValue('--fundo');
  }
  function refleteSabor(i) {
    // a seção "Garrafa ou copo?" recebe a garrafa que está na abertura
    const img = $('.produto img', cenas[i]);
    if (cenas[i].classList.contains('escura') || !img.currentSrc) return;
    espelho.src = img.src;
    $('.formato-garrafa').style.setProperty('--sabor', cenas[i].style.getPropertyValue('--fundo'));
  }
  function fimTroca(de, para) {
    [de, para].forEach(c => {
      c.classList.remove('entrando', 'saindo');
      c.style.clipPath = '';
      camadasDe(c).forEach(([el]) => { if (el) el.style.transform = ''; });
    });
    de.classList.remove('ativa');
    para.classList.add('ativa');
    palco.classList.remove('trocando');
    faixa.style.clipPath = '';
    troca = null;
    relogio = performance.now();
    if (pedido) { const p = pedido; pedido = null; ir(p.i, p.dir); }
  }
  // borda ondulada: pontos de x ao longo da altura
  function borda(X, A, t, fase) {
    const n = 22, pts = [];
    for (let k = 0; k <= n; k++) {
      const y = k / n;
      pts.push([X + A * (Math.sin(y * 7.2 + t * 5 + fase) * .65 + Math.sin(y * 13 - t * 3 + fase) * .35), y]);
    }
    return pts;
  }
  const poligono = (pts, L, dir) => 'polygon(' + pts.map(([x, y]) => `${(dir > 0 ? x : L - x).toFixed(1)}px ${(y * 100).toFixed(2)}%`).join(',') + ')';

  function ir(i, dir) {
    if (troca) { // o último comando sempre vale: acelera a troca em curso e segue
      pedido = { i, dir };
      marcaAba(i);
      return;
    }
    if (i === atual) return;
    const de = cenas[atual], para = cenas[i];
    dir = dir || (i > atual ? 1 : -1);
    atual = i;
    marcaAba(i);
    refleteSabor(i);
    if (calmo.matches) {
      de.classList.remove('ativa'); para.classList.add('ativa'); pintaTopo(i);
      relogio = performance.now();
      return;
    }
    const L = palco.clientWidth, A = Math.min(60, L * .07), larg = L * .16;
    const cd = camadasDe(de), cp = camadasDe(para);
    de.classList.add('saindo'); para.classList.add('entrando'); palco.classList.add('trocando');
    let t = 0, antes = performance.now(), pintou = false;
    troca = true;
    const passo = agora => {
      t = entre(t + Math.min(50, agora - antes) / DURA * (pedido ? 2.6 : 1));
      antes = agora;
      const c = passa(t), X = misto(L + A + larg, -A - 4, c);
      const b1 = borda(X, A, t, 0);
      const b2 = borda(X - larg * (.45 + .55 * Math.sin(Math.PI * t)), A * .8, t, 1.1);
      para.style.clipPath = poligono([...b1, [L + 400, 1], [L + 400, 0]], L, dir);
      faixa.style.clipPath = poligono([...b2, ...b1.map(([x, y]) => [x + 3, y]).reverse()], L, dir);
      const k = chega(entre((t - .2) / .8));
      cd.forEach(([el, f]) => { if (el) el.style.transform = `translate3d(${-dir * c * .14 * L}px,0,0)`; });
      cp.forEach(([el, f]) => { if (el) el.style.transform = `translate3d(${dir * (1 - k) * f * L}px,0,0)`; });
      if (!pintou && c > .5) { pintou = true; pintaTopo(i); }
      if (t < 1) requestAnimationFrame(passo); else fimTroca(de, para);
    };
    requestAnimationFrame(passo);
  }
  const passoSabor = d => { const base = pedido ? pedido.i : atual; ir((base + d + cenas.length) % cenas.length, d); };

  function pausar(v) {
    pausado = v;
    raiz.classList.toggle('pausado', v);
    botaoPausa.setAttribute('aria-label', v ? 'Retomar a troca de sabores' : 'Pausar a troca de sabores');
    relogio = performance.now();
  }
  botoesAba.forEach((b, i) => b.addEventListener('click', () => { pausar(true); ir(i); }));
  $$('[data-passo]').forEach(b => b.addEventListener('click', () => { pausar(true); passoSabor(+b.dataset.passo); }));
  botaoPausa.addEventListener('click', () => pausar(!pausado));
  addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const foco = document.activeElement;
    if (!visivelAbertura || (foco !== document.body && !foco.closest('.abertura'))) return;
    e.preventDefault(); pausar(true); passoSabor(e.key === 'ArrowRight' ? 1 : -1);
  });
  let toque = null;
  palco.addEventListener('pointerdown', e => { if (!e.target.closest('button')) toque = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointerup', e => {
    if (!toque) return;
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { pausar(true); passoSabor(dx < 0 ? 1 : -1); }
  });
  addEventListener('pointercancel', () => { toque = null; });

  setInterval(() => {
    if (pausado || troca || calmo.matches || document.hidden || !visivelAbertura || !carregou) { if (document.hidden || !visivelAbertura) relogio = performance.now(); return; }
    if (performance.now() - relogio > 5000) passoSabor(1);
  }, 250);
  relogio = performance.now();

  const ajustaAba = () => marcaAba(pedido ? pedido.i : atual, false);
  ajustaAba();
  document.fonts?.ready.then(ajustaAba);
  addEventListener('resize', ajustaAba);

  /* frutas seguem o mouse de leve */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let mx = 0, my = 0, ax = 0, ay = 0, rodando = false;
    const segue = () => {
      ax += (mx - ax) * .08; ay += (my - ay) * .08;
      $$('.cena.ativa .fruta, .cena.entrando .fruta', palco).forEach(f => {
        const p = f.dataset.fundo;
        f.style.transform = `translate3d(${(-ax * 16 * p).toFixed(2)}px,${(-ay * 12 * p).toFixed(2)}px,0)`;
      });
      if (Math.abs(mx - ax) + Math.abs(my - ay) > .002) requestAnimationFrame(segue); else rodando = false;
    };
    palco.addEventListener('pointermove', e => {
      if (calmo.matches) return;
      mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
      if (!rodando) { rodando = true; requestAnimationFrame(segue); }
    });
  }

  /* ---------- frutas soltas pelas seções ---------- */
  const SOLTAS = [
    ['.formatos', 'morango', 'right:4%;top:clamp(6px,3.2vw,46px);--w:clamp(48px,9vw,128px);--r:18deg;--v:clamp(24px,8vw,120px)'],
    ['.passos', 'laranja', 'right:6%;top:24px;--w:clamp(52px,9vw,130px);--r:-16deg;--v:clamp(24px,6vw,80px)'],
    ['.entrega', 'morango', 'right:6%;bottom:17%;--w:clamp(56px,12vw,180px);--r:22deg;--v:clamp(24px,12vw,180px)'],
    ['.entrega', 'abacaxi', 'right:5%;top:clamp(12px,3vw,40px);--w:clamp(48px,8vw,120px);--r:-18deg;--v:clamp(24px,6vw,90px)'],
    ['.pedido', 'acai', 'right:5%;top:clamp(10px,2vw,28px);--w:clamp(60px,11vw,170px);--r:12deg;--v:clamp(24px,10vw,160px)']
  ];
  SOLTAS.forEach(([onde, fruta, estilo]) => {
    const el = document.createElement('div');
    el.className = 'fruta-solta';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = estilo;
    el.innerHTML = `<img alt="" loading="lazy" width="320" height="320" src="img/frutas/${fruta}.webp">`;
    $(onde).append(el);
  });

  /* ---------- aparecer uma vez ---------- */
  $$('main h2').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((p, i) => `<span class="p" style="--i:${i}">${p}</span>`).join(' ');
  });
  $$('.linha').forEach(l => $$('.foto', l).forEach((f, i) => f.style.setProperty('--i', innerWidth < 760 ? i % 2 : i)));
  const olho = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('main h2, .entra').forEach(el => olho.observe(el));
  const olhoFoto = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); olhoFoto.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.foto').forEach(f => olhoFoto.observe(f));

  /* ---------- movimento ligado à rolagem ---------- */
  const secoes = $$('main > section').map(el => ({ el, onda: $(':scope > .onda', el), moveis: $$('.formato-img,.fruta-solta,.linha,.cidades li', el) }));
  const naTela = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fora', !e.isIntersecting)), { rootMargin: '120px 0px' });
  secoes.forEach(s => naTela.observe(s.el));
  const camadas = $('.camadas'), pecas = $('.pecas'), itens = $$('.pecas li');
  const produtosAbertura = $$('.palco .produto img'), palavrasAbertura = $$('.palavra');
  const pedidoSec = $('.pedido');

  let marcado = false;
  function rola() {
    marcado = false;
    const H = innerHeight, y = scrollY, quieto = calmo.matches;
    const alturaAb = secoes[0].el.offsetHeight;
    visivelAbertura = y < alturaAb * .7;
    raiz.classList.toggle('rolou', y > alturaAb * .6);
    const rp = pedidoSec.getBoundingClientRect();
    raiz.classList.toggle('com-barra', y > alturaAb * .75 && rp.top > H * .55);
    if (quieto) return;
    secoes.forEach(s => {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -H * .2 || r.top > H * 1.2) return;
      if (s.el.classList.contains('abertura')) {
        const q = entre(-r.top / r.height);
        produtosAbertura.forEach(i => { i.style.transform = q ? `translateY(${(q * 34).toFixed(2)}%) rotate(${(q * -5).toFixed(2)}deg)` : ''; });
        palavrasAbertura.forEach(p => { p.style.translate = q ? `0 ${(q * 40).toFixed(1)}%` : ''; });
        return;
      }
      const p = entre((H - r.top) / (H + r.height)).toFixed(4);
      s.moveis.forEach(m => m.style.setProperty('--p', p));
      if (s.onda) s.onda.style.setProperty('--k', (.55 + .75 * Math.sin(Math.PI * entre((H - r.top) / (H * 1.2)))).toFixed(3));
      if (s.el === camadas) {
        const p = entre(-r.top / (r.height - H));
        // abre até 70% do percurso e descansa aberto
        itens.forEach((li, n) => {
          const k = passa(entre((p - .04 - Math.min(n, 5) * .045) / .42));
          li.style.setProperty('--t', misto(49.55, li.dataset.fim / 9, k).toFixed(3));
          li.style.setProperty('--o', entre((k - .75) * 4).toFixed(2));
        });
        pecas.style.setProperty('--zoom', misto(1.5, 1, passa(entre(p / .5))).toFixed(3));
      }
    });
  }
  const pedeRola = () => { if (!marcado) { marcado = true; requestAnimationFrame(rola); } };
  addEventListener('scroll', pedeRola, { passive: true });
  addEventListener('resize', pedeRola);
  function estadoCalmo() {
    if (calmo.matches) itens.forEach(li => { li.style.setProperty('--t', li.dataset.fim / 9); li.style.setProperty('--o', 1); });
    pedeRola();
  }
  calmo.addEventListener('change', estadoCalmo);
  estadoCalmo();
  setTimeout(pedeRola, 120);

  /* ---------- faça seu pedido ---------- */
  const form = $('#form-pedido'), previa = $('#previa'), enviar = $('#enviar-pedido');
  const juntar = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1));
  function montaPedido() {
    const sabores = $$('[name=garrafa]:checked', form).map(i => i.value);
    const copo = $('[name=copo]', form).checked;
    const recado = form.recado.value.trim();
    const partes = [];
    if (sabores.length) partes.push(`açaí na garrafa, ${sabores.length > 1 ? 'sabores' : 'sabor'} ${juntar(sabores)}`);
    if (copo) partes.push('açaí no copo');
    let texto = partes.length ? `Oi! Vim pelo site e quero pedir: ${partes.join('; e ')}.` : 'Oi! Vim pelo site e quero fazer um pedido.';
    if (recado) texto += ` ${recado}`;
    if (previa.textContent !== texto) {
      previa.textContent = texto;
      previa.classList.remove('pulsa'); void previa.offsetWidth; previa.classList.add('pulsa');
    }
    enviar.href = zap(texto);
  }
  form.addEventListener('input', montaPedido);
  form.addEventListener('submit', e => e.preventDefault());
  $$('[data-marca]').forEach(a => a.addEventListener('click', () => {
    if (a.dataset.marca === 'copo') $('[name=copo]', form).checked = true;
    else {
      const nome = cenas[atual].dataset.nome.toLowerCase();
      const op = $$('[name=garrafa]', form).find(i => i.value === nome);
      if (op && !$('[name=garrafa]:checked', form)) op.checked = true;
    }
    montaPedido();
  }));
  montaPedido();

  const copiar = $('.copiar');
  if (navigator.clipboard) {
    copiar.hidden = false;
    copiar.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('(15) 99839-8558'); copiar.textContent = 'Número copiado'; }
      catch { copiar.textContent = 'Não deu para copiar'; }
      setTimeout(() => { copiar.textContent = 'Copiar número'; }, 2500);
    });
  }
})();
